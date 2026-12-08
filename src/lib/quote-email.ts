import type { EnquiryInput } from "./enquiry-schema";

export type QuoteEmailDetails = Omit<EnquiryInput, "type"> & {
  type: string;
  reference: string;
};

function escapeHtml(value: string): string {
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

  const rows = fields
    .map(([label, key]) => {
      const value = enquiry[key] || "Not provided";
      return `<tr><th scope="row" style="padding:10px 12px;border:1px solid #e8ddc8;text-align:left;background:#f8f6f0">${escapeHtml(label)}</th><td style="padding:10px 12px;border:1px solid #e8ddc8;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`;
    })
    .join("");

  return `<div style="font-family:Arial,sans-serif;color:#222722"><h1 style="color:#123b2a">New quote request</h1><table style="width:100%;border-collapse:collapse"><tbody>${rows}</tbody></table></div>`;
}
