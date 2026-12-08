export type DivisionSlug = "dry-fruits" | "nuts" | "dairy-products" | "saffron-stigma";

export interface Division {
  slug: DivisionSlug;
  name: string;
  tagline: string;
  intro: string;
}

export const DIVISIONS: Division[] = [
  {
    slug: "dry-fruits",
    name: "Dry Fruits",
    tagline: "Sun-dried and dehydrated fruits for trade buyers",
    intro:
      "We trade dried fruits in commercial quantities for importers, wholesalers and food businesses. Varieties, grades and origins are confirmed against each quotation.",
  },
  {
    slug: "nuts",
    name: "Nuts",
    tagline: "Tree nuts and kernels in bulk",
    intro:
      "We buy and sell tree nuts and kernels for wholesale, confectionery and food service buyers. Sizes, grades and origins are confirmed against each quotation.",
  },
  {
    slug: "dairy-products",
    name: "Dairy Products",
    tagline: "Dairy commodities for importers and manufacturers",
    intro:
      "We trade dairy commodities for importers, distributors and food manufacturers. Product specifications and documents are shared with each offer.",
  },
  {
    slug: "saffron-stigma",
    name: "Saffron Stigma",
    tagline: "Red saffron stigma for discerning buyers",
    intro:
      "We trade saffron stigma for importers, wholesalers and premium food businesses. Every specification we share is tied to a batch and supported by its documents.",
  },
];

export function getDivision(slug: string): Division | undefined {
  return DIVISIONS.find((d) => d.slug === slug);
}

export const UNITS = [
  "Kilograms (kg)",
  "Metric tons (MT)",
  "Pounds (lb)",
  "Cartons",
  "Bags",
  "Full container loads",
];

export interface Spec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  category: string;
  slug: string;
  name: string;
  description: string;
  origin: string;
  varieties: string[];
  grades: string[];
  specifications: Spec[];
  packaging: string[];
  moq: string;
  bulk_options: string;
  documentation: string[];
  image_url: string;
  is_active: boolean;
  sort_order: number;
}

export interface MarketLocation {
  id: string;
  country: string;
  city: string;
  kind: "sourcing" | "destination";
  status: "active" | "potential";
  note: string;
  is_visible: boolean;
}

export function parseSpecs(value: unknown): Spec[] {
  if (!Array.isArray(value)) return [];
  const out: Spec[] = [];
  for (const item of value) {
    if (item && typeof item === "object") {
      const rec = item as Record<string, unknown>;
      const label = rec["label"];
      if (typeof label === "string" && label.trim()) {
        const v = rec["value"];
        out.push({ label: label.trim(), value: typeof v === "string" ? v : "" });
      }
    }
  }
  return out;
}

type ProductRow = Omit<Product, "specifications"> & { specifications: unknown };

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    category: row.category,
    slug: row.slug,
    name: row.name,
    description: row.description,
    origin: row.origin,
    varieties: row.varieties,
    grades: row.grades,
    specifications: parseSpecs(row.specifications),
    packaging: row.packaging,
    moq: row.moq,
    bulk_options: row.bulk_options,
    documentation: row.documentation,
    image_url: row.image_url,
    is_active: row.is_active,
    sort_order: row.sort_order,
  };
}

export function toMarket(row: {
  id: string;
  country: string;
  city: string;
  kind: string;
  status: string;
  note: string;
  is_visible: boolean;
}): MarketLocation {
  return {
    id: row.id,
    country: row.country,
    city: row.city,
    kind: row.kind === "sourcing" ? "sourcing" : "destination",
    status: row.status === "active" ? "active" : "potential",
    note: row.note,
    is_visible: row.is_visible,
  };
}

export const ENQUIRY_STATUSES = ["new", "in_review", "quoted", "accepted", "declined", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const STATUS_LABEL: Record<string, string> = {
  new: "Received",
  in_review: "In review",
  quoted: "Quoted",
  accepted: "Accepted",
  declined: "Declined",
  closed: "Closed",
  sent: "Awaiting your response",
};

export const TYPE_LABEL: Record<string, string> = {
  rfq: "Quote request",
  sample: "Sample request",
  general: "General enquiry",
  partnership: "Partnership enquiry",
};
