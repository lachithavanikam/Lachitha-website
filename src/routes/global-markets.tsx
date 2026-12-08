import { lazy, Suspense } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { RouteError, RouteNotFound } from "@/components/site/RouteStates";
import { btnGold, Container, PageHero, SectionHeading, StatusBadge } from "@/components/site/ui";
import type { MarketLocation } from "@/lib/catalog";
import { marketsQuery } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";

const WorldMap = lazy(() => import("@/components/site/WorldMap"));

export const Route = createFileRoute("/global-markets")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketsQuery),
  head: () => ({
    meta: pageMeta("Global Markets", "An interactive map of Lachitha Global's sourcing countries and destination markets, with actual operations shown separately from potential markets."),
  }),
  component: Markets,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function MarketList({ title, items }: { title: string; items: MarketLocation[] }) {
  return (
    <div className="reveal rounded-sm border border-border bg-card p-8">
      <h3 className="text-3xl text-deep">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">None listed yet.</p>
      ) : (
        <ul className="mt-5 divide-y divide-border">
          {items.map((l) => (
            <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <span className="min-w-0 text-sm font-semibold text-deep">
                {l.country}
                {l.city ? <span className="font-normal text-muted-foreground"> · {l.city}</span> : null}
              </span>
              <StatusBadge status={l.status} label={l.status === "active" ? "Actual operations" : "Potential market"} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Markets() {
  const { data: markets } = useSuspenseQuery(marketsQuery);
  const mapFallback = <div className="aspect-[960/500] animate-pulse rounded-sm bg-muted" />;
  return (
    <>
      <PageHero
        eyebrow="Global markets"
        title="Where we source and where we sell."
        description="The map separates countries where we actually trade today from markets we are exploring."
      />
      <section className="py-20 sm:py-28">
        <Container>
          <div className="reveal">
            <SectionHeading
              eyebrow="Interactive map"
              title="Sourcing countries and destination markets."
              description="Solid colour marks actual company operations. An outline marks a potential market that we have not yet traded in."
            />
          </div>
          <div className="mt-12">
            <ClientOnly fallback={mapFallback}>
              <Suspense fallback={mapFallback}>
                <WorldMap locations={markets} />
              </Suspense>
            </ClientOnly>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <MarketList title="Sourcing countries" items={markets.filter((m) => m.kind === "sourcing")} />
            <MarketList title="Destination markets" items={markets.filter((m) => m.kind === "destination")} />
          </div>
        </Container>
      </section>
      <section className="bg-card py-20">
        <Container className="reveal flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl text-deep sm:text-4xl">Is your market not listed?</h2>
            <p className="mt-2 text-muted-foreground">We welcome enquiries from buyers and suppliers in new markets.</p>
          </div>
          <Link to="/contact" className={btnGold}>
            Contact our team
          </Link>
        </Container>
      </section>
    </>
  );
}
