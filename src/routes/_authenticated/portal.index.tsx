import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DocumentsPanel } from "@/components/portal/DocumentsPanel";
import { EnquiryTable } from "@/components/portal/EnquiryTable";
import { btnGold, btnOutline, btnPrimary, Container, StatusBadge } from "@/components/site/ui";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { STATUS_LABEL } from "@/lib/catalog";
import { formatDate, formatPrice } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/portal/")({
  head: () => ({ meta: [...pageMeta("Buyer Portal", "Track your Lachitha Global enquiries, quotations, documents and company profile."), { name: "robots", content: "noindex" }] }),
  component: Portal,
});

const PROFILE_FIELDS = [
  ["full_name", "Full name"],
  ["company_name", "Company name"],
  ["business_type", "Business type"],
  ["country", "Country"],
  ["whatsapp", "WhatsApp number"],
  ["website", "Company website"],
  ["address", "Business address"],
] as const;
type ProfileKey = (typeof PROFILE_FIELDS)[number][0];
const emptyProfile: Record<ProfileKey, string> = {
  full_name: "",
  company_name: "",
  business_type: "",
  country: "",
  whatsapp: "",
  website: "",
  address: "",
};

function Portal() {
  const { userId, email } = Route.useRouteContext();
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [profile, setProfile] = useState(emptyProfile);

  const enquiries = useQuery({
    queryKey: ["enquiries", "mine"],
    queryFn: async () => {
      const { data, error } = await supabase.from("enquiries").select("*").order("created_at", { ascending: false });
      if (error) throw new Error("Enquiries could not be loaded");
      return data;
    },
  });
  const quotations = useQuery({
    queryKey: ["quotations", "mine"],
    queryFn: async () => {
      const { data } = await supabase
        .from("quotations")
        .select("*, enquiries(reference)")
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  const profileQuery = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
      return data;
    },
  });

  useEffect(() => {
    const p = profileQuery.data;
    if (!p) return;
    setProfile({
      full_name: p.full_name,
      company_name: p.company_name,
      business_type: p.business_type,
      country: p.country,
      whatsapp: p.whatsapp,
      website: p.website,
      address: p.address,
    });
  }, [profileQuery.data]);

  const saveProfile = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("profiles")
        .upsert({ id: userId, email, ...profile, updated_at: new Date().toISOString() });
      if (error) throw new Error("Your profile could not be saved");
    },
    onSuccess: () => {
      toast.success("Business profile saved");
      void queryClient.invalidateQueries({ queryKey: ["profile", userId] });
    },
    onError: (e) => toast.error(e.message),
  });
  const onSave = (e: FormEvent) => {
    e.preventDefault();
    saveProfile.mutate();
  };

  const rows = enquiries.data ?? [];
  const open = rows.filter((r) => r.status === "new" || r.status === "in_review" || r.status === "quoted").length;
  const awaiting = (quotations.data ?? []).filter((q) => q.status === "sent").length;

  return (
    <div className="py-10 sm:py-14">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Buyer portal</p>
            <h1 className="mt-2 text-4xl text-deep sm:text-5xl">{profile.company_name || "Welcome"}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{email}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/request-a-quote" className={btnGold}>
              New quote request
            </Link>
            <Link to="/request-a-quote" search={{ type: "sample" }} className={btnOutline}>
              Request a sample
            </Link>
          </div>
        </div>

        {isAdmin ? (
          <p className="mt-6 rounded-sm border border-gold/50 bg-card p-4 text-sm">
            You are signed in as an administrator.{" "}
            <Link to="/admin" className="font-semibold text-primary underline underline-offset-4">
              Open the admin dashboard
            </Link>
          </p>
        ) : null}

        <dl className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ["Total enquiries", rows.length],
            ["Open enquiries", open],
            ["Quotations awaiting you", awaiting],
          ].map(([label, value]) => (
            <div key={label} className="rounded-sm border border-border bg-card p-6">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-display text-4xl font-semibold text-deep">{value}</dd>
            </div>
          ))}
        </dl>

        <Tabs defaultValue="enquiries" className="mt-10">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="enquiries">Enquiries</TabsTrigger>
            <TabsTrigger value="quotations">Quotation history</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="profile">Business profile</TabsTrigger>
          </TabsList>

          <TabsContent value="enquiries" className="mt-6">
            {enquiries.isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : <EnquiryTable rows={rows} admin={false} />}
          </TabsContent>

          <TabsContent value="quotations" className="mt-6">
            {(quotations.data ?? []).length === 0 ? (
              <p className="rounded-sm border border-border bg-card p-8 text-center text-sm text-muted-foreground">
                Quotations from our sales team will be listed here.
              </p>
            ) : (
              <ul className="divide-y divide-border overflow-hidden rounded-sm border border-border bg-card">
                {(quotations.data ?? []).map((q) => (
                  <li key={q.id}>
                    <Link
                      to="/portal/enquiries/$id"
                      params={{ id: q.enquiry_id }}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-5 hover:bg-muted/60"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-xl font-semibold text-deep">{formatPrice(q.unit_price, q.currency, q.price_unit)}</p>
                        <p className="mt-1 truncate text-sm text-muted-foreground">
                          {[q.enquiries?.reference, q.product, q.quantity, formatDate(q.created_at)].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <StatusBadge status={q.status} label={STATUS_LABEL[q.status] ?? q.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>

          <TabsContent value="documents" className="mt-6">
            <div className="rounded-sm border border-border bg-card p-6 sm:p-8">
              <DocumentsPanel all canManage={false} />
            </div>
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <form onSubmit={onSave} className="grid gap-5 rounded-sm border border-border bg-card p-6 sm:grid-cols-2 sm:p-8">
              {PROFILE_FIELDS.map(([key, label]) => (
                <div key={key} className={key === "address" ? "sm:col-span-2" : undefined}>
                  <Label htmlFor={`profile-${key}`} className="mb-2 block text-sm font-semibold">
                    {label}
                  </Label>
                  <Input
                    id={`profile-${key}`}
                    value={profile[key]}
                    maxLength={200}
                    onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}
                  />
                </div>
              ))}
              <button type="submit" disabled={saveProfile.isPending} className={`${btnPrimary} sm:justify-self-start`}>
                {saveProfile.isPending ? "Saving…" : "Save profile"}
              </button>
            </form>
          </TabsContent>
        </Tabs>
      </Container>
    </div>
  );
}
