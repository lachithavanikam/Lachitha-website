import dryFruits from "@/assets/division-dry-fruits.jpg";
import nuts from "@/assets/division-nuts.jpg";
import dairy from "@/assets/division-dairy-products.jpg";
import saffron from "@/assets/division-saffron-stigma.jpg";
import type { DivisionSlug } from "./catalog";

const productImages = import.meta.glob<string>("../assets/products/*.jpg", {
  eager: true,
  import: "default",
});

export const divisionImage: Record<DivisionSlug, string> = {
  "dry-fruits": dryFruits,
  nuts,
  "dairy-products": dairy,
  "saffron-stigma": saffron,
};

/** A product's own photo if the administrator set one, else the bundled photo, else its division photo. */
export function productImage(p: { slug: string; category: string; image_url: string }): string {
  if (p.image_url) return p.image_url;
  const bundled = productImages[`../assets/products/${p.slug}.jpg`];
  if (bundled) return bundled;
  return divisionImage[p.category as DivisionSlug] ?? dryFruits;
}
