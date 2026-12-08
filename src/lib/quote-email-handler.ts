import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { enquirySchema } from "./enquiry-schema";
import {
  createQuoteConfirmationHtml,
  createQuoteEmailHtml,
  createQuoteEmailText,
  type QuoteEmailDetails,
} from "./quote-email";

interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface QuoteEmailEnvironment {
  ZOHO_SMTP_HOST?: string;
  ZOHO_EMAIL?: string;
  ZOHO_APP_PASSWORD?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  QUOTE_EMAIL_RATE_LIMITER?: RateLimitBinding;
}

export interface QuoteEmailDependencies {
  loadQuote?: (reference: string, env: QuoteEmailEnvironment) => Promise<QuoteEmailDetails | null>;
  sendEmails?: (quote: QuoteEmailDetails, env: QuoteEmailEnvironment) => Promise<void>;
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
  auth: { user: string; pass: string };
}

const requestSchema = z.object({
  reference: z.string().trim().min(1).max(40),
});
const sender = "sales@lachithavanikam.com";

function jsonResponse(status: number, body: { error?: string; sent?: boolean }): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

async function loadSavedQuote(
  reference: string,
  env: QuoteEmailEnvironment,
): Promise<QuoteEmailDetails | null> {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Missing Supabase Worker bindings");
  }

  const supabase = createClient<Database>(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase
    .from("enquiries")
    .select(
      "reference, type, full_name, company_name, email, country, whatsapp, product_category, product_name, quantity, unit, grade, packaging, destination_country, target_price, requirements",
    )
    .eq("reference", reference)
    .maybeSingle();

  if (error) throw new Error("Saved quote could not be loaded");
  if (!data) return null;

  const parsed = enquirySchema.safeParse(data);
  if (!parsed.success) throw new Error("Saved quote has invalid details");
  if (parsed.data.type !== "rfq" && parsed.data.type !== "sample") return null;

  return { ...parsed.data, reference: data.reference };
}

export function createZohoTransportOptions(env: QuoteEmailEnvironment): ZohoTransportOptions {
  if (!env.ZOHO_EMAIL || !env.ZOHO_APP_PASSWORD) {
    throw new Error("Missing Zoho SMTP credentials");
  }

  return {
    host: env.ZOHO_SMTP_HOST || "smtp.zoho.in",
    port: 465,
    secure: true,
    auth: { user: env.ZOHO_EMAIL, pass: env.ZOHO_APP_PASSWORD },
  };
}

export function createQuoteEmailMessages(
  quote: QuoteEmailDetails,
): [QuoteEmailMessage, QuoteEmailMessage] {
  const requestLabel = quote.type === "sample" ? "sample request" : "quote request";
  const requestType = quote.type === "sample" ? "sample" : "rfq";
  return [
    {
      from: sender,
      to: sender,
      replyTo: quote.email,
      subject: `New ${requestLabel}: ${quote.reference}`,
      text: createQuoteEmailText(quote),
      html: createQuoteEmailHtml(quote),
    },
    {
      from: sender,
      to: quote.email,
      subject: `We received your ${requestLabel}: ${quote.reference}`,
      text: `Hello ${quote.full_name},\n\nThank you for contacting Lachitha Global. Our sales team has received your request and will review it.\n\nYour reference ID is ${quote.reference}.\nPlease include this reference in any follow-up.`,
      html: createQuoteConfirmationHtml(quote.reference, quote.full_name, requestType),
    },
  ];
}

async function sendQuoteEmails(
  quote: QuoteEmailDetails,
  env: QuoteEmailEnvironment,
): Promise<void> {
  const transport = nodemailer.createTransport(createZohoTransportOptions(env));
  const [salesAlert, buyerConfirmation] = createQuoteEmailMessages(quote);
  await transport.sendMail(salesAlert);
  await transport.sendMail(buyerConfirmation);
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

  if (!env.QUOTE_EMAIL_RATE_LIMITER) {
    console.error("[quote-email] Missing Worker binding QUOTE_EMAIL_RATE_LIMITER");
    return jsonResponse(503, { error: "Email service is not configured." });
  }
  try {
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    const { success } = await env.QUOTE_EMAIL_RATE_LIMITER.limit({ key: ip });
    if (!success)
      return jsonResponse(429, { error: "Too many quote email requests. Please try again later." });
  } catch (error) {
    console.error(
      "[quote-email] Rate limiter failed",
      error instanceof Error ? error.name : "Unknown error",
    );
    return jsonResponse(503, { error: "Email service is temporarily unavailable." });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 1024) return jsonResponse(413, { error: "Request is too large." });

  let requestBody: string;
  try {
    requestBody = await request.text();
  } catch {
    return jsonResponse(400, { error: "Invalid request body." });
  }
  if (new TextEncoder().encode(requestBody).byteLength > 1024) {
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
    return jsonResponse(400, { error: "A valid reference ID is required." });

  if (!env.ZOHO_EMAIL || !env.ZOHO_APP_PASSWORD) {
    console.error("[quote-email] Missing Worker secrets ZOHO_EMAIL or ZOHO_APP_PASSWORD");
    return jsonResponse(503, { error: "Email service is not configured." });
  }

  let quote: QuoteEmailDetails | null;
  try {
    quote = await (dependencies.loadQuote ?? loadSavedQuote)(parsedRequest.data.reference, env);
  } catch (error) {
    console.error(
      "[quote-email] Could not load saved quote",
      error instanceof Error ? error.message : "Unknown error",
    );
    return jsonResponse(503, { error: "Quote details could not be loaded." });
  }
  if (!quote) return jsonResponse(404, { error: "Quote request not found." });

  try {
    await (dependencies.sendEmails ?? sendQuoteEmails)(quote, env);
  } catch (error) {
    console.error(
      "[quote-email] Zoho SMTP delivery failed",
      error instanceof Error ? error.name : "Unknown error",
    );
    return jsonResponse(502, { error: "Quote emails could not be sent." });
  }

  return jsonResponse(200, { sent: true });
}
