import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { btnGold, Container, PageHero } from "@/components/site/ui";
import { DIVISIONS } from "@/lib/catalog";
import { divisionImage } from "@/lib/images";
import { productsQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/products/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  head: () => ({
    meta: pageMeta("Products", "Explore our four product divisions: dry fruits, nuts, dairy products and saffron stigma, traded in bulk for B2B buyers."),
  }),
  component: Products,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Products() {
  const { data: products } = useSuspenseQuery(productsQuery);
  return (
    <>
      <PageHero
        eyebrow="Our products"
        title="Premium food commodities, traded in bulk."
        description="Choose a division to see the products we offer. Specifications, grades and packaging are confirmed with each quotation."
      >
        <Link to="/request-a-quote" className={btnGold}>
          Request a Quote
        </Link>
      </PageHero>
      <section className="py-20 sm:py-28">
        <Container className="space-y-10">
          {DIVISIONS.map((d, i) => {
            const items = products.filter((p) => p.category === d.slug);
            return (
              <Link
                key={d.slug}
                to="/products/$category"
                params={{ category: d.slug }}
                className="group reveal grid overflow-hidden rounded-sm border border-border bg-card transition-shadow hover:shadow-soft lg:grid-cols-2"
              >
                <div className={`aspect-[16/10] overflow-hidden lg:aspect-auto lg:min-h-80 ${i % 2 ? "lg:order-2" : ""}`}>
                  <img
                    src={divisionImage[d.slug]}
                    alt={d.name}
                    loading={i === 0 ? "eager" : "lazy"}
                    width={1280}
                    height={960}
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col justify-center p-8 sm:p-14">
                  <p className="eyebrow">Division 0{i + 1}</p>
                  <h2 className="mt-4 text-4xl text-deep sm:text-5xl">{d.name}</h2>
                  <p className="mt-4 leading-relaxed text-muted-foreground">{d.intro}</p>
                  <p className="mt-5 text-sm text-foreground">{items.map((p) => p.name).join(" · ")}</p>
                  <span className="mt-8 inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-primary uppercase">
                    View {d.name} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </Container>
      </section>
    </>
  );
}
