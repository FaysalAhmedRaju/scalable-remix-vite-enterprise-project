/**
 * routes/products.$id.tsx  ← PRODUCT DETAIL PAGE  (URL: /products/:id)
 *
 * Dynamic segment: $id captures any URL segment after /products/.
 * e.g. /products/42 → params.id = "42"
 *
 * DEMONSTRATES
 * ─────────────
 * 1. Dynamic route params in loader.
 * 2. 404 handling — throwing a Response renders the nearest ErrorBoundary.
 * 3. Route-level meta — title/description customised per product (SEO).
 * 4. Back navigation without a full page reload (Remix Link).
 */

import { useLoaderData } from "@remix-run/react";
import { json } from "@remix-run/node";
import type { LoaderFunctionArgs, MetaFunction } from "@remix-run/node";
import { getProduct } from "~/utils/api";
import { Header } from "~/components/Header/Header";
import { LazyImage } from "~/components/LazyImage/LazyImage";
import styles from "./product-detail.module.css";
import { Link } from "@remix-run/react";

/**
 * loader — fetch a single product by its URL param.
 * Throws 404 Response if the product doesn't exist → ErrorBoundary renders.
 */
export async function loader({ params }: LoaderFunctionArgs) {
  const id = Number(params.id);

  // Validate param before hitting the API.
  if (!id || isNaN(id)) {
    throw new Response("Invalid product ID", { status: 400 });
  }

  const product = await getProduct(id); // throws 404 Response if not found
  return json({ product });
}

/**
 * meta — per-product SEO metadata using loader data.
 * Remix merges these with the root meta; route-level values win on conflict.
 */
export const meta: MetaFunction<typeof loader> = ({ data }) => {
  if (!data) {
    return [{ title: "Product not found" }];
  }
  return [
    { title: `${data.product.title} — Scalable Remix App` },
    { name: "description", content: data.product.description },
    { property: "og:image", content: data.product.thumbnail },
  ];
};

export default function ProductDetail() {
  const { product } = useLoaderData<typeof loader>();

  return (
    <>
      <Header />

      <main id="main-content" className={styles.main}>
        {/* Breadcrumb — helps users orient themselves */}
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <ol role="list">
            <li><Link to="/">Home</Link></li>
            <li aria-hidden="true">›</li>
            <li><Link to="/products">Products</Link></li>
            <li aria-hidden="true">›</li>
            <li aria-current="page">{product.title}</li>
          </ol>
        </nav>

        <article className={styles.product}>
          {/* Image */}
          <div className={styles.imageWrapper}>
            <LazyImage
              src={product.thumbnail}
              alt={`${product.title} photo`}
              aspectRatio={75} /* 4:3 */
            />
          </div>

          {/* Details */}
          <div className={styles.details}>
            <span className={styles.category}>{product.category}</span>

            <h1 className={styles.title}>{product.title}</h1>

            <p className={styles.description}>{product.description}</p>

            <div className={styles.meta}>
              <div
                className={styles.rating}
                aria-label={`Rating: ${product.rating} out of 5`}
              >
                {/* Star display is aria-hidden; the label above reads the value */}
                <span aria-hidden="true">
                  {"★".repeat(Math.round(product.rating))}
                  {"☆".repeat(5 - Math.round(product.rating))}
                </span>
                <span>{product.rating.toFixed(1)} / 5</span>
              </div>

              <span className={styles.price}>${product.price.toFixed(2)}</span>
            </div>

            <button
              className={styles.addToCart}
              type="button"
              aria-label={`Add ${product.title} to cart`}
            >
              Add to Cart
            </button>

            <Link to="/products" className={styles.back}>
              ← Back to Products
            </Link>
          </div>
        </article>
      </main>
    </>
  );
}
