/**
 * useIntersectionObserver.ts
 *
 * A reusable hook that wraps the native Intersection Observer API.
 *
 * WHAT IS INTERSECTION OBSERVER?
 * ────────────────────────────────
 * A browser API that fires a callback when an element enters/exits the
 * viewport (or a custom scroll container). It is efficient because it runs
 * off the main thread — unlike scroll event listeners which fire on every
 * pixel and block rendering.
 *
 * USE CASE — Lazy Loading Images
 * ───────────────────────────────
 * Attach this hook to an image wrapper. When `isIntersecting` becomes true
 * (element is visible), set the real `src` on the <img>. Until then the
 * browser never downloads the image → faster initial page load, lower data usage.
 *
 * Usage:
 *   const { ref, isIntersecting } = useIntersectionObserver({ threshold: 0.1 });
 *   return <div ref={ref}>{isIntersecting && <img src={url} />}</div>;
 */

import { useEffect, useRef, useState } from "react";

interface Options extends IntersectionObserverInit {
  /** If true, stop observing after the first intersection (default: true). */
  triggerOnce?: boolean;
}

interface Result {
  /** Attach this ref to the DOM element you want to observe. */
  ref: React.RefObject<Element>;
  /** True when the observed element is within the viewport. */
  isIntersecting: boolean;
}

export function useIntersectionObserver({
  threshold = 0,
  root = null,
  rootMargin = "0px",
  triggerOnce = true,
}: Options = {}): Result {
  const ref = useRef<Element>(null);
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Guard: some headless test environments don't support IntersectionObserver.
    if (typeof IntersectionObserver === "undefined") {
      setIsIntersecting(true); // Assume visible in test/SSR contexts.
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersecting(true);
          // Stop watching once seen — no need to keep observing for lazy loading.
          if (triggerOnce) observer.unobserve(element);
        } else if (!triggerOnce) {
          setIsIntersecting(false);
        }
      },
      { threshold, root, rootMargin }
    );

    observer.observe(element);

    // Cleanup: disconnect when component unmounts to prevent memory leaks.
    return () => observer.disconnect();
  }, [threshold, root, rootMargin, triggerOnce]);

  return { ref, isIntersecting };
}
