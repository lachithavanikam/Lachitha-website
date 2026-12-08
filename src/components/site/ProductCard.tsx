import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { productImage } from "@/lib/images";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to="/products/$category/$product"
      params={{ category: product.category, product: product.slug }}
      className="group reveal flex flex-col overflow-hidden rounded-sm border border-border bg-card transition-shadow hover:shadow-soft"
    >
      <div className="aspect-[4/3] overflow-hidden bg-beige">
        <img
          src={productImage(product)}
          alt={product.name}
          loading="lazy"
          width={816}
          height={612}
          className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-2xl text-deep">{product.name}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">{product.description}</p>
        <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-primary uppercase">
          View product <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
