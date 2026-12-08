import { describe, expect, it } from "vitest";
import { emptyEnquiry } from "@/lib/enquiry-schema";
import { createQuoteEmailHtml } from "@/lib/quote-email";

describe("quote notification email HTML", () => {
  it("includes the enquiry details and escapes user-provided HTML", () => {
    const html = createQuoteEmailHtml({
      ...emptyEnquiry("rfq"),
      full_name: "<img src=x onerror=alert(1)>",
      company_name: "Lachitha Imports",
      product_name: "Almonds",
      reference: "LG-12345",
    });

    expect(html).toContain("LG-12345");
    expect(html).toContain("Almonds");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).not.toContain("<img");
  });
});
