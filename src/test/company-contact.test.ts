import { describe, expect, it } from "vitest";
import { COMPANY_CONTACT_EMAIL, COMPANY_CONTACT_PHONE, COMPANY_CONTACT_PHONE_LINK } from "@/lib/company-contact";

describe("company contact", () => {
  it("uses the sales email specified by the owner", () => {
    expect(COMPANY_CONTACT_EMAIL).toBe("sales@lachithavanikam.com");
  });

  it("uses the telephone number specified by the owner", () => {
    expect(COMPANY_CONTACT_PHONE).toBe("04328-220005");
  });

  it("formats the telephone number for direct calling", () => {
    expect(COMPANY_CONTACT_PHONE_LINK).toBe("+914328220005");
  });
});
