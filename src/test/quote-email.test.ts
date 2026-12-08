import { describe, expect, it } from "vitest";
import { emptyEnquiry } from "@/lib/enquiry-schema";
import {
  createQuoteConfirmationHtml,
  createQuoteEmailHtml,
  createQuoteEmailText,
  type QuoteEmailDetails,
} from "@/lib/quote-email";
import {
  createQuoteEmailMessages,
  createZohoTransportOptions,
  handleSendQuoteEmail,
} from "@/lib/quote-email-handler";

describe("quote notification email HTML", () => {
  const enquiry: QuoteEmailDetails = {
    ...emptyEnquiry("rfq"),
    full_name: "Buyer Name",
    company_name: "Lachitha Imports",
    email: "buyer@example.com",
    country: "India",
    whatsapp: "+91 9876543210",
    product_category: "Nuts",
    product_name: "Almonds",
    quantity: "10",
    unit: "MT",
    destination_country: "Singapore",
    requirements: "Please include certifications.",
    reference: "LG-12345",
  };

  it("includes the enquiry details and escapes user-provided HTML", () => {
    const html = createQuoteEmailHtml({
      ...enquiry,
      full_name: "<img src=x onerror=alert(1)>",
    });

    expect(html).toContain("LG-12345");
    expect(html).toContain("Almonds");
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).not.toContain("<img");
  });

  it("includes the reference in the buyer confirmation and plain-text sales email", () => {
    const confirmation = createQuoteConfirmationHtml("LG-12345", "<Buyer>");
    const text = createQuoteEmailText(enquiry);

    expect(confirmation).toContain("LG-12345");
    expect(confirmation).toContain("&lt;Buyer&gt;");
    expect(text).toContain("Destination country: Singapore");
    expect(text).toContain("Additional requirements: Please include certifications.");
  });

  it("uses the Zoho SMTP settings and sends the alert and confirmation to the expected addresses", () => {
    const options = createZohoTransportOptions({
      ZOHO_EMAIL: "zoho-user@example.com",
      ZOHO_APP_PASSWORD: "app-password",
    });
    const [salesAlert, buyerConfirmation] = createQuoteEmailMessages(enquiry);

    expect(options).toEqual({
      host: "smtp.zoho.in",
      port: 465,
      secure: true,
      auth: { user: "zoho-user@example.com", pass: "app-password" },
    });
    expect(
      createZohoTransportOptions({
        ZOHO_SMTP_HOST: "smtp.zoho.eu",
        ZOHO_EMAIL: "zoho-user@example.com",
        ZOHO_APP_PASSWORD: "app-password",
      }).host,
    ).toBe("smtp.zoho.eu");
    expect(salesAlert).toMatchObject({
      from: "sales@lachithavanikam.com",
      to: "sales@lachithavanikam.com",
      replyTo: "buyer@example.com",
      subject: "New quote request: LG-12345",
    });
    expect(salesAlert.text).toContain("Required quantity: 10");
    expect(buyerConfirmation).toMatchObject({
      from: "sales@lachithavanikam.com",
      to: "buyer@example.com",
      subject: "We received your quote request: LG-12345",
    });
    expect(buyerConfirmation.text).toContain("LG-12345");
  });
});

describe("POST /api/send-quote-email", () => {
  const env = {
    ZOHO_EMAIL: "sales@lachithavanikam.com",
    ZOHO_APP_PASSWORD: "test-password",
    QUOTE_EMAIL_RATE_LIMITER: { limit: async () => ({ success: true }) },
  };
  const request = (origin = "https://example.com") =>
    new Request("https://example.com/api/send-quote-email", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify({ reference: "LG-12345" }),
    });

  it("sends only a saved quote after validating the same-origin request", async () => {
    const loadQuote = async () => ({
      ...emptyEnquiry("rfq"),
      full_name: "Buyer Name",
      company_name: "Lachitha Imports",
      email: "buyer@example.com",
      country: "India",
      whatsapp: "+91 9876543210",
      product_category: "Nuts",
      product_name: "Almonds",
      quantity: "10",
      unit: "MT",
      destination_country: "Singapore",
      requirements: "Please include certifications.",
      reference: "LG-12345",
    });
    const sendEmails = async () => {};

    const response = await handleSendQuoteEmail(request(), env, { loadQuote, sendEmails });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ sent: true });
  });

  it("rejects cross-origin requests without loading or sending a quote", async () => {
    let loaded = false;
    const response = await handleSendQuoteEmail(request("https://attacker.example"), env, {
      loadQuote: async () => {
        loaded = true;
        return null;
      },
    });

    expect(response.status).toBe(403);
    expect(loaded).toBe(false);
  });

  it("returns an explicit failure when SMTP delivery fails", async () => {
    const response = await handleSendQuoteEmail(request(), env, {
      loadQuote: async () => ({
        ...emptyEnquiry("rfq"),
        full_name: "Buyer Name",
        company_name: "Lachitha Imports",
        email: "buyer@example.com",
        country: "India",
        whatsapp: "+91 9876543210",
        product_category: "Nuts",
        product_name: "Almonds",
        quantity: "10",
        unit: "MT",
        destination_country: "Singapore",
        requirements: "",
        reference: "LG-12345",
      }),
      sendEmails: async () => {
        throw new Error("SMTP unavailable");
      },
    });

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "Quote emails could not be sent." });
  });
});
