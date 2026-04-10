/**
 * ProductCard.tsx
 *
 * Displays a single product in the product grid. This is a "dumb" (pure)
 * presentational component — it receives all data via props and has no
 * side effects, making it trivial to unit test and reuse.
 *
 * CODE SPLITTING NOTE
 * ───────────────────
 * ProductCard is imported only by the /products route. Vite will place it
 * in the products route chunk, NOT in the root bundle. Users who never
 * visit /products never download this component.
 */

import { Link } from "@remix-run/react";
import type { Product } from "~/utils/api";
import { LazyImage } from "~/components/LazyImage/LazyImage";
import styles from "./ProductCard.module.css";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className={styles.card} data-testid="product-card">
      {/* Thumbnail — lazily loaded via IntersectionObserver */}
      <LazyImage
        src={product.thumbnail}
        alt={`${product.title} thumbnail`}
        aspectRatio={66.66} /* 3:2 ratio */
      />

      <div className={styles.body}>
        {/* Category badge */}
        <span className={styles.category}>{product.category}</span>

        <h2 className={styles.title}>
          <Link to={`/products/${product.id}`} className={styles.titleLink}>
            {product.title}
          </Link>
        </h2>

        {/* Truncated description — prevents layout shift from variable lengths */}
        <p className={styles.description}>{product.description}</p>

        <footer className={styles.footer}>
          {/* Star rating rendered as accessible text + visual stars */}
          <div className={styles.rating} aria-label={`Rating: ${product.rating} out of 5`}>
            <StarRating value={product.rating} />
            <span className={styles.ratingValue}>{product.rating.toFixed(1)}</span>
          </div>

          <span className={styles.price} aria-label={`Price: $${product.price}`}>
            ${product.price.toFixed(2)}
          </span>
        </footer>
      </div>
    </article>
  );
}

// ─── Internal helper — not exported (tree-shakeable if ProductCard is removed) ─

interface StarRatingProps {
  value: number; // 0–5
}

function StarRating({ value }: StarRatingProps) {
  return (
    <span aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < Math.round(value) ? styles.starFilled : styles.starEmpty}>
          ★
        </span>
      ))}
    </span>
  );
}
