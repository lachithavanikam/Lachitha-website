import { useMemo, useState } from "react";
import { geoCentroid, geoNaturalEarth1, geoPath } from "d3-geo";
import type { MarketLocation } from "@/lib/catalog";
import { useWorld } from "@/lib/world";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./ui";

const W = 960;
const H = 500;
type Filter = "all" | "sourcing" | "destination";

export default function WorldMap({ locations }: { locations: MarketLocation[] }) {
  const { data: features, isLoading, isError } = useWorld();
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<string | null>(null);

  const shown = useMemo(
    () => locations.filter((l) => filter === "all" || l.kind === filter),
    [locations, filter],
  );
  const byCountry = useMemo(() => {
    const map = new Map<string, MarketLocation[]>();
    for (const l of shown) map.set(l.country, [...(map.get(l.country) ?? []), l]);
    return map;
  }, [shown]);

  const shapes = useMemo(() => {
    if (!features) return [];
    const projection = geoNaturalEarth1().fitExtent(
      [
        [6, 6],
        [W - 6, H - 6],
      ],
      { type: "Sphere" },
    );
    const path = geoPath(projection);
    return features.map((f) => ({
      name: f.properties.name,
      d: path(f) ?? "",
      point: projection(geoCentroid(f)),
    }));
  }, [features]);

  const tone = (locs: MarketLocation[]) => {
    const kinds = new Set(locs.map((l) => l.kind));
    const active = locs.some((l) => l.status === "active");
    const color = kinds.size > 1 ? "var(--deep)" : kinds.has("sourcing") ? "var(--primary)" : "var(--gold)";
    return { color, active };
  };

  const selectedLocs = selected ? (byCountry.get(selected) ?? []) : [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-sm border border-border bg-card p-1" role="group" aria-label="Filter markets">
          {(
            [
              ["all", "All markets"],
              ["sourcing", "Sourcing"],
              ["destination", "Destination"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => {
                setFilter(value);
                setSelected(null);
              }}
              className={cn(
                "rounded-sm px-4 py-2 text-sm font-semibold transition-colors",
                filter === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-deep",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
          <li className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-primary" /> Sourcing
          </li>
          <li className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-gold" /> Destination
          </li>
          <li className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-deep" /> Actual operations (solid)
          </li>
          <li className="flex items-center gap-2">
            <span className="size-3 rounded-full border-2 border-deep" /> Potential market (outline)
          </li>
        </ul>
      </div>

      <div className="mt-6 overflow-hidden rounded-sm border border-border bg-card">
        {isError ? (
          <p className="p-10 text-center text-sm text-muted-foreground">The map could not be loaded. The list below shows every market.</p>
        ) : isLoading || !features ? (
          <div className="aspect-[960/500] animate-pulse bg-muted" aria-label="Loading map" />
        ) : (
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="World map of sourcing countries and destination markets">
            {shapes.map((s) => {
              const locs = byCountry.get(s.name);
              if (!locs) return <path key={s.name} d={s.d} fill="var(--beige)" stroke="var(--card)" strokeWidth={0.4} />;
              const t = tone(locs);
              return (
                <path
                  key={s.name}
                  d={s.d}
                  fill={t.color}
                  fillOpacity={t.active ? 0.95 : 0.28}
                  stroke={t.color}
                  strokeWidth={selected === s.name ? 1.6 : 0.7}
                  strokeDasharray={t.active ? undefined : "3 2"}
                  className="cursor-pointer transition-opacity hover:opacity-80"
                  onClick={() => setSelected(s.name)}
                />
              );
            })}
            {shapes.map((s) => {
              const locs = byCountry.get(s.name);
              if (!locs || !s.point) return null;
              const t = tone(locs);
              return (
                <g
                  key={`m-${s.name}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${s.name}: ${locs.map((l) => `${l.status === "active" ? "actual" : "potential"} ${l.kind} market`).join(", ")}`}
                  className="cursor-pointer outline-none"
                  onClick={() => setSelected(s.name)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(s.name);
                    }
                  }}
                >
                  <circle cx={s.point[0]} cy={s.point[1]} r={selected === s.name ? 11 : 8} fill={t.color} fillOpacity={0.18} />
                  <circle
                    cx={s.point[0]}
                    cy={s.point[1]}
                    r={4.5}
                    fill={t.active ? t.color : "var(--card)"}
                    stroke={t.color}
                    strokeWidth={2}
                  />
                </g>
              );
            })}
          </svg>
        )}
      </div>

      <div className="mt-4 min-h-16 rounded-sm border border-border bg-card p-5" aria-live="polite">
        {selected && selectedLocs.length > 0 ? (
          <div>
            <p className="font-display text-2xl text-deep">{selected}</p>
            <ul className="mt-3 space-y-2">
              {selectedLocs.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center gap-3 text-sm">
                  <StatusBadge status={l.status} label={l.status === "active" ? "Actual operations" : "Potential market"} />
                  <span className="font-semibold text-deep">{l.kind === "sourcing" ? "Sourcing country" : "Destination market"}</span>
                  {l.city ? <span className="text-muted-foreground">{l.city}</span> : null}
                  {l.note ? <span className="text-muted-foreground">{l.note}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Select a highlighted country to see how it relates to our trading.</p>
        )}
      </div>
    </div>
  );
}
