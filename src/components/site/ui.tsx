import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center justify-center gap-2 rounded-sm px-6 py-3 text-sm font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-60";

export const btnGold = cn(base, "bg-gold text-deep hover:bg-gold/85");
export const btnPrimary = cn(base, "bg-primary text-primary-foreground hover:bg-deep");
export const btnOutline = cn(base, "border border-primary text-primary hover:bg-primary hover:text-primary-foreground");
export const btnOutlineLight = cn(base, "border border-ivory/50 text-ivory hover:bg-ivory/10");

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8", className)}>{children}</div>;
}

export function PageHero({
  eyebrow,
  title,
  description,
  image,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  image?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-deep text-ivory">
      {image ? (
        <>
          <img
            src={image}
            alt=""
            fetchPriority="high"
            width={1280}
            height={960}
            className="absolute inset-0 -z-20 size-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-deep via-deep/85 to-deep/40" />
        </>
      ) : null}
      <Container className="py-20 sm:py-28">
        <div className="max-w-3xl animate-fade-up">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-5 text-4xl leading-tight sm:text-6xl">{title}</h1>
          <div className="gold-rule mt-7" />
          {description ? <p className="mt-7 text-base leading-relaxed text-ivory/80 sm:text-lg">{description}</p> : null}
          {children ? <div className="mt-9 flex flex-wrap gap-3">{children}</div> : null}
        </div>
      </Container>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  center,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  center?: boolean;
}) {
  return (
    <div className={cn("max-w-2xl", center && "mx-auto text-center")}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 text-3xl leading-tight text-deep sm:text-5xl">{title}</h2>
      {description ? <p className="mt-5 leading-relaxed text-muted-foreground">{description}</p> : null}
    </div>
  );
}

export function StatusBadge({ status, label }: { status: string; label: string }) {
  const tone =
    status === "accepted" || status === "active"
      ? "bg-primary text-primary-foreground"
      : status === "quoted" || status === "sent"
        ? "bg-gold text-deep"
        : status === "declined" || status === "closed"
          ? "bg-muted text-muted-foreground"
          : "bg-beige text-deep";
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", tone)}>
      {label}
    </span>
  );
}
