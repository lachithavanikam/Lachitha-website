import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MarketsAdmin } from "@/components/admin/MarketsAdmin";
import { ProductsAdmin } from "@/components/admin/ProductsAdmin";
import { DocumentsPanel } from "@/components/portal/DocumentsPanel";
import { EnquiryTable } from "@/components/portal/EnquiryTable";
import { selectClass } from "@/components/site/EnquiryForm";
import { Container } from "@/components/site/ui";
import { supabase } from "@/integrations/supabase/client";
import { requireAdmin } from "@/lib/admin-guard";
import { ENQUIRY_STATUSES, STATUS_LABEL } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/admin/")({
  beforeLoad: ({ context }) => requireAdmin(context.userId),
  head: () => ({ meta: [...pageMeta("Admin Dashboard", "Manage Lachitha Global enquiries, products, markets and buyer documents."), { name: "robots", content: "noindex" }] }),
  component: Admin,
});

function Admin() {
  const [status, setStatus] = useState("all");
  const enquiries = useQuery({
    queryKey: ["enquiries", "admin"],
    queryFn: async () => {
      const { data, error } = await supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(500);
      if (error) throw new Error("Enquiries could not be loaded");
      return data;
    },
  });
  const rows = enquiries.data ?? [];
  const fresh = rows.filter((r) => r.status === "new").length;
  const shown = status === "all" ? rows : rows.filter((r) => r.status === status);

  return (
    <div className="py-10 sm:py-14">
      <Container>
        <p className="eyebrow">Administrator</p>
        <h1 className="mt-2 text-4xl text-deep sm:text-5xl">Admin dashboard</h1>
        <dl className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ["New enquiries", fresh],
            ["Awaiting buyer response", rows.filter((r) => r.status === "quoted").length],
            ["All enquiries", rows.length],
          ].map(([label, value]) => (
            <div key={label} className="rounded-sm border border-border bg-card p-6">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-display text-4xl font-semibold text-deep">{value}</dd>
            </div>
          ))}
        </dl>

        <Tabs defaultValue="enquiries" className="mt-10">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="enquiries">Enquiries{fresh ? ` (${fresh} new)` : ""}</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="markets">Global markets</TabsTrigger>
            <TabsTrigger value="documents">General documents</TabsTrigger>
          </TabsList>
          <TabsContent value="enquiries" className="mt-6">
            <div className="mb-4 max-w-xs">
              <label htmlFor="status-filter" className="mb-2 block text-xs font-semibold">
                Show
              </label>
              <select id="status-filter" className={selectClass} value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">All statuses</option>
                {ENQUIRY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>
            {enquiries.isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : <EnquiryTable rows={shown} admin />}
          </TabsContent>
          <TabsContent value="products" className="mt-6">
            <ProductsAdmin />
          </TabsContent>
          <TabsContent value="markets" className="mt-6">
            <MarketsAdmin />
          </TabsContent>
          <TabsContent value="documents" className="mt-6">
            <div className="rounded-sm border border-border bg-card p-6 sm:p-8">
              <p className="mb-5 text-sm text-muted-foreground">
                Documents added here are available to every registered buyer. Add documents for one buyer from that enquiry's page.
              </p>
              <DocumentsPanel canManage />
            </div>
          </TabsContent>
        </Tabs>
      </Container>
    </div>
  );
}
