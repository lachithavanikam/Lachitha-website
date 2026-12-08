import { describe, expect, it, vi } from "vitest";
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
  type QuotePayload,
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
  const quotePayload: QuotePayload = {
    referenceId: "LG-12345",
    name: "Buyer Name",
    company: "Lachitha Imports",
    email: "buyer@example.com",
    phone: "+91 9876543210",
    product: "Nuts / Almonds",
    quantity: "10 MT",
    country: "Singapore",
    notes: "Additional requirements: Please include certifications.",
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
    const [salesAlert, buyerConfirmation] = createQuoteEmailMessages(quotePayload);

    expect(options).toEqual({
      host: "smtp.zoho.in",
      port: 465,
      secure: true,
      startTls: false,
      credentials: { username: "zoho-user@example.com", password: "app-password" },
      authType: "login",
    });
    expect(
      createZohoTransportOptions({
        ZOHO_SMTP_HOST: "smtp.zoho.eu",
        ZOHO_EMAIL: "zoho-user@example.com",
        ZOHO_APP_PASSWORD: "app-password",
      }).host,
    ).toBe("smtp.zoho.eu");
    expect(
      createZohoTransportOptions({ ZOHO_APP_PASSWORD: "app-password" }).credentials.username,
    ).toBe("sales@lachithavanikam.com");
    expect(salesAlert).toMatchObject({
      from: "sales@lachithavanikam.com",
      to: "sales@lachithavanikam.com",
      replyTo: "buyer@example.com",
      subject: "New Bulk Quote Enquiry [LG-12345] - Nuts / Almonds",
    });
    expect(salesAlert.text).toContain("Quantity: 10 MT");
    expect(buyerConfirmation).toMatchObject({
      from: "sales@lachithavanikam.com",
      to: "buyer@example.com",
      subject: "Enquiry Received [LG-12345] - Lachitha Vanikam",
    });
    expect(buyerConfirmation.text).toContain("LG-12345");
  });

  it("falls back to process.env when Worker SMTP bindings are unavailable", () => {
    vi.stubEnv("ZOHO_EMAIL", "runtime-user@example.com");
    vi.stubEnv("ZOHO_APP_PASSWORD", "runtime-password");
    vi.stubEnv("ZOHO_SMTP_HOST", "smtp.runtime.example");

    try {
      expect(createZohoTransportOptions({})).toEqual({
        host: "smtp.runtime.example",
        port: 465,
        secure: true,
        startTls: false,
        credentials: {
          username: "runtime-user@example.com",
          password: "runtime-password",
        },
        authType: "login",
      });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("escapes buyer-controlled fields in WorkerMailer HTML", () => {
    const [salesAlert, buyerConfirmation] = createQuoteEmailMessages({
      ...quotePayload,
      name: "<Buyer>",
      product: "<script>alert(1)</script>",
      notes: "<img src=x>",
    });

    expect(salesAlert.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(salesAlert.html).toContain("&lt;img src=x&gt;");
    expect(salesAlert.html).not.toContain("<img");
    expect(buyerConfirmation.html).toContain("&lt;Buyer&gt;");
  });
});

describe("POST /api/send-quote-email", () => {
  const env = {
    ZOHO_EMAIL: "sales@lachithavanikam.com",
    ZOHO_APP_PASSWORD: "test-password",
    QUOTE_EMAIL_RATE_LIMITER: { limit: async () => ({ success: true }) },
  };
  const quote = {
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
    requirements: "Please include certifications. ".repeat(80),
  };
  const request = (origin = "https://example.com") =>
    new Request("https://example.com/api/send-quote-email", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify({ reference: "LG-12345", enquiry: quote }),
    });

  it("emails validated request details without requiring a database record", async () => {
    let sentQuote: QuotePayload | undefined;

    const response = await handleSendQuoteEmail(request(), env, {
      sendEmails: async (_env, details) => {
        sentQuote = details;
      },
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ sent: true });
    expect(sentQuote).toMatchObject({
      referenceId: "LG-12345",
      name: "Buyer Name",
      product: "Nuts / Almonds",
      quantity: "10 MT",
      country: "Singapore",
      notes: expect.stringContaining("Please include certifications."),
    });
  });

  it("rejects cross-origin requests without sending a quote", async () => {
    let sent = false;
    const response = await handleSendQuoteEmail(request("https://attacker.example"), env, {
      sendEmails: async () => {
        sent = true;
      },
    });

    expect(response.status).toBe(403);
    expect(sent).toBe(false);
  });

  it("rejects references containing header control characters", async () => {
    let sent = false;
    const unsafeRequest = new Request("https://example.com/api/send-quote-email", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://example.com" },
      body: JSON.stringify({ reference: "LG-12345\nBcc: attacker@example.com", enquiry: quote }),
    });

    const response = await handleSendQuoteEmail(unsafeRequest, env, {
      sendEmails: async () => {
        sent = true;
      },
    });

    expect(response.status).toBe(400);
    expect(sent).toBe(false);
  });

  it("returns an explicit failure when SMTP delivery fails", async () => {
    const response = await handleSendQuoteEmail(request(), env, {
      sendEmails: async () => {
        throw new Error("SMTP unavailable");
      },
    });

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      error: "Quote emails could not be sent.",
      details: "SMTP unavailable",
    });
  });

  it("returns SMTP diagnostics without exposing the configured password", async () => {
    const response = await handleSendQuoteEmail(request(), env, {
      sendEmails: async () => {
        throw new Error(`SMTP AUTH failed for password ${env.ZOHO_APP_PASSWORD}`);
      },
    });

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      error: "Quote emails could not be sent.",
      details: "SMTP AUTH failed for password [redacted]",
    });
  });

  it("reports missing Zoho credentials without returning 503", async () => {
    vi.stubEnv("ZOHO_APP_PASSWORD", "");
    let response: Response;
    try {
      response = await handleSendQuoteEmail(request(), { ...env, ZOHO_APP_PASSWORD: "" });
    } finally {
      vi.unstubAllEnvs();
    }

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "Email service is not configured." });
  });

  it("continues sending when the rate-limit binding is missing", async () => {
    let sent = false;
    const response = await handleSendQuoteEmail(
      request(),
      {
        ZOHO_EMAIL: env.ZOHO_EMAIL,
        ZOHO_APP_PASSWORD: env.ZOHO_APP_PASSWORD,
      },
      {
        sendEmails: async () => {
          sent = true;
        },
      },
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ sent: true });
    expect(sent).toBe(true);
  });

  it("reports a rate-limiter failure without returning 503", async () => {
    const response = await handleSendQuoteEmail(request(), {
      ...env,
      QUOTE_EMAIL_RATE_LIMITER: {
        limit: async () => {
          throw new Error("Binding unavailable");
        },
      },
    });

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "Email service is temporarily unavailable." });
  });
});
