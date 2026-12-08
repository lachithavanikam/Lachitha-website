import { z } from "zod";

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);

export const enquirySchema = z
  .object({
    type: z.enum(["rfq", "sample", "general", "partnership"]),
    full_name: text(120).min(1, "Enter your full name"),
    company_name: text(160),
    email: z.string().trim().max(255).email("Enter a valid business email"),
    country: text(80),
    whatsapp: text(40),
    product_category: text(80),
    product_name: text(160),
    quantity: text(60),
    unit: text(40),
    grade: text(120),
    packaging: text(200),
    destination_country: text(80),
    target_price: text(80),
    requirements: text(4000),
  })
  .superRefine((v, ctx) => {
    const need = (key: keyof typeof v, message: string) => {
      if (!v[key]) ctx.addIssue({ code: "custom", path: [key], message });
    };
    need("company_name", "Enter your company name");
    need("country", "Enter your country");
    if (v.type === "rfq" || v.type === "sample") {
      need("whatsapp", "Enter a WhatsApp number");
      need("product_category", "Choose a product category");
      need("product_name", "Enter the product you need");
      need("destination_country", "Enter the destination country");
    }
    if (v.type === "rfq") {
      need("quantity", "Enter the quantity you need");
      need("unit", "Choose a unit");
    }
    if (v.type === "general" || v.type === "partnership") {
      need("requirements", "Tell us a little about your enquiry");
    }
  });

export type EnquiryInput = z.infer<typeof enquirySchema>;

export function createEnquiryReference(): string {
  return `LGC-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

export const emptyEnquiry = (type: EnquiryInput["type"]): EnquiryInput => ({
  type,
  full_name: "",
  company_name: "",
  email: "",
  country: "",
  whatsapp: "",
  product_category: "",
  product_name: "",
  quantity: "",
  unit: "",
  grade: "",
  packaging: "",
  destination_country: "",
  target_price: "",
  requirements: "",
});
