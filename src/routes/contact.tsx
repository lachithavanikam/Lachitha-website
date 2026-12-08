import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { btnGold, Container, PageHero } from "@/components/site/ui";
import { pageMeta } from "@/lib/seo";
import { COMPANY_CONTACT_EMAIL, COMPANY_CONTACT_PHONE, COMPANY_CONTACT_PHONE_LINK } from "@/lib/company-contact";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: pageMeta("Contact Us", "Contact Lachitha Global about trading dry fruits, nuts, dairy products and saffron stigma, or request a bulk quotation."),
  }),
  component: Contact,
});

function Contact() {
  return (
    <>
      <PageHero
        eyebrow="Contact us"
        title="Speak to our trading team."
        description="For a price on a specific product, use the quote request form so we have the details we need."
      >
        <Link to="/request-a-quote" className={btnGold}>
          Request a Quote
        </Link>
      </PageHero>
      <section className="py-20 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="self-start rounded-sm bg-deep p-8 text-ivory">
            <p className="eyebrow">Lachitha Global</p>
            <p className="mt-3 text-sm text-ivory/70">A Lachitha Vanikam business</p>
            <ul className="mt-8 space-y-6 text-sm">
              <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
                <Mail className="size-5 shrink-0 text-gold" aria-hidden="true" />
                <a href={`mailto:${COMPANY_CONTACT_EMAIL}`} className="break-words hover:text-gold">
                  {COMPANY_CONTACT_EMAIL}
                </a>
              </li>
              <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
                <Phone className="size-5 shrink-0 text-gold" aria-hidden="true" />
                <a href={`tel:${COMPANY_CONTACT_PHONE_LINK}`} className="text-ivory/70 hover:text-gold">
                  {COMPANY_CONTACT_PHONE}
                </a>
              </li>
              <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
                <MessageCircle className="size-5 shrink-0 text-gold" aria-hidden="true" />
                <span className="text-ivory/70">[WhatsApp number to be added]</span>
              </li>
              <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
                <MapPin className="size-5 shrink-0 text-gold" aria-hidden="true" />
                <span className="text-ivory/70">[Office address to be added]</span>
              </li>
            </ul>
          </div>
          <EnquiryForm type="general" />
        </Container>
      </section>
    </>
  );
}
