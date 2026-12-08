import { Link } from "@tanstack/react-router";
import { StatusBadge } from "@/components/site/ui";
import type { Tables } from "@/integrations/supabase/types";
import { STATUS_LABEL, TYPE_LABEL } from "@/lib/catalog";
import { formatDate } from "@/lib/format";

export function EnquiryTable({ rows, admin }: { rows: Tables<"enquiries">[]; admin: boolean }) {
  if (rows.length === 0) {
    return <p className="rounded-sm border border-border bg-card p-8 text-center text-sm text-muted-foreground">No enquiries to show yet.</p>;
  }
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-sm border border-border bg-card">
      {rows.map((e) => (
        <li key={e.id}>
          <Link
            to={admin ? "/admin/enquiries/$id" : "/portal/enquiries/$id"}
            params={{ id: e.id }}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-5 transition-colors hover:bg-muted/60"
          >
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-display text-xl font-semibold text-deep">{e.reference}</span>
                <span className="text-xs text-muted-foreground">{TYPE_LABEL[e.type] ?? e.type}</span>
              </p>
              <p className="mt-1 truncate text-sm text-foreground">
                {[e.product_name || (e.type === "partnership" ? "Partnership" : "General message"), [e.quantity, e.unit].filter(Boolean).join(" ")]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {admin ? `${e.company_name || e.full_name} · ${e.country} · ` : ""}
                {formatDate(e.created_at)}
              </p>
            </div>
            <StatusBadge status={e.status} label={STATUS_LABEL[e.status] ?? e.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
