import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { enquirySchema } from "./enquiry-schema";

type CloudflareRequest = Request & {
  runtime?: {
    cloudflare?: {
      env?: {
        SUPABASE_SERVICE_ROLE_KEY?: string;
      };
    };
  };
};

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

    if (!serviceRoleKey) {
      console.error("[submitEnquiry] Missing Cloudflare runtime secret SUPABASE_SERVICE_ROLE_KEY");
      throw new Error("Your enquiry could not be saved. Please try again later.");
    }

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

    return { reference: row.reference };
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
