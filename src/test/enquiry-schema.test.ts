import { describe, expect, it } from "vitest";
import { emptyEnquiry, enquirySchema } from "@/lib/enquiry-schema";

const validRfq = {
  ...emptyEnquiry("rfq"),
  full_name: "Asha Rao",
  company_name: "Rao Imports",
  email: "asha@raoimports.com",
  country: "United Arab Emirates",
  whatsapp: "+971500000000",
  product_category: "Nuts",
  product_name: "Almonds",
  quantity: "20",
  unit: "Metric tons (MT)",
  destination_country: "United Arab Emirates",
};

describe("request a quote form rules", () => {
  it("accepts a quote request without a target price", () => {
    expect(enquirySchema.safeParse(validRfq).success).toBe(true);
  });

  it("rejects a quote request without a quantity", () => {
    expect(enquirySchema.safeParse({ ...validRfq, quantity: "" }).success).toBe(false);
  });

  it("rejects an invalid business email", () => {
    expect(enquirySchema.safeParse({ ...validRfq, email: "not-an-email" }).success).toBe(false);
  });
});
