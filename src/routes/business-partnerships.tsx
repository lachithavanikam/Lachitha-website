import { createFileRoute } from "@tanstack/react-router";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { Container, PageHero, SectionHeading } from "@/components/site/ui";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/business-partnerships")({
  head: () => ({
    meta: pageMeta("Business Partnerships", "Partner with Lachitha Global as an importer, wholesaler, distributor or supplier of dry fruits, nuts, dairy products and saffron stigma."),
  }),
  component: Partnerships,
});

const PARTNERS = [
  { title: "Importers and buyers", text: "Secure regular supply of premium food commodities on agreed specifications and terms." },
  { title: "Wholesalers and distributors", text: "Trade our product divisions in your market with a dependable commercial partner." },
  { title: "Producers and exporters", text: "Offer your products to international buyers through our trading relationships." },
  { title: "Food businesses", text: "Source ingredients in bulk for manufacturing, bakery, confectionery and food service." },
];

function Partnerships() {
  return (
    <>
      <PageHero
        eyebrow="Business partnerships"
        title="Become a business partner."
        description="We build long-term trading partnerships with buyers and suppliers who value quality and clear commercial terms."
      />
      <section className="py-24 sm:py-28">
        <Container>
          <div className="reveal">
            <SectionHeading eyebrow="Who we work with" title="Partnerships on both sides of the trade." />
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PARTNERS.map((p) => (
              <div key={p.title} className="reveal border-t border-gold pt-6">
                <h3 className="text-2xl text-deep">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <section className="bg-beige/50 py-20 sm:py-24" id="partner-form">
        <Container className="grid gap-12 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <div>
            <SectionHeading
              eyebrow="Partnership enquiry"
              title="Tell us about your business."
              description="Describe your company, the products you trade and the markets you serve."
            />
          </div>
          <EnquiryForm type="partnership" />
        </Container>
      </section>
    </>
  );
}
