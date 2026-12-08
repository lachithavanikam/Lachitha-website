import { createFileRoute } from "@tanstack/react-router";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { Container, PageHero } from "@/components/site/ui";
import { productsQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";

interface QuoteSearch {
  category?: string;
  product?: string;
  type?: "sample";
}

export const Route = createFileRoute("/request-a-quote")({
  validateSearch: (s: Record<string, unknown>): QuoteSearch => {
    const out: QuoteSearch = {};
    const category = s["category"];
    const product = s["product"];
    if (typeof category === "string" && category) out.category = category.slice(0, 80);
    if (typeof product === "string" && product) out.product = product.slice(0, 160);
    if (s["type"] === "sample") out.type = "sample";
    return out;
  },
  loader: async ({ context }) => {
    try {
      return {
        products: await context.queryClient.ensureQueryData(productsQuery),
        supabaseAvailable: true,
      };
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.startsWith("Supabase configuration is incomplete.")
      ) {
        return { products: [], supabaseAvailable: false };
      }
      throw error;
    }
  },
  head: () => ({
    meta: pageMeta("Request a Quote", "Request a bulk quotation for dry fruits, nuts, dairy products or saffron stigma. Every enquiry receives its own reference."),
  }),
  component: RequestQuote,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const STEPS = [
  { title: "Enquiry reference", text: "Your request is saved and given a unique reference straight away." },
  { title: "Review by our sales team", text: "We check availability, grade and packaging against your requirement." },
  { title: "Written quotation", text: "Registered buyers can view, accept or decline quotations in the buyer portal." },
];

function RequestQuote() {
  const search = Route.useSearch();
  const { products, supabaseAvailable } = Route.useLoaderData();
  const type = search.type === "sample" ? "sample" : "rfq";
  return (
    <>
      <PageHero
        eyebrow={type === "sample" ? "Sample request" : "Request a quote"}
        title={type === "sample" ? "Request a product sample." : "Tell us what you need. We will prepare an offer."}
        description="Share your product, quantity and destination. The more detail you give, the more precise our quotation."
      />
      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
          {supabaseAvailable ? (
            <EnquiryForm
              key={`${type}-${search.category ?? ""}-${search.product ?? ""}`}
              type={type}
              products={products}
              initial={{
                product_category: search.category ?? "",
                product_name: search.product ?? "",
              }}
            />
          ) : (
            <div
              className="self-start rounded-sm border border-border bg-card p-6 sm:p-10"
              role="status"
            >
              <h2 className="font-display text-3xl text-deep">
                Quote requests are temporarily unavailable
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                We can’t connect to our enquiry service right now. Please try again later.
              </p>
            </div>
          )}
          <aside className="self-start rounded-sm bg-deep p-8 text-ivory">
            <p className="eyebrow">What happens next</p>
            <ol className="mt-6 space-y-7">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <p className="font-display text-3xl text-gold">0{i + 1}</p>
                  <p className="mt-1 font-semibold">{s.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ivory/70">{s.text}</p>
                </li>
              ))}
            </ol>
          </aside>
        </Container>
      </section>
    </>
  );
}
