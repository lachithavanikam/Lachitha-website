import { createFileRoute } from "@tanstack/react-router";
import { EnquiryThread } from "@/components/portal/EnquiryThread";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/portal/enquiries/$id")({
  head: () => ({ meta: [...pageMeta("Buyer Enquiry", "View your Lachitha Global enquiry, quotations, messages and documents."), { name: "robots", content: "noindex" }] }),
  component: PortalEnquiry,
});

function PortalEnquiry() {
  const { id } = Route.useParams();
  return <EnquiryThread enquiryId={id} admin={false} />;
}
