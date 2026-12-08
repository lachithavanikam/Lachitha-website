import { z } from "zod";
import { enquirySchema, type EnquiryInput } from "./enquiry-schema";
import { escapeHtml } from "./quote-email";

interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  ZOHO_SMTP_HOST?: string;
  ZOHO_EMAIL?: string;
  ZOHO_APP_PASSWORD?: string;
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  QUOTE_EMAIL_RATE_LIMITER?: RateLimitBinding;
}

export type QuoteEmailEnvironment = Env;

export interface QuotePayload {
  referenceId: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  product?: string;
  quantity?: string;
  country?: string;
  notes?: string;
}

export interface QuoteEmailDependencies {
  sendEmails?: (env: Env, quote: QuotePayload) => Promise<unknown>;
}

export interface QuoteEmailMessage {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}

export interface ZohoTransportOptions {
  host: string;
  port: 465;
  secure: true;
  startTls: false;
  credentials: { username: string; password: string };
  authType: "login";
}

const requestSchema = z.object({
  reference: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/),
  enquiry: enquirySchema,
});
const sender = "sales@lachithavanikam.com";

function getZohoAppPassword(env: Env): string | undefined {
  return env.ZOHO_APP_PASSWORD || process.env["ZOHO_APP_PASSWORD"];
}

