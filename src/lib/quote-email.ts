import type { EnquiryInput } from "./enquiry-schema";

export type QuoteEmailDetails = Omit<EnquiryInput, "type"> & {
  type: string;
  reference: string;
};

const fields: Array<[string, keyof QuoteEmailDetails]> = [
  ["Enquiry reference", "reference"],
  ["Request type", "type"],
  ["Full name", "full_name"],
  ["Company name", "company_name"],
  ["Business email", "email"],
  ["Country", "country"],
  ["WhatsApp number", "whatsapp"],
  ["Product category", "product_category"],
  ["Product name", "product_name"],
  ["Required quantity", "quantity"],
  ["Unit of measurement", "unit"],
  ["Product grade", "grade"],
  ["Packaging preference", "packaging"],
  ["Destination country", "destination_country"],
  ["Target price", "target_price"],
  ["Additional requirements", "requirements"],
];

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

export function createQuoteEmailHtml(enquiry: QuoteEmailDetails): string {
  const rows = fields
    .map(([label, key]) => {
      const value = enquiry[key] || "Not provided";
      return `<tr><th scope="row" style="padding:10px 12px;border:1px solid #e8ddc8;text-align:left;background:#f8f6f0">${escapeHtml(label)}</th><td style="padding:10px 12px;border:1px solid #e8ddc8;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`;
    })
    .join("");

  const requestLabel = enquiry.type === "sample" ? "sample request" : "quote request";
  return `<div style="font-family:Arial,sans-serif;color:#222722"><h1 style="color:#123b2a">New ${requestLabel}</h1><table style="width:100%;border-collapse:collapse"><tbody>${rows}</tbody></table></div>`;
}

export function createQuoteEmailText(enquiry: QuoteEmailDetails): string {
  const requestLabel = enquiry.type === "sample" ? "sample request" : "quote request";
  return [
    `New ${requestLabel}`,
    ...fields.map(([label, key]) => `${label}: ${enquiry[key] || "Not provided"}`),
  ].join("\n");
}

export function createQuoteConfirmationHtml(
  reference: string,
  fullName: string,
  type: "rfq" | "sample" = "rfq",
): string {
  const requestLabel = type === "sample" ? "sample request" : "quote request";
  return `<div style="font-family:Arial,sans-serif;color:#222722"><h1 style="color:#123b2a">We received your ${requestLabel}</h1><p>Hello ${escapeHtml(fullName)},</p><p>Thank you for contacting Lachitha Global. Our sales team has received your request and will review it.</p><p>Your reference ID is <strong>${escapeHtml(reference)}</strong>.</p><p>Please include this reference in any follow-up.</p></div>`;
}
