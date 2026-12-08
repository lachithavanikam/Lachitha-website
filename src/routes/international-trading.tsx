import { createFileRoute, Link } from "@tanstack/react-router";
import tradingImage from "@/assets/trading-meeting.jpg";
import { btnGold, btnOutlineLight, Container, PageHero, SectionHeading } from "@/components/site/ui";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/international-trading")({
  head: () => ({
    meta: pageMeta("International Trading", "Import and export trading, global commodity sourcing, wholesale trading and bulk B2B supply of premium food commodities."),
  }),
  component: Trading,
});

const SERVICES = [
  { title: "International import trading", text: "We purchase food commodities from overseas suppliers for trade buyers." },
  { title: "International export trading", text: "We sell food commodities to importers and distributors in other markets." },
  { title: "Global commodity sourcing", text: "We identify suppliers who can meet a buyer's product, grade and volume brief." },
  { title: "Wholesale trading", text: "We trade in wholesale volumes with distributors, wholesalers and food businesses." },
  { title: "Bulk purchasing", text: "We buy in bulk from producers and exporters against agreed specifications." },
  { title: "B2B product supply", text: "We supply business customers only, on commercial terms agreed in writing." },
  { title: "International buyer relationships", text: "We work with buyers over repeat orders and learn their requirements." },
  { title: "Supplier partnerships", text: "We build dependable relationships with suppliers who share our focus on quality." },
  { title: "Commercial quotations", text: "Each enquiry is answered with a written quotation stating product, price and terms." },
  { title: "Long-term trading partnerships", text: "We aim for trading relationships that last beyond a single consignment." },
];

function Trading() {
  return (
    <>
      <PageHero
        eyebrow="International trading"
        title="Buying and selling food commodities across borders."
        description="Lachitha Global is a B2B trader. We connect international buyers with suppliers of dry fruits, nuts, dairy products and saffron stigma."
        image={tradingImage}
      >
        <Link to="/request-a-quote" className={btnGold}>
          Request a Quote
        </Link>
        <Link to="/business-partnerships" className={btnOutlineLight}>
          Become a Business Partner
        </Link>
      </PageHero>
      <section className="py-24 sm:py-28">
        <Container>
          <div className="reveal">
            <SectionHeading
              eyebrow="What we do"
              title="Trading capabilities."
              description="Our work is commercial trading: we buy, we sell and we manage the relationship between buyer and supplier."
            />
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2">
            {SERVICES.map((s, i) => (
              <div key={s.title} className="reveal flex gap-6 bg-card p-8">
                <span className="font-display text-3xl text-gold">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-2xl text-deep">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <section className="bg-primary py-20 text-ivory">
        <Container className="reveal flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <h2 className="max-w-xl text-4xl">Have a requirement or a product to offer?</h2>
          <Link to="/contact" className={btnGold}>
            Talk to our trading team
          </Link>
        </Container>
      </section>
    </>
  );
}
