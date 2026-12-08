import { createFileRoute, Link } from "@tanstack/react-router";
import tradingImage from "@/assets/trading-meeting.jpg";
import { btnGold, btnPrimary, Container, PageHero, SectionHeading } from "@/components/site/ui";
import { DIVISIONS } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: pageMeta(
      "About Us",
      "Lachitha Global is the international trading name of Lachitha Vanikam, a B2B trader of dry fruits, nuts, dairy products and saffron stigma.",
    ),
  }),
  component: About,
});

const PRINCIPLES = [
  { title: "Quality first", text: "We agree specifications before price, and we stand behind what we quote." },
  { title: "Honest information", text: "We share only the grades, origins and documents we can support for a given batch." },
  { title: "Commercial clarity", text: "Written quotations, clear terms and a single reference for every enquiry." },
  { title: "Lasting relationships", text: "We aim for repeat business with buyers and suppliers, not one-off trades." },
];

function About() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="A trading house connecting markets and delivering quality."
        description="Lachitha Global is the international trading name of Lachitha Vanikam. We are B2B traders of premium food commodities."
        image={tradingImage}
      />
      <section className="py-24 sm:py-28">
        <Container className="grid gap-14 lg:grid-cols-2">
          <div className="reveal">
            <SectionHeading eyebrow="Who we are" title="International food commodity traders." />
          </div>
          <div className="reveal space-y-5 leading-relaxed text-muted-foreground">
            <p>
              We buy and sell food commodities for business customers. Our work covers international buying and
              selling, importing, exporting, wholesale trading, bulk supply and long-term business partnerships.
            </p>
            <p>
              Our customers are importers, wholesalers, distributors and food businesses. Our suppliers are producers
              and exporters who can meet agreed specifications. We sit between the two and make the trade work for both.
            </p>
            <p className="font-display text-2xl text-deep">"Connecting Markets. Delivering Quality."</p>
          </div>
        </Container>
      </section>
      <section className="bg-card py-24 sm:py-28">
        <Container>
          <div className="reveal">
            <SectionHeading eyebrow="What we trade" title="Four product divisions." center />
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DIVISIONS.map((d) => (
              <Link
                key={d.slug}
                to="/products/$category"
                params={{ category: d.slug }}
                className="reveal rounded-sm border border-border p-8 transition-shadow hover:shadow-soft"
              >
                <h3 className="text-2xl text-deep">{d.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{d.tagline}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      <section className="py-24 sm:py-28">
        <Container>
          <div className="reveal">
            <SectionHeading eyebrow="How we work" title="The principles behind every trade." />
          </div>
          <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((p, i) => (
              <div key={p.title} className="reveal border-t border-gold pt-6">
                <p className="font-display text-3xl text-gold">0{i + 1}</p>
                <h3 className="mt-3 text-2xl text-deep">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap gap-3">
            <Link to="/request-a-quote" className={btnGold}>
              Request a Quote
            </Link>
            <Link to="/business-partnerships" className={btnPrimary}>
              Become a Business Partner
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
