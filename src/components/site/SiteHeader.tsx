import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Menu } from "lucide-react";
import logo from "@/assets/lachitha-vanikam-logo.jpg.asset.json";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { DIVISIONS } from "@/lib/catalog";
import { COMPANY_CONTACT_EMAIL } from "@/lib/company-contact";
import { btnGold, Container } from "./ui";

const linkClass =
  "text-[13px] font-medium tracking-wide text-ivory/85 transition-colors hover:text-gold data-[status=active]:text-gold";

export function Brand({ light = true }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-3" aria-label="Lachitha Global home">
      <img
        src={logo.url}
        alt="Lachitha Vanikam logo"
        width={56}
        height={56}
        className="size-12 shrink-0 rounded-full sm:size-14 bg-card object-contain"
      />
      <span className="leading-none">
        <span className={`block font-display text-base font-semibold tracking-[0.12em] whitespace-nowrap sm:text-xl ${light ? "text-ivory" : "text-deep"}`}>
          LACHITHA GLOBAL
        </span>
        <span className="mt-1.5 block text-[7px] font-semibold tracking-[0.18em] whitespace-nowrap text-gold sm:text-[9px] sm:tracking-[0.22em]">
          INTERNATIONAL FOOD COMMODITY TRADING
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const { user, isAdmin, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 bg-primary shadow-soft">
      <div className="hidden bg-deep text-ivory/75 lg:block">
        <Container className="flex h-9 items-center justify-between text-xs">
          <span className="tracking-wide">Connecting Markets. Delivering Quality.</span>
          <span className="flex items-center gap-5">
            <a href={`mailto:${COMPANY_CONTACT_EMAIL}`} className="hover:text-gold">
              {COMPANY_CONTACT_EMAIL}
            </a>
            {user ? (
              <>
                {isAdmin ? (
                  <Link to="/admin" className="hover:text-gold">
                    Admin dashboard
                  </Link>
                ) : null}
                <Link to="/portal" className="hover:text-gold">
                  Buyer portal
                </Link>
                <button type="button" onClick={() => void signOut()} className="hover:text-gold">
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/auth" className="hover:text-gold">
                Buyer sign in
              </Link>
            )}
          </span>
        </Container>
      </div>
      <Container className="flex h-20 items-center justify-between gap-6">
        <Brand />
        <nav className="hidden items-center gap-5 xl:flex" aria-label="Main">
          <Link to="/" className={linkClass} activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/about" className={linkClass}>
            About Us
          </Link>
          <div className="group relative">
            <Link to="/products" className={`${linkClass} inline-flex items-center gap-1`}>
              Products <ChevronDown className="size-3.5" aria-hidden="true" />
            </Link>
            <div className="invisible absolute top-full left-0 pt-4 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="w-56 rounded-sm border border-gold/30 bg-deep py-2 shadow-soft">
                {DIVISIONS.map((d) => (
                  <Link
                    key={d.slug}
                    to="/products/$category"
                    params={{ category: d.slug }}
                    className="block px-5 py-2.5 text-sm text-ivory/85 hover:bg-ivory/10 hover:text-gold"
                  >
                    {d.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <Link to="/international-trading" className={linkClass}>
            International Trading
          </Link>
          <Link to="/quality-standards" className={linkClass}>
            Quality Standards
          </Link>
          <Link to="/global-markets" className={linkClass}>
            Global Markets
          </Link>
          <Link to="/business-partnerships" className={linkClass}>
            Partnerships
          </Link>
          <Link to="/contact" className={linkClass}>
            Contact Us
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <Link to="/request-a-quote" className={`${btnGold} px-5 py-2.5 whitespace-nowrap`}>
              Request a Quote
            </Link>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="inline-flex size-11 items-center justify-center rounded-sm border border-ivory/30 text-ivory xl:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="right" className="w-80 overflow-y-auto border-gold/30 bg-deep p-6 text-ivory">
              <SheetTitle className="font-display text-xl tracking-[0.12em] text-ivory">LACHITHA GLOBAL</SheetTitle>
              <nav className="mt-6 flex flex-col text-[15px]" aria-label="Mobile">
                {(
                  [
                    ["/", "Home"],
                    ["/about", "About Us"],
                    ["/products", "Products"],
                  ] as const
                ).map(([to, label]) => (
                  <Link key={to} to={to} onClick={close} className="border-b border-ivory/10 py-3 hover:text-gold">
                    {label}
                  </Link>
                ))}
                {DIVISIONS.map((d) => (
                  <Link
                    key={d.slug}
                    to="/products/$category"
                    params={{ category: d.slug }}
                    onClick={close}
                    className="border-b border-ivory/10 py-3 pl-4 text-sm text-ivory/75 hover:text-gold"
                  >
                    {d.name}
                  </Link>
                ))}
                {(
                  [
                    ["/international-trading", "International Trading"],
                    ["/quality-standards", "Quality Standards"],
                    ["/global-markets", "Global Markets"],
                    ["/business-partnerships", "Business Partnerships"],
                    ["/contact", "Contact Us"],
                  ] as const
                ).map(([to, label]) => (
                  <Link key={to} to={to} onClick={close} className="border-b border-ivory/10 py-3 hover:text-gold">
                    {label}
                  </Link>
                ))}
                {user ? (
                  <>
                    <Link to="/portal" onClick={close} className="border-b border-ivory/10 py-3 hover:text-gold">
                      Buyer portal
                    </Link>
                    {isAdmin ? (
                      <Link to="/admin" onClick={close} className="border-b border-ivory/10 py-3 hover:text-gold">
                        Admin dashboard
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        void signOut();
                      }}
                      className="border-b border-ivory/10 py-3 text-left hover:text-gold"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <Link to="/auth" onClick={close} className="border-b border-ivory/10 py-3 hover:text-gold">
                    Buyer sign in
                  </Link>
                )}
                <Link to="/request-a-quote" onClick={close} className={`${btnGold} mt-6`}>
                  Request a Quote
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}