function jsonResponse(
  status: number,
  body: { error?: string; details?: string; sent?: boolean },
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function safeErrorMessage(error: unknown, secret?: string): string {
  const message = error instanceof Error ? error.message : String(error);
  return secret ? message.split(secret).join("[redacted]") : message;
}

function safeHeaderValue(value: string): string {
  return Array.from(value, (character) => {
    const code = character.charCodeAt(0);
    return code < 32 || code === 127 ? " " : character;
  })
    .join("")
    .trim()
    .slice(0, 120);
}

function toQuotePayload(reference: string, enquiry: EnquiryInput): QuotePayload {
  const product = [enquiry.product_category, enquiry.product_name].filter(Boolean).join(" / ");
  const quantity = [enquiry.quantity, enquiry.unit].filter(Boolean).join(" ");
  const notes = [
    `Request type: ${enquiry.type}`,
    enquiry.country && `Buyer country: ${enquiry.country}`,
    enquiry.grade && `Product grade: ${enquiry.grade}`,
    enquiry.packaging && `Packaging preference: ${enquiry.packaging}`,
    enquiry.target_price && `Target price: ${enquiry.target_price}`,
    enquiry.requirements && `Additional requirements: ${enquiry.requirements}`,
  ]
    .filter((line): line is string => Boolean(line))
    .join("\n");

  return {
    referenceId: reference,
    name: enquiry.full_name,
    email: enquiry.email,
    country: enquiry.destination_country || enquiry.country,
    ...(enquiry.company_name ? { company: enquiry.company_name } : {}),
    ...(enquiry.whatsapp ? { phone: enquiry.whatsapp } : {}),
    ...(product ? { product } : {}),
    ...(quantity ? { quantity } : {}),
    ...(notes ? { notes } : {}),
  };
}

export function createZohoTransportOptions(env: Env): ZohoTransportOptions {
  const zohoPass = getZohoAppPassword(env);
  if (!zohoPass) {
    throw new Error("ZOHO_APP_PASSWORD is missing in Cloudflare environment secrets.");
  }

  return {
    host: env.ZOHO_SMTP_HOST || process.env["ZOHO_SMTP_HOST"] || "smtp.zoho.in",
    port: 465,
    secure: true,
    startTls: false,
    credentials: {
      username: env.ZOHO_EMAIL || process.env["ZOHO_EMAIL"] || sender,
      password: zohoPass,
    },
    authType: "login",
  };
}

export function createQuoteEmailMessages(
  quote: QuotePayload,
  zohoUser = sender,
): [QuoteEmailMessage, QuoteEmailMessage] {
  const displayName = safeHeaderValue(quote.name) || "Buyer";
  const product = quote.product || "General";
  const salesDetails = [
    ["Reference ID", quote.referenceId],
    ["Name", quote.name],
    ["Company", quote.company],
    ["Email", quote.email],
    ["Phone", quote.phone],
    ["Product", quote.product],
    ["Quantity", quote.quantity],
    ["Country", quote.country],
    ["Notes", quote.notes],
  ] as const;
  const textValue = (value: string | undefined) => value || "-";
  const salesText = [
    "New Quote Enquiry Received:",
    "",
    ...salesDetails.map(([label, value]) => `${label}: ${textValue(value)}`),
  ].join("\n");
  const salesHtml = [
    "<h2>New Bulk Quote Enquiry</h2>",
    ...salesDetails.map(
      ([label, value]) =>
        `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(textValue(value))}</p>`,
    ),
  ].join("\n");
  const confirmationText = `Dear ${displayName},\n\nThank you for your bulk enquiry with Lachitha Vanikam. Your enquiry reference ID is ${quote.referenceId}.\n\nOur sales team will review your requirements and get back to you shortly.\n\nWarm regards,\nLachitha Vanikam Sales Team\nsales@lachithavanikam.com`;
  const confirmationHtml = `<p>Dear ${escapeHtml(displayName)},</p><p>Thank you for your bulk enquiry with <strong>Lachitha Vanikam</strong>.</p><p>Your enquiry reference ID is: <strong>${escapeHtml(quote.referenceId)}</strong></p><p>Our sales team will review your requirements and get back to you shortly.</p><br/><p>Warm regards,<br/><strong>Lachitha Vanikam Sales Team</strong><br/>sales@lachithavanikam.com</p>`;

  return [
    {
      from: zohoUser,
      to: zohoUser,
      replyTo: quote.email,
      subject: `New Bulk Quote Enquiry [${quote.referenceId}] - ${safeHeaderValue(product) || "General"}`,
      text: salesText,
      html: salesHtml,
    },
    {
      from: zohoUser,
      to: quote.email,
      subject: `Enquiry Received [${quote.referenceId}] - Lachitha Vanikam`,
      text: confirmationText,
      html: confirmationHtml,
    },
  ];
}

export async function sendQuoteEmails(env: Env, quote: QuotePayload) {
  const options = createZohoTransportOptions(env);
  const { WorkerMailer } = await import("worker-mailer");
  const mailer = await WorkerMailer.connect(options);
  const [salesAlert, buyerConfirmation] = createQuoteEmailMessages(
    quote,
    options.credentials.username,
  );

  try {
    await mailer.send({
      from: { name: "Lachitha Vanikam Website", email: options.credentials.username },
      to: [{ name: "Lachitha Sales", email: options.credentials.username }],
      ...(salesAlert.replyTo
        ? { reply: { name: safeHeaderValue(quote.name) || "Buyer", email: salesAlert.replyTo } }
        : {}),
      subject: salesAlert.subject,
      text: salesAlert.text,
      html: salesAlert.html,
    });

    if (quote.email) {
      await mailer.send({
        from: { name: "Lachitha Vanikam", email: options.credentials.username },
        to: [{ name: safeHeaderValue(quote.name) || "Buyer", email: quote.email }],
        subject: buyerConfirmation.subject,
        text: buyerConfirmation.text,
        html: buyerConfirmation.html,
      });
    }

    return { success: true };
  } finally {
    await mailer.close();
  }
}

export async function handleSendQuoteEmail(
  request: Request,
  env: QuoteEmailEnvironment,
  dependencies: QuoteEmailDependencies = {},
): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }

  const requestUrl = new URL(request.url);
  const origin = request.headers.get("Origin");
  let originUrl: URL;
  try {
    if (!origin) return jsonResponse(403, { error: "Request origin is not allowed." });
    originUrl = new URL(origin);
  } catch {
    return jsonResponse(403, { error: "Request origin is not allowed." });
  }
  if (originUrl.origin !== requestUrl.origin) {
    return jsonResponse(403, { error: "Request origin is not allowed." });
  }

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return jsonResponse(415, { error: "Content-Type must be application/json." });
  }

  if (env.QUOTE_EMAIL_RATE_LIMITER) {
    try {
      const ip = request.headers.get("cf-connecting-ip") || "unknown";
      const { success } = await env.QUOTE_EMAIL_RATE_LIMITER.limit({ key: ip });
      if (!success)
        return jsonResponse(429, {
          error: "Too many quote email requests. Please try again later.",
        });
    } catch (error) {
      console.error(
        "[quote-email] Rate limiter failed",
        error instanceof Error ? error.name : "Unknown error",
      );
      return jsonResponse(500, { error: "Email service is temporarily unavailable." });
    }
  } else {
    console.warn(
      "[quote-email] Missing Worker binding QUOTE_EMAIL_RATE_LIMITER; continuing without rate limiting",
    );
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  const maxRequestBytes = 24 * 1024;
  if (contentLength > maxRequestBytes) return jsonResponse(413, { error: "Request is too large." });

  let requestBody: string;
  try {
    requestBody = await request.text();
  } catch {
    return jsonResponse(400, { error: "Invalid request body." });
  }
  if (new TextEncoder().encode(requestBody).byteLength > maxRequestBytes) {
    return jsonResponse(413, { error: "Request is too large." });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(requestBody);
  } catch {
    return jsonResponse(400, { error: "Invalid JSON request." });
  }
  const parsedRequest = requestSchema.safeParse(payload);
  if (!parsedRequest.success)
    return jsonResponse(400, { error: "Valid quote details and a reference ID are required." });
  if (parsedRequest.data.enquiry.type !== "rfq" && parsedRequest.data.enquiry.type !== "sample") {
    return jsonResponse(400, { error: "Only quote and sample requests can be emailed." });
  }

  const zohoAppPassword = getZohoAppPassword(env);
  if (!zohoAppPassword) {
    console.error("[quote-email] Missing Worker secret ZOHO_APP_PASSWORD");
    return jsonResponse(500, { error: "Email service is not configured." });
  }

  try {
    await (dependencies.sendEmails ?? sendQuoteEmails)(
      env,
      toQuotePayload(parsedRequest.data.reference, parsedRequest.data.enquiry),
    );
  } catch (error) {
    const details = safeErrorMessage(error, zohoAppPassword);
    console.error("[quote-email] Zoho SMTP delivery failed", details);
    return jsonResponse(502, { error: "Quote emails could not be sent.", details });
  }

  return jsonResponse(200, { sent: true });
}
