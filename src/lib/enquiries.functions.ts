import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { enquirySchema } from "./enquiry-schema";
import { createQuoteEmailHtml, type QuoteEmailDetails } from "./quote-email";

type CloudflareRequest = Request & {
  runtime?: {
    cloudflare?: {
      env?: {
        RESEND_API_KEY?: string;
        SUPABASE_SERVICE_ROLE_KEY?: string;
      };
    };
  };
  waitUntil?: (promise: Promise<unknown>) => void;
};

async function sendQuoteNotification(
  enquiry: QuoteEmailDetails,
  apiKey: string,
): Promise<void> {
  const response = await fetch("https://resend.com", {

    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Lachitha Global <admin@lachithavanikam.com>",
      to: ["admin@lachithavanikam.com"],
      reply_to: enquiry.email,
      subject: `New Quote Request: ${enquiry.product_name.replace(/[\r\n]+/g, " ")} - ${enquiry.company_name.replace(/[\r\n]+/g, " ")}`,
      html: createQuoteEmailHtml(enquiry),
    }),
  });

  if (!response.ok) {
    console.error("[quote-email] Resend request failed", {
      status: response.status,
      response: await response.text(),
    });
  }
}

function scheduleQuoteNotification(enquiry: QuoteEmailDetails): void {
  const request = getRequest() as CloudflareRequest;
  const apiKey = request.runtime?.cloudflare?.env?.RESEND_API_KEY ?? process.env["RESEND_API_KEY"];

  if (!apiKey) {
    console.error("[quote-email] Missing Cloudflare runtime secret RESEND_API_KEY");
    return;
  }

  const task = sendQuoteNotification(enquiry, apiKey).catch((error: unknown) => {
    console.error("[quote-email] Failed to send Resend notification", error);
  });

  if (request.waitUntil) {
    request.waitUntil(task);
  } else {
    void task;
  }
}

/** Public enquiry form: validates, stores the enquiry, and returns its reference. */
export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ enquiry: enquirySchema, website: z.string().max(200).optional() }).parse(d),
  )
  .handler(async ({ data }) => {
    // Honeypot: real visitors never fill the hidden field.
    if (data.website) return { reference: "" };

    const request = getRequest() as CloudflareRequest;
    const serviceRoleKey =
      request.runtime?.cloudflare?.env?.SUPABASE_SERVICE_ROLE_KEY ??
      process.env["SUPABASE_SERVICE_ROLE_KEY"];

    let reference = `LGC-${Date.now().toString().slice(-6)}`;

    if (serviceRoleKey) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: row, error } = await supabaseAdmin
        .from("enquiries")
        .insert({ ...data.enquiry, status: "new" })
        .select("reference")
        .single();

      if (error || !row) {
        console.error("[submitEnquiry]", error?.message);
        throw new Error("Your enquiry could not be saved. Please try again.");
      }
      reference = row.reference;
    }

    if (data.enquiry.type === "rfq" || data.enquiry.type === "sample") {
      scheduleQuoteNotification({ ...data.enquiry, reference });
    }

    return { reference };
  });

/** Notify the sales team about a quote already saved by an authenticated buyer. */
export const notifySavedQuote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ reference: z.string().min(1).max(40) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: enquiry, error } = await context.supabase
      .from("enquiries")
      .select(
        "reference, type, full_name, company_name, email, country, whatsapp, product_category, product_name, quantity, unit, grade, packaging, destination_country, target_price, requirements",
      )
      .eq("reference", data.reference)
      .maybeSingle();

    if (error || !enquiry) {
      console.error("[quote-email] Saved quote could not be loaded", error?.message);
      return;
    }

    if (enquiry.type === "rfq" || enquiry.type === "sample") {
      scheduleQuoteNotification(enquiry);
    }
  });

/** Short-lived download link for a document the signed-in caller is allowed to see. */
export const getDocumentUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: doc } = await context.supabase
      .from("documents")
      .select("file_path")
      .eq("id", data.id)
      .maybeSingle();
    if (!doc) throw new Error("Document not found");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error } = await supabaseAdmin.storage
      .from("documents")
      .createSignedUrl(doc.file_path, 300);
    if (error || !signed) throw new Error("Document could not be opened");
    return { url: signed.signedUrl };
  });
