/**
 * LazyImage.tsx
 *
 * A drop-in <img> replacement that defers loading until the image enters
 * the viewport — a classic lazy-loading pattern that dramatically reduces
 * initial page weight.
 *
 * HOW IT WORKS
 * ─────────────
 * 1. Renders a placeholder box (fixed aspect ratio via padding-top trick).
 * 2. useIntersectionObserver watches the wrapper element.
 * 3. Once the wrapper enters the viewport, we set the real `src` on <img>.
 * 4. The browser only then initiates the network request for the image.
 *
 * NATIVE ALTERNATIVE
 * ──────────────────
 * Modern browsers support `<img loading="lazy" />` natively. This component
 * exists to demonstrate the pattern and to handle browsers that don't support
 * it, as well as to give us fine-grained control (e.g. custom blur-up effect).
 *
 * CRITICAL RENDERING PATH IMPACT
 * ────────────────────────────────
 * On a 12-product page, deferring below-fold images can cut initial network
 * payload by 50–80% and improve LCP (Largest Contentful Paint) significantly.
 */

import { useIntersectionObserver } from "~/hooks/useIntersectionObserver";
import styles from "./LazyImage.module.css";

interface LazyImageProps {
  src: string;
  alt: string;
  /** Aspect ratio expressed as percentage (height/width * 100). Default: 56.25 = 16:9 */
  aspectRatio?: number;
  className?: string;
}

export function LazyImage({ src, alt, aspectRatio = 56.25, className = "" }: LazyImageProps) {
  const { ref, isIntersecting } = useIntersectionObserver({
    // Start loading slightly before the image enters view.
    rootMargin: "200px",
    triggerOnce: true,
  });

  return (
    <div
      ref={ref as React.RefObject<HTMLDivElement>}
      className={`${styles.wrapper} ${className}`}
      /*
       * Padding-top trick: maintains aspect ratio before image loads,
       * preventing Cumulative Layout Shift (CLS) — a Core Web Vital.
       */
      style={{ paddingTop: `${aspectRatio}%` }}
      role="img"
      aria-label={alt}
    >
      {isIntersecting ? (
        <img
          src={src}
          alt={alt}
          className={styles.image}
          loading="lazy"   // Belt-and-suspenders: use native lazy too
          decoding="async" // Decode off main thread → no jank
        />
      ) : (
        // Skeleton placeholder shown while waiting for intersection
        <div className={styles.skeleton} aria-hidden="true" />
      )}
    </div>
  );
}
