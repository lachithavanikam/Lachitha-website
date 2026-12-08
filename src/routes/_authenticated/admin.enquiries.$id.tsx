import { createFileRoute } from "@tanstack/react-router";
import { EnquiryThread } from "@/components/portal/EnquiryThread";
import { requireAdmin } from "@/lib/admin-guard";

export const Route = createFileRoute("/_authenticated/admin/enquiries/$id")({
  beforeLoad: ({ context }) => requireAdmin(context.userId),
  head: () => ({ meta: [{ title: "Enquiry | Admin | Lachitha Global" }, { name: "robots", content: "noindex" }] }),
  component: AdminEnquiry,
});

function AdminEnquiry() {
  const { id } = Route.useParams();
  return <EnquiryThread enquiryId={id} admin />;
}
