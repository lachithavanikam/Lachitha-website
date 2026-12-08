import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ProductCard } from "@/components/site/ProductCard";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { btnGold, btnOutlineLight, btnPrimary, Container, PageHero, SectionHeading } from "@/components/site/ui";
import { getDivision } from "@/lib/catalog";
import { divisionImage } from "@/lib/images";
import { productsQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/products/$category/")({
  loader: async ({ context, params }) => {
    const division = getDivision(params.category);
    if (!division) throw notFound();
    await context.queryClient.ensureQueryData(productsQuery);
    return { name: division.name, intro: division.intro };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? pageMeta(loaderData.name, loaderData.intro)
      : [{ title: "Products | Lachitha Global" }, { name: "robots", content: "noindex" }],
  }),
  component: Category,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const SAFFRON_PARAMETERS = [
  "Product form",
  "Country of origin",
  "Product grade",
  "Moisture content",
  "Crocin value",
  "Safranal value",
  "Picrocrocin value",
  "ISO 3632 classification, where verified",
  "Laboratory reports",
  "Batch identification",
  "Packaging options",
  "Minimum order quantity",
];

function Category() {
  const { category } = Route.useParams();
  const { data: products } = useSuspenseQuery(productsQuery);
  const division = getDivision(category);
  if (!division) return <RouteNotFound />;
  const items = products.filter((p) => p.category === division.slug);
  const isSaffron = division.slug === "saffron-stigma";

  return (
    <>
      <PageHero eyebrow="Product division" title={division.name} description={division.intro} image={divisionImage[division.slug]}>
        <Link to="/request-a-quote" search={{ category: division.name }} className={btnGold}>
          Request a Quote
        </Link>
        <Link to="/products" className={btnOutlineLight}>
          All divisions
        </Link>
      </PageHero>

      <section className="py-20 sm:py-28">
        <Container>
          <div className="reveal">
            <SectionHeading
              eyebrow="Products offered"
              title={`Our ${division.name.toLowerCase()} range`}
              description={
                division.slug === "dairy-products"
                  ? "This list shows the dairy products we currently offer. Ask us if you need something that is not listed."
                  : "Select a product for details, packaging and to request a quotation."
              }
            />
          </div>
          {items.length === 0 ? (
            <p className="mt-12 rounded-sm border border-border bg-card p-10 text-center text-muted-foreground">
              Products in this division are being updated. Please send us an enquiry for current availability.
            </p>
          ) : (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </Container>
      </section>

      {isSaffron ? (
        <section className="bg-deep py-20 text-ivory sm:py-28">
          <Container className="grid gap-14 lg:grid-cols-2">
            <div className="reveal">
              <p className="eyebrow">Specifications</p>
              <h2 className="mt-4 text-4xl sm:text-5xl">Every figure tied to a batch.</h2>
              <p className="mt-6 leading-relaxed text-ivory/75">
                Saffron is traded on measured quality. We do not publish generic figures. The parameters listed here
                are provided for the specific batch on offer, supported by its laboratory report and batch
                identification, and shared with your quotation.
              </p>
              <Link to="/request-a-quote" search={{ category: division.name }} className={`${btnGold} mt-9`}>
                Request batch specifications
              </Link>
            </div>
            <ul className="reveal grid gap-px self-start overflow-hidden rounded-sm border border-ivory/15 bg-ivory/15 sm:grid-cols-2">
              {SAFFRON_PARAMETERS.map((s) => (
                <li key={s} className="bg-deep px-6 py-4 text-sm text-ivory/85">
                  {s}
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      <section className="bg-card py-20">
        <Container className="reveal flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl text-deep sm:text-4xl">Need a bulk quotation for {division.name.toLowerCase()}?</h2>
            <p className="mt-2 text-muted-foreground">Tell us the product, quantity and destination and we will prepare an offer.</p>
          </div>
          <Link to="/request-a-quote" search={{ category: division.name }} className={btnPrimary}>
            Request a Quote
          </Link>
        </Container>
      </section>
    </>
  );
}
