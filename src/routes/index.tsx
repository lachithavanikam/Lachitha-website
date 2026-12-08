import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileCheck2, Globe2, Handshake, PackageSearch, ScrollText, ShieldCheck } from "lucide-react";
import heroImage from "@/assets/hero.jpg";
import qualityImage from "@/assets/quality-inspection.jpg";
import tradingImage from "@/assets/trading-meeting.jpg";
import { btnGold, btnOutline, btnOutlineLight, btnPrimary, Container, SectionHeading } from "@/components/site/ui";
import { DIVISIONS } from "@/lib/catalog";
import { divisionImage } from "@/lib/images";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMeta(
      "International Food Commodity Trading",
      "Your trusted partner in premium global food commodity trading: dry fruits, nuts, dairy products and saffron stigma for international B2B buyers.",
    ),
  }),
  component: Index,
});

const CAPABILITIES = [
  { icon: Globe2, title: "Import and export trading", text: "We buy and sell food commodities across borders on behalf of trade buyers and suppliers." },
  { icon: PackageSearch, title: "Global commodity sourcing", text: "We source products to a buyer's brief and confirm variety, grade and origin in each offer." },
  { icon: ScrollText, title: "Commercial quotations", text: "Every enquiry receives a reference and a written quotation you can review and accept online." },
  { icon: ShieldCheck, title: "Quality-focused trading", text: "Specifications, inspection and batch documents are agreed before a trade is confirmed." },
  { icon: FileCheck2, title: "Clear documentation", text: "Product, packaging and food safety documents are shared against each shipment." },
  { icon: Handshake, title: "Long-term partnerships", text: "We build repeat trading relationships with importers, wholesalers and suppliers." },
];

function Index() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-deep text-ivory">
        <img
          src={heroImage}
          alt="Almonds, cashews, pistachios, dates, dried apricots, saffron threads, milk powder and butter"
          fetchPriority="high"
          width={1920}
          height={1088}
          className="absolute inset-0 -z-20 size-full object-cover object-right"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-deep via-deep/80 to-deep/10" />
        <Container className="flex min-h-[min(calc(100svh-7.25rem),46rem)] items-center py-20">
          <div className="max-w-2xl animate-fade-up">
            <p className="eyebrow">International Food Commodity Trading</p>
            <h1 className="mt-6 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
              Your Trusted Partner in Premium Global Food Commodity Trading.
            </h1>
            <div className="gold-rule mt-8" />
            <p className="mt-8 max-w-xl text-base leading-relaxed text-ivory/85 sm:text-lg">
              Connecting international buyers and suppliers through quality-focused trading of premium dry fruits,
              nuts, dairy products and saffron stigma.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/products" className={btnGold}>
                Explore Our Products
              </Link>
              <Link to="/request-a-quote" className={btnOutlineLight}>
                Request a Bulk Quote
              </Link>
              <Link to="/business-partnerships" className={btnOutlineLight}>
                Become a Business Partner
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-border bg-card">
        <Container className="grid gap-6 py-8 text-center sm:grid-cols-4">
          {DIVISIONS.map((d) => (
            <Link
              key={d.slug}
              to="/products/$category"
              params={{ category: d.slug }}
              className="font-display text-2xl text-deep transition-colors hover:text-primary"
            >
              {d.name}
            </Link>
          ))}
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container>
          <div className="reveal flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Product divisions"
              title="Four divisions. One trading partner."
              description="Each division is traded in commercial quantities, with specifications and documents confirmed against your enquiry."
            />
            <Link to="/products" className={btnOutline}>
              All products <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DIVISIONS.map((d) => (
              <Link
                key={d.slug}
                to="/products/$category"
                params={{ category: d.slug }}
                className="group reveal relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-sm p-7 text-ivory"
              >
                <img
                  src={divisionImage[d.slug]}
                  alt={d.name}
                  loading="lazy"
                  width={1280}
                  height={960}
                  className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-deep via-deep/40 to-transparent" />
                <h3 className="text-3xl">{d.name}</h3>
                <p className="mt-2 text-sm text-ivory/80">{d.tagline}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-gold uppercase">
                  Explore <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-card py-24 sm:py-32">
        <Container className="grid items-center gap-14 lg:grid-cols-2">
          <div className="reveal overflow-hidden rounded-sm">
            <img src={tradingImage} alt="Trade buyers reviewing samples of nuts and dried fruits" loading="lazy" width={1280} height={960} className="aspect-[4/3] size-full object-cover" />
          </div>
          <div className="reveal">
            <SectionHeading
              eyebrow="International trading"
              title="We connect buyers and suppliers across markets."
              description="Lachitha Global is a B2B trader. We buy, sell, import and export food commodities in bulk, and we work directly with importers, wholesalers, distributors and suppliers."
            />
            <Link to="/international-trading" className={`${btnPrimary} mt-9`}>
              How we trade
            </Link>
          </div>
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container>
          <div className="reveal">
            <SectionHeading eyebrow="Why trade with us" title="A trading partner built around clarity." center />
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-sm border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((c) => (
              <div key={c.title} className="reveal bg-card p-9">
                <c.icon className="size-7 text-gold" aria-hidden="true" />
                <h3 className="mt-6 text-2xl text-deep">{c.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-beige/50 py-24 sm:py-32">
        <Container className="grid items-center gap-14 lg:grid-cols-2">
          <div className="reveal lg:order-2">
            <div className="overflow-hidden rounded-sm">
              <img src={qualityImage} alt="Almonds and pistachios being inspected in sample trays" loading="lazy" width={1280} height={960} className="aspect-[4/3] size-full object-cover" />
            </div>
          </div>
          <div className="reveal">
            <SectionHeading
              eyebrow="Quality standards"
              title="Quality you can verify, not just read about."
              description="We only publish quality claims we can support. Inspection, grading, specifications and batch documents are shared with each quotation and shipment."
            />
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/quality-standards" className={btnPrimary}>
                Our quality approach
              </Link>
              <Link to="/global-markets" className={btnOutline}>
                View global markets
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-primary py-20 text-ivory">
        <Container className="reveal flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow">Buyer portal</p>
            <h2 className="mt-4 text-4xl sm:text-5xl">Ready to discuss a bulk requirement?</h2>
            <p className="mt-4 text-ivory/80">
              Send a quote request in minutes, or register as a buyer to track enquiries, quotations and documents in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/request-a-quote" className={btnGold}>
              Request a Quote
            </Link>
            <Link to="/auth" className={btnOutlineLight}>
              Register as a buyer
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
