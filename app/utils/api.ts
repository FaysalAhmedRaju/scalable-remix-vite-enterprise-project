/**
 * utils/api.ts
 *
 * Centralised data-fetching utilities used by Remix loaders (server-side).
 *
 * WHY LOADERS?
 * ─────────────
 * In Remix, data is fetched in `loader` functions that run on the SERVER
 * before the component renders. This means:
 *   • No client-side loading spinners for initial data.
 *   • Data is available when the HTML arrives (SSR).
 *   • API keys / secrets stay server-side and never reach the browser.
 *
 * These are plain async functions — easy to unit test without a browser.
 */

/** Shape of a single product returned from the API. */
export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  category: string;
  rating: number;
}

/** Shape of the paginated product list response. */
export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

/**
 * Fetch a paginated list of products.
 *
 * Uses the free dummyjson.com API — no API key required, great for demos.
 *
 * @param limit  Number of products per page (default 12).
 * @param skip   Number of products to skip for pagination (default 0).
 */
export async function getProducts(limit = 12, skip = 0): Promise<ProductsResponse> {
  const url = `https://dummyjson.com/products?limit=${limit}&skip=${skip}&select=id,title,description,price,thumbnail,category,rating`;

  const response = await fetch(url);

  if (!response.ok) {
    // Throwing a Response lets Remix render the nearest ErrorBoundary.
    throw new Response("Failed to fetch products", { status: response.status });
  }

  return response.json() as Promise<ProductsResponse>;
}

/**
 * Fetch a single product by ID.
 *
 * @throws {Response} 404 if the product does not exist.
 */
export async function getProduct(id: number): Promise<Product> {
  const response = await fetch(`https://dummyjson.com/products/${id}`);

  if (response.status === 404) {
    throw new Response("Product not found", { status: 404 });
  }
  if (!response.ok) {
    throw new Response("Failed to fetch product", { status: response.status });
  }

  return response.json() as Promise<Product>;
}
