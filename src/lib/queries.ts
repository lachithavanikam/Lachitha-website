import { queryOptions } from "@tanstack/react-query";
import { listMarkets, listProducts } from "./catalog.functions";

export const productsQuery = queryOptions({
  queryKey: ["products", "public"],
  queryFn: () => listProducts(),
  staleTime: 60_000,
});

export const marketsQuery = queryOptions({
  queryKey: ["markets", "public"],
  queryFn: () => listMarkets(),
  staleTime: 60_000,
});
