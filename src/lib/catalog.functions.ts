import { createServerFn } from "@tanstack/react-start";
import { toMarket, toProduct } from "./catalog";
import { createPublicClient } from "./public-client.server";

export const listProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await createPublicClient()
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) {
    console.error("listProducts", error.message);
    throw new Error("Products could not be loaded");
  }
  return data.map(toProduct);
});

export const listMarkets = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await createPublicClient()
    .from("market_locations")
    .select("*")
    .eq("is_visible", true)
    .order("country");
  if (error) {
    console.error("listMarkets", error.message);
    throw new Error("Markets could not be loaded");
  }
  return data.map(toMarket);
});
