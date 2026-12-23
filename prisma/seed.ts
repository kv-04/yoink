import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { categories } from "../src/lib/categories";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// [name, price in cents]
const products: Record<string, [string, number][]> = {
  closet: [
    ["Bamboo Hanger Set", 1299],
    ["Fold-Flat Shelf Organizer", 2499],
    ["Linen Garment Bag", 1899],
    ["Slim Velvet Hangers", 1499],
  ],
  "self-care": [
    ["Travel Grooming Kit", 2899],
    ["Charcoal Face Wash", 999],
    ["Soft Bristle Toothbrush Pack", 799],
    ["Mint Lip Balm Trio", 649],
  ],
  home: [
    ["Oak Desk Lamp", 4599],
    ["Boucle Accent Chair", 18999],
    ["Ceramic Bud Vase", 1699],
    ["Woven Storage Basket", 2299],
  ],
  tech: [
    ["Wireless Charging Stand", 3499],
    ["Braided USB-C Cable", 1299],
    ["Laptop Sleeve", 2799],
    ["Compact Bluetooth Speaker", 5999],
  ],
  beauty: [
    ["Blush Brush Set", 2499],
    ["Matte Lip Colour", 1499],
    ["Pressed Powder Compact", 1899],
    ["Travel Makeup Pouch", 1699],
  ],
  pets: [
    ["Chew-Proof Dog Toy", 1199],
    ["Cosy Cat Bed", 3299],
    ["Stainless Pet Bowl", 1399],
    ["Reflective Dog Leash", 1799],
  ],
  toys: [
    ["Wooden Stacking Blocks", 2199],
    ["Pull-Back Toy Car", 999],
    ["Colour Pencil Tin", 1299],
    ["Cloud Puzzle Set", 1899],
  ],
  trending: [
    ["Satin Slip Dress", 6999],
    ["Pleated Two-Piece Set", 7999],
    ["Crochet Bucket Hat", 2999],
    ["Strappy Heeled Sandals", 5499],
  ],
};

const toSlug = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function main() {
  for (const c of categories) {
    const category = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, blurb: c.blurb, image: c.image, alt: c.alt },
      create: {
        slug: c.slug,
        name: c.name,
        blurb: c.blurb,
        image: c.image,
        alt: c.alt,
      },
    });

    const items = products[c.slug] ?? [];
    for (const [i, [name, priceCents]] of items.entries()) {
      const slug = toSlug(name);
      const data = {
        name,
        description: `${name}. A sample item for the Yoink demo store.`,
        priceCents,
        stock: 5 + ((i * 7) % 40),
        categoryId: category.id,
      };
      await prisma.product.upsert({
        where: { slug },
        update: data,
        create: { slug, ...data },
      });
    }
  }
  console.log("Seeded categories and products.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());