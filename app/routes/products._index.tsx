/**
 * routes/products._index.tsx  ← PRODUCTS LIST PAGE  (URL: /products)
 *
 * FILE NAMING CONVENTION
 * ──────────────────────
 * `products._index.tsx` → nested index route under a "products" segment.
 * The dot (.) separates URL segments; _index renders at the segment root.
 *
 * LOADER → SSR PATTERN (demonstrated fully here)
 * ───────────────────────────────────────────────
 *  Server:
 *    1. loader() runs → fetches products from API.
 *    2. Returns JSON.
 *    3. Component renders to HTML with that data.
 *  Client (after hydration):
 *    4. useLoaderData() hook returns the same JSON — no extra fetch.
 *  Navigation (client-side):
 *    5. Remix fetches /products?_data=routes/products._index in the background.
 *    6. Component re-renders with new data — SPA-style, no full page reload.
 *
 * CODE SPLITTING RESULT
 * ──────────────────────
 * Vite emits this route as `chunk-products-index-[hash].js`.
 * Users on the home page never download ProductCard or LazyImage.
 */

import { Suspense } from "react";
import { useLoaderData } from "@remix-run/react";
import { json } from "@remix-run/node";
import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { getProducts } from "~/utils/api";
import { Header } from "~/components/Header/Header";
import { ProductCard } from "~/components/ProductCard/ProductCard";
import styles from "./products.module.css";

export const meta: MetaFunction = () => [
  { title: "Products — Scalable Remix App" },
  { name: "description", content: "Browse our product catalogue." },
];

/**
 * loader — runs on the SERVER for every request to /products.
 *
 * URL query params allow pagination: /products?page=2
 */
export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const limit = 12;
  const skip = (page - 1) * limit;

  // getProducts throws a Response on error → Remix renders ErrorBoundary.
  const data = await getProducts(limit, skip);

  // `json()` sets Content-Type: application/json and serialises the response.
  return json({
    products: data.products,
    total: data.total,
    page,
    totalPages: Math.ceil(data.total / limit),
  });
}

export default function ProductsIndex() {
  // Type-safe: Remix infers the return type of loader automatically.
  const { products, page, totalPages } = useLoaderData<typeof loader>();

  return (
    <>
      <Header />

      <main id="main-content" className={styles.main}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Products</h1>
          <p className={styles.pageSubtitle}>
            Page {page} of {totalPages}
          </p>
        </div>

        {/*
         * Suspense boundary: if a child component suspends (e.g. lazy import),
         * this fallback renders until it resolves.
         */}
        <Suspense fallback={<ProductGridSkeleton />}>
          <ul className={styles.grid} role="list" data-testid="product-grid">
            {products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </Suspense>

        {/* Pagination */}
        <nav className={styles.pagination} aria-label="Pagination">
          {page > 1 && (
            <a href={`/products?page=${page - 1}`} className={styles.pageBtn}>
              ← Previous
            </a>
          )}
          {page < totalPages && (
            <a href={`/products?page=${page + 1}`} className={styles.pageBtn}>
              Next →
            </a>
          )}
        </nav>
      </main>
    </>
  );
}

/** Skeleton shown while Suspense boundaries resolve */
function ProductGridSkeleton() {
  return (
    <div className={styles.grid} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className={styles.skeletonCard} aria-hidden="true" />
      ))}
    </div>
  );
}
