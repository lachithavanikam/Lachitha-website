import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WhatsAppButton } from "@/components/WhatsAppButton";

describe("WhatsApp button", () => {
  it("opens a WhatsApp chat with the configured enquiry message", () => {
    render(<WhatsAppButton />);

    const link = screen.getByRole("link", { name: "Chat on WhatsApp" });
    expect(link).toHaveAttribute(
      "href",
      "https://wa.me/916381128694?text=Hello%20Lachitha%20Vanikam%2C%20I%20would%20like%20to%20enquire%20about%20bulk%20orders.",
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
