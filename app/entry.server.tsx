/**
 * entry.server.tsx  ← SERVER ENTRY POINT
 *
 * This file runs ONLY on the Node.js server. For every incoming HTTP request
 * Remix calls `handleRequest` here to render the React tree to an HTML stream
 * and send it to the client.
 *
 * WHY STREAMING (renderToPipeableStream)?
 * ────────────────────────────────────────
 * Traditional SSR renders the full page, THEN sends it. Streaming sends HTML
 * in chunks as React resolves Suspense boundaries — so the browser can start
 * painting and parsing JS earlier, improving TTFB (Time To First Byte) and LCP.
 *
 * ABORT TIMEOUT
 * ─────────────
 * If rendering takes > 5 seconds we abort. The browser still gets a response;
 * React will fall back to client-side rendering for any pending Suspense shells.
 */

import type { EntryContext } from "@remix-run/node";
import { createReadableStreamFromReadable } from "@remix-run/node";
import { RemixServer } from "@remix-run/react";
import { isbot } from "isbot";
import { PassThrough } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";

const ABORT_DELAY = 5_000; // 5 seconds

export default function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  remixContext: EntryContext
) {
  return isbot(request.headers.get("user-agent") || "")
    ? handleBotRequest(request, responseStatusCode, responseHeaders, remixContext)
    : handleBrowserRequest(request, responseStatusCode, responseHeaders, remixContext);
}

/**
 * Bot requests (Googlebot, etc.) wait for the FULL render before sending.
 * Bots can't execute streaming, and we want the full HTML for SEO indexing.
 */
function handleBotRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  remixContext: EntryContext
) {
  return new Promise<Response>((resolve, reject) => {
    const { abort, pipe } = renderToPipeableStream(
      <RemixServer context={remixContext} url={request.url} abortDelay={ABORT_DELAY} />,
      {
        onAllReady() {
          const body = new PassThrough();
          responseHeaders.set("Content-Type", "text/html");
          resolve(
            new Response(createReadableStreamFromReadable(body), {
              headers: responseHeaders,
              status: responseStatusCode,
            })
          );
          pipe(body);
        },
        onShellError(error) { reject(error); },
        onError(error) { responseStatusCode = 500; console.error(error); },
      }
    );
    setTimeout(abort, ABORT_DELAY);
  });
}

/**
 * Browser requests start streaming as soon as the shell is ready.
 * Users see content faster; Suspense boundaries resolve in subsequent chunks.
 */
function handleBrowserRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  remixContext: EntryContext
) {
  return new Promise<Response>((resolve, reject) => {
    const { abort, pipe } = renderToPipeableStream(
      <RemixServer context={remixContext} url={request.url} abortDelay={ABORT_DELAY} />,
      {
        onShellReady() {
          const body = new PassThrough();
          responseHeaders.set("Content-Type", "text/html");
          resolve(
            new Response(createReadableStreamFromReadable(body), {
              headers: responseHeaders,
              status: responseStatusCode,
            })
          );
          pipe(body);
        },
        onShellError(error) { reject(error); },
        onError(error) { responseStatusCode = 500; console.error(error); },
      }
    );
    setTimeout(abort, ABORT_DELAY);
  });
}
