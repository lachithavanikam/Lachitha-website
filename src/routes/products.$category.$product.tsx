import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/site/ProductCard";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { btnGold, btnOutline, Container, SectionHeading } from "@/components/site/ui";
import { getDivision } from "@/lib/catalog";
import { productImage } from "@/lib/images";
import { productsQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/products/$category/$product")({
  loader: async ({ context, params }) => {
    const products = await context.queryClient.ensureQueryData(productsQuery);
    const product = products.find((p) => p.slug === params.product && p.category === params.category);
    if (!product) throw notFound();
    return { name: product.name, description: product.description };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? pageMeta(loaderData.name, `${loaderData.description} Request a bulk quotation from Lachitha Global.`)
      : [{ title: "Product | Lachitha Global" }, { name: "robots", content: "noindex" }],
  }),
  component: ProductDetail,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const ON_QUOTE = "Confirmed with your quotation";

function ProductDetail() {
  const params = Route.useParams();
  const { data: products } = useSuspenseQuery(productsQuery);
  const product = products.find((p) => p.slug === params.product && p.category === params.category);
  const division = getDivision(params.category);
  if (!product || !division) return <RouteNotFound />;

  const facts: [string, string][] = [
    ["Country of origin", product.origin || ON_QUOTE],
    ["Available varieties", product.varieties.join(", ") || ON_QUOTE],
    ["Grades", product.grades.join(", ") || ON_QUOTE],
    ["Packaging options", product.packaging.join(", ") || ON_QUOTE],
    ["Minimum order quantity", product.moq || ON_QUOTE],
    ["Bulk supply options", product.bulk_options || "Available for bulk orders on enquiry"],
    ["Quality documentation", product.documentation.join(", ") || "Shared against each batch on request"],
  ];
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3);

  return (
    <>
      <div className="border-b border-border bg-card">
        <Container className="flex flex-wrap items-center gap-2 py-4 text-xs text-muted-foreground">
          <Link to="/products" className="hover:text-primary">
            Products
          </Link>
          <ChevronRight className="size-3" aria-hidden="true" />
          <Link to="/products/$category" params={{ category: division.slug }} className="hover:text-primary">
            {division.name}
          </Link>
          <ChevronRight className="size-3" aria-hidden="true" />
          <span className="text-foreground">{product.name}</span>
        </Container>
      </div>

      <section className="py-14 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-2">
          <div className="animate-fade-up overflow-hidden rounded-sm bg-beige lg:sticky lg:top-36 lg:self-start">
            <img
              src={productImage(product)}
              alt={product.name}
              fetchPriority="high"
              width={816}
              height={816}
              className="aspect-square size-full object-cover"
            />
          </div>
          <div className="animate-fade-up">
            <p className="eyebrow">{division.name}</p>
            <h1 className="mt-4 text-5xl text-deep sm:text-6xl">{product.name}</h1>
            <div className="gold-rule mt-6" />
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{product.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/request-a-quote" search={{ category: division.name, product: product.name }} className={btnGold}>
                Request a Quote
              </Link>
              <Link
                to="/request-a-quote"
                search={{ category: division.name, product: product.name, type: "sample" }}
                className={btnOutline}
              >
                Request a Sample
              </Link>
            </div>

            <h2 className="mt-12 text-3xl text-deep">Product details</h2>
            <dl className="mt-5 divide-y divide-border border-y border-border">
              {facts.map(([label, value]) => (
                <div key={label} className="grid gap-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
                  <dt className="text-sm font-semibold text-deep">{label}</dt>
                  <dd className="text-sm text-muted-foreground">{value}</dd>
                </div>
              ))}
            </dl>

            <h2 className="mt-12 text-3xl text-deep">Technical specifications</h2>
            {product.specifications.length > 0 ? (
              <dl className="mt-5 divide-y divide-border border-y border-border">
                {product.specifications.map((s) => (
                  <div key={s.label} className="grid gap-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
                    <dt className="text-sm font-semibold text-deep">{s.label}</dt>
                    <dd className="text-sm text-muted-foreground">{s.value || "Provided with batch documents"}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Technical specifications depend on the variety, grade and batch on offer. A specification sheet is
                provided with each quotation.
              </p>
            )}
          </div>
        </Container>
      </section>

      {related.length > 0 ? (
        <section className="bg-card py-20">
          <Container>
            <SectionHeading eyebrow={division.name} title="More from this division" />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
