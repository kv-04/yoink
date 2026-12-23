import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/ProductCard";
import { searchProducts, type Sort } from "@/lib/products";

export const metadata: Metadata = { title: "Search" };

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const sorts: Sort[] = ["newest", "price-asc", "price-desc"];
const sortLabels: Record<Sort, string> = {
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Suspense fallback={<p aria-busy="true">Loading results…</p>}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  // URL input is untrusted: clean it and fall back to safe defaults.
  const q = (first(params.q) ?? "").trim().slice(0, 100);
  const sortRaw = first(params.sort);
  const sort = sorts.includes(sortRaw as Sort) ? (sortRaw as Sort) : "newest";
  const page = Math.min(
    Math.max(Number.parseInt(first(params.page) ?? "1", 10) || 1, 1),
    1000,
  );

  const { items, total, totalPages } = await searchProducts({ q, sort, page });

  const pageHref = (n: number) =>
    `/search?${new URLSearchParams({ q, sort, page: String(n) })}`;

  return (
    <>
      <h1 className="text-4xl font-black tracking-tight">
        {q ? `Results for “${q}”` : "All products"}
      </h1>
      <p className="mt-2 text-ink/70">
        {total} {total === 1 ? "product" : "products"}
      </p>

      {/* Plain GET form: works without JavaScript */}
      <form action="/search" method="get" className="mt-6 flex items-center gap-2">
        <input type="hidden" name="q" value={q} />
        <label htmlFor="sort" className="text-sm font-bold">
          Sort by
        </label>
        <select
          id="sort"
          name="sort"
          defaultValue={sort}
          className="rounded-lg border-2 border-ink bg-white px-3 py-2"
        >
          {sorts.map((s) => (
            <option key={s} value={s}>
              {sortLabels[s]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg border-2 border-ink bg-lime px-4 py-2 font-bold shadow-pop-sm"
        >
          Apply
        </button>
      </form>

      {items.length === 0 ? (
        <section className="mt-10 rounded-2xl border-2 border-dashed border-ink bg-white p-10 text-center">
          <h2 className="text-2xl font-extrabold">No results</h2>
          <p className="mt-2 text-ink/70">
            Try a different word, or browse the categories.
          </p>
          <Link
            href="/#categories"
            className="mt-6 inline-block rounded-xl border-2 border-ink bg-lime px-5 py-3 font-bold shadow-pop"
          >
            Browse categories
          </Link>
        </section>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((product) => (
            <li key={product.id}>
              <ProductCard
                name={product.name}
                description={product.description}
                priceCents={product.priceCents}
                stock={product.stock}
              />
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-10 flex items-center justify-center gap-4 font-bold"
        >
          {page > 1 ? <Link href={pageHref(page - 1)}>← Previous</Link> : <span className="opacity-40">← Previous</span>}
          <span>
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? <Link href={pageHref(page + 1)}>Next →</Link> : <span className="opacity-40">Next →</span>}
        </nav>
      )}
    </>
  );
}