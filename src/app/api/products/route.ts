import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchProducts } from "@/lib/products";

// Rules for what the URL is allowed to contain.
const querySchema = z.object({
  q: z.string().trim().max(100).default(""),
  sort: z.enum(["newest", "price-asc", "price-desc"]).default("newest"),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  category: z.string().max(50).optional(),
});

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid query",
        issues: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const { q, sort, page, category } = parsed.data;

  try {
    const result = await searchProducts({
      q,
      sort,
      page,
      categorySlug: category,
    });
    return NextResponse.json({ page, ...result });
  } catch (error) {
    console.error("GET /api/products failed", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}