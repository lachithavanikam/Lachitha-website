import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, ClipboardCheck, FileText, FlaskConical, Layers, Package, ScanLine, ShieldCheck } from "lucide-react";
import qualityImage from "@/assets/quality-inspection.jpg";
import { btnGold, Container, PageHero, SectionHeading } from "@/components/site/ui";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/quality-standards")({
  head: () => ({
    meta: pageMeta("Quality Standards", "How Lachitha Global approaches product inspection, grading, specifications, laboratory testing, food safety documents and batch traceability."),
  }),
  component: Quality,
});

const ITEMS = [
  { icon: ClipboardCheck, title: "Product inspection", text: "Goods are checked against the agreed specification before a trade is confirmed." },
  { icon: Layers, title: "Product grading", text: "Grades are stated in each quotation so buyers know exactly what is on offer." },
  { icon: FileText, title: "Supplier documentation", text: "We collect and review supplier documents relevant to the product and market." },
  { icon: BadgeCheck, title: "Product specifications", text: "A written specification accompanies each offer and forms part of the trade." },
  { icon: FlaskConical, title: "Laboratory testing", text: "Where testing applies, the laboratory report for that batch is shared with the buyer." },
  { icon: ShieldCheck, title: "Food safety documents", text: "Food safety documents required for the product and destination are provided per shipment." },
  { icon: Package, title: "Packaging specifications", text: "Packaging type, size and labelling are agreed in advance and stated in the quotation." },
  { icon: ScanLine, title: "Batch traceability", text: "Batch identification links each consignment to its documents and test reports." },
];

function Quality() {
  return (
    <>
      <PageHero
        eyebrow="Quality standards"
        title="Quality-focused trading, backed by documents."
        description="We agree the specification first and support it with documents for the batch being traded."
        image={qualityImage}
      />
      <section className="py-24 sm:py-28">
        <Container>
          <div className="reveal">
            <SectionHeading eyebrow="Our approach" title="What we check and what we share." />
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ITEMS.map((c) => (
              <div key={c.title} className="reveal rounded-sm border border-border bg-card p-7">
                <c.icon className="size-7 text-gold" aria-hidden="true" />
                <h3 className="mt-5 text-2xl text-deep">{c.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
      <section className="bg-deep py-20 text-ivory">
        <Container className="reveal grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="max-w-2xl">
            <p className="eyebrow">Certificates and claims</p>
            <h2 className="mt-4 text-4xl sm:text-5xl">Only verified certificates are shown here.</h2>
            <p className="mt-5 leading-relaxed text-ivory/75">
              We do not list certificates or quality claims on this website until they have been verified. No
              certificates are published at present. Documents for a specific product and batch are available to
              buyers on request and through the buyer portal.
            </p>
          </div>
          <Link to="/request-a-quote" className={btnGold}>
            Request product documents
          </Link>
        </Container>
      </section>
    </>
  );
}
