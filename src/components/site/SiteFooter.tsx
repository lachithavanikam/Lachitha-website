import { Link } from "@tanstack/react-router";
import { DIVISIONS } from "@/lib/catalog";
import { COMPANY_CONTACT_EMAIL, COMPANY_CONTACT_PHONE, COMPANY_CONTACT_PHONE_LINK } from "@/lib/company-contact";
import { Brand } from "./SiteHeader";
import { Container } from "./ui";

const linkClass = "text-sm text-ivory/70 transition-colors hover:text-gold";

export function SiteFooter() {
  return (
    <footer className="bg-deep text-ivory">
      <Container className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
        <div>
          <Brand />
          <p className="mt-6 font-display text-2xl text-ivory">Connecting Markets. Delivering Quality.</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/65">
            Lachitha Global is the international trading name of Lachitha Vanikam, a B2B trader of dry fruits, nuts,
            dairy products and saffron stigma.
          </p>
        </div>
        <div>
          <p className="eyebrow">Products</p>
          <ul className="mt-5 space-y-3">
            {DIVISIONS.map((d) => (
              <li key={d.slug}>
                <Link to="/products/$category" params={{ category: d.slug }} className={linkClass}>
                  {d.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Company</p>
          <ul className="mt-5 space-y-3">
            <li>
              <Link to="/about" className={linkClass}>
                About Us
              </Link>
            </li>
            <li>
              <Link to="/international-trading" className={linkClass}>
                International Trading
              </Link>
            </li>
            <li>
              <Link to="/quality-standards" className={linkClass}>
                Quality Standards
              </Link>
            </li>
            <li>
              <Link to="/global-markets" className={linkClass}>
                Global Markets
              </Link>
            </li>
            <li>
              <Link to="/business-partnerships" className={linkClass}>
                Business Partnerships
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">Trade with us</p>
          <ul className="mt-5 space-y-3">
            <li>
              <Link to="/request-a-quote" className={linkClass}>
                Request a Quote
              </Link>
            </li>
            <li>
              <Link to="/auth" className={linkClass}>
                Buyer Portal
              </Link>
            </li>
            <li>
              <Link to="/contact" className={linkClass}>
                Contact Us
              </Link>
            </li>
            <li>
              <a href={`mailto:${COMPANY_CONTACT_EMAIL}`} className={linkClass}>
                {COMPANY_CONTACT_EMAIL}
              </a>
            </li>
            <li>
              <a href={`tel:${COMPANY_CONTACT_PHONE_LINK}`} className={linkClass}>
                {COMPANY_CONTACT_PHONE}
              </a>
            </li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-ivory/10">
        <Container className="flex flex-col gap-2 py-6 text-xs text-ivory/55 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Lachitha Global. A Lachitha Vanikam business.</span>
          <span className="tracking-[0.2em]">INTERNATIONAL FOOD COMMODITY TRADING</span>
        </Container>
      </div>
    </footer>
  );
}
