import { createFileRoute } from "@tanstack/react-router";
import { EnquiryThread } from "@/components/portal/EnquiryThread";
import { requireAdmin } from "@/lib/admin-guard";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/admin/enquiries/$id")({
  beforeLoad: ({ context }) => requireAdmin(context.userId),
  head: () => ({ meta: [...pageMeta("Admin Enquiry", "Manage a Lachitha Global buyer enquiry, quotations, messages and documents."), { name: "robots", content: "noindex" }] }),
  component: AdminEnquiry,
});

function AdminEnquiry() {
  const { id } = Route.useParams();
  return <EnquiryThread enquiryId={id} admin />;
}
