import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createEnquiryReference, enquirySchema } from "./enquiry-schema";
import type { Env } from "./quote-email-handler";

type CloudflareRequest = Request & {
  runtime?: {
    cloudflare?: {
      env?: Pick<Env, "SUPABASE_URL" | "SUPABASE_PUBLISHABLE_KEY" | "SUPABASE_SERVICE_ROLE_KEY">;
    };
  };
};

/** Validates the public enquiry, attempts storage, and returns a reference either way. */
export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ enquiry: enquirySchema, website: z.string().max(200).optional() }).parse(d),
  )
  .handler(async ({ data }) => {
    // Honeypot: real visitors never fill the hidden field.
    if (data.website) return { reference: "", saved: false };

    const request = getRequest() as CloudflareRequest;
    const runtimeEnv = request.runtime?.cloudflare?.env ?? {};
    let reference = createEnquiryReference();
    let saved = false;

    try {
      const { createServerSupabaseClient, resolvePublicSupabaseConfig } =
        await import("@/lib/public-client.server");
      const { url, key: publishableKey } = resolvePublicSupabaseConfig(runtimeEnv);
      const apiKey =
        runtimeEnv.SUPABASE_SERVICE_ROLE_KEY ||
        process.env["SUPABASE_SERVICE_ROLE_KEY"] ||
        publishableKey;

      if (!url || !apiKey) {
        console.error("[submitEnquiry] Supabase URL or API key is not configured");
      } else {
        const supabase = createServerSupabaseClient(url, apiKey);
        const { data: row, error } = await supabase
          .from("enquiries")
          .insert({ ...data.enquiry, status: "new" })
          .select("reference")
          .single();

        if (error || !row) {
          console.error("[submitEnquiry] Database insert failed", error?.message);
        } else {
          reference = row.reference;
          saved = true;
        }
      }
    } catch (error) {
      console.error(
        "[submitEnquiry] Database insert failed",
        error instanceof Error ? error.message : "Unknown error",
      );
    }

    return { reference, saved };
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
