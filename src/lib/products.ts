import { cacheLife } from "next/cache";
import { prisma } from "@/lib/db";

export async function getCategoryWithProducts(slug: string) {
  "use cache";
  cacheLife("hours");
  return prisma.category.findUnique({
    where: { slug },
    include: { products: { orderBy: { createdAt: "asc" } } },
  });
}

export const PAGE_SIZE = 8;

export type Sort = "newest" | "price-asc" | "price-desc";

const orderBy = {
  newest: { createdAt: "desc" },
  "price-asc": { priceCents: "asc" },
  "price-desc": { priceCents: "desc" },
} as const;

type SearchArgs = {
  q: string;
  sort: Sort;
  page: number;
  categorySlug?: string;
};

export async function searchProducts({
  q,
  sort,
  page,
  categorySlug,
}: SearchArgs) {
  "use cache";
  cacheLife("minutes");

  const where = {
    ...(categorySlug && { category: { slug: categorySlug } }),
    ...(q && {
      OR: [
        { name: { contains: q, mode: "insensitive" as const } },
        { description: { contains: q, mode: "insensitive" as const } },
      ],
    }),
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: orderBy[sort],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
  ]);

  return { items, total, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}