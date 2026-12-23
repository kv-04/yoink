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