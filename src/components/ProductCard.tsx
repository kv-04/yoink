import { formatPrice } from "@/lib/format";

type Props = {
  name: string;
  description: string;
  priceCents: number;
  stock: number;
};

export function ProductCard({ name, description, priceCents, stock }: Props) {
  return (
    <article className="flex h-full flex-col rounded-2xl border-2 border-ink bg-white p-4 shadow-pop">
      {/* Photo placeholder until we add product images */}
      <div
        aria-hidden="true"
        className="grid aspect-square place-items-center rounded-xl border-2 border-ink bg-lime text-4xl font-black"
      >
        {name.charAt(0)}
      </div>
      <h3 className="mt-4 text-lg font-extrabold">{name}</h3>
      <p className="mt-1 text-sm text-ink/70">{description}</p>
      <div className="mt-auto flex items-center justify-between pt-4">
        <span className="text-xl font-black">{formatPrice(priceCents)}</span>
        <span className="text-xs font-bold text-ink/60">
          {stock > 0 ? `${stock} left` : "Sold out"}
        </span>
      </div>
    </article>
  );
}