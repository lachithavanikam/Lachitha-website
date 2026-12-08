import { createFileRoute } from "@tanstack/react-router";
import { EnquiryThread } from "@/components/portal/EnquiryThread";

export const Route = createFileRoute("/_authenticated/portal/enquiries/$id")({
  head: () => ({ meta: [{ title: "Enquiry | Lachitha Global" }, { name: "robots", content: "noindex" }] }),
  component: PortalEnquiry,
});

function PortalEnquiry() {
  const { id } = Route.useParams();
  return <EnquiryThread enquiryId={id} admin={false} />;
}
