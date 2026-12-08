import { useQuery } from "@tanstack/react-query";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldUrl from "world-atlas/countries-50m.json?url";

/** Country outlines, fetched once in the browser and shared by the map and the admin country picker. */
export function useWorld() {
  return useQuery({
    queryKey: ["world-atlas"],
    staleTime: Infinity,
    gcTime: Infinity,
    queryFn: async () => {
      const res = await fetch(worldUrl);
      if (!res.ok) throw new Error("Map data could not be loaded");
      const topology = (await res.json()) as Topology;
      const countries = topology.objects["countries"] as GeometryCollection<{ name: string }>;
      const collection = feature(topology, countries);
      return collection.features.filter((f) => f.properties.name !== "Antarctica");
    },
  });
}

export function useCountryNames(): string[] {
  const { data } = useWorld();
  return (data ?? []).map((f) => f.properties.name).sort((a, b) => a.localeCompare(b));
}
