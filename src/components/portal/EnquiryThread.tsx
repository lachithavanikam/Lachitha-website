import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { selectClass } from "@/components/site/EnquiryForm";
import { btnGold, btnOutline, btnPrimary, Container, StatusBadge } from "@/components/site/ui";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { ENQUIRY_STATUSES, STATUS_LABEL, TYPE_LABEL } from "@/lib/catalog";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DocumentsPanel } from "./DocumentsPanel";

const STEPS = ["new", "in_review", "quoted", "accepted"] as const;

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-sm border border-border bg-card p-6 sm:p-8">
      <h2 className="text-2xl text-deep">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

const emptyQuote = {
  product: "",
  quantity: "",
  unit_price: "",
  currency: "USD",
  price_unit: "MT",
  incoterm: "",
  payment_terms: "",
  valid_until: "",
  notes: "",
};

export function EnquiryThread({ enquiryId, admin }: { enquiryId: string; admin: boolean }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [quote, setQuote] = useState(emptyQuote);

  const enquiry = useQuery({
    queryKey: ["enquiries", enquiryId],
    queryFn: async () => {
      const { data, error } = await supabase.from("enquiries").select("*").eq("id", enquiryId).maybeSingle();
      if (error) throw new Error("The enquiry could not be loaded");
      return data;
    },
  });
  const quotations = useQuery({
    queryKey: ["quotations", enquiryId],
    queryFn: async () => {
      const { data } = await supabase
        .from("quotations")
        .select("*")
        .eq("enquiry_id", enquiryId)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  const messages = useQuery({
    queryKey: ["messages", enquiryId],
    queryFn: async () => {
      const { data } = await supabase.from("enquiry_messages").select("*").eq("enquiry_id", enquiryId).order("created_at");
      return data ?? [];
    },
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["enquiries"] });
    void queryClient.invalidateQueries({ queryKey: ["quotations"] });
    void queryClient.invalidateQueries({ queryKey: ["messages", enquiryId] });
  };
  const fail = (e: Error) => toast.error(e.message);

  const sendMessage = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please sign in again");
      const { error } = await supabase.from("enquiry_messages").insert({
        enquiry_id: enquiryId,
        sender_id: user.id,
        sender_role: admin ? "admin" : "buyer",
        body: message.trim(),
      });
      if (error) throw new Error("Your message could not be sent");
    },
    onSuccess: () => {
      setMessage("");
      refresh();
    },
    onError: fail,
  });

  const respond = useMutation({
    mutationFn: async (input: { id: string; status: "accepted" | "declined" }) => {
      const { error } = await supabase
        .from("quotations")
        .update({ status: input.status, responded_at: new Date().toISOString() })
        .eq("id", input.id);
      if (error) throw new Error("Your response could not be saved");
    },
    onSuccess: (_d, input) => {
      toast.success(input.status === "accepted" ? "Quotation accepted" : "Quotation declined");
      refresh();
    },
    onError: fail,
  });

  const setStatus = useMutation({
    mutationFn: async (status: string) => {
      const { error } = await supabase
        .from("enquiries")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", enquiryId);
      if (error) throw new Error("The status could not be updated");
    },
    onSuccess: () => {
      toast.success("Status updated");
      refresh();
    },
    onError: fail,
  });

  const sendQuote = useMutation({
    mutationFn: async () => {
      const price = Number(quote.unit_price);
      if (!Number.isFinite(price) || price < 0 || quote.unit_price.trim() === "") throw new Error("Enter a valid unit price");
      const { error } = await supabase.from("quotations").insert({
        enquiry_id: enquiryId,
        product: quote.product.trim(),
        quantity: quote.quantity.trim(),
        unit_price: price,
        currency: quote.currency.trim() || "USD",
        price_unit: quote.price_unit.trim(),
        incoterm: quote.incoterm.trim(),
        payment_terms: quote.payment_terms.trim(),
        valid_until: quote.valid_until || null,
        notes: quote.notes.trim(),
      });
      if (error) throw new Error("The quotation could not be sent");
    },
    onSuccess: () => {
      setQuote(emptyQuote);
      toast.success("Quotation sent to the buyer");
      refresh();
    },
    onError: fail,
  });

  const e = enquiry.data;
  if (enquiry.isLoading) return <Container className="py-24 text-center text-muted-foreground">Loading enquiry…</Container>;
  if (!e) {
    return (
      <Container className="py-24 text-center">
        <h1 className="text-3xl text-deep">Enquiry not found</h1>
        <Link to={admin ? "/admin" : "/portal"} className={`${btnOutline} mt-6`}>
          Back
        </Link>
      </Container>
    );
  }

  const stepIndex = STEPS.indexOf(e.status as (typeof STEPS)[number]);
  const details: [string, string][] = [
    ["Type", TYPE_LABEL[e.type] ?? e.type],
    ["Contact", e.full_name],
    ["Company", e.company_name],
    ["Email", e.email],
    ["Country", e.country],
    ["WhatsApp", e.whatsapp],
    ["Product category", e.product_category],
    ["Product", e.product_name],
    ["Quantity", [e.quantity, e.unit].filter(Boolean).join(" ")],
    ["Grade", e.grade],
    ["Packaging", e.packaging],
    ["Destination", e.destination_country],
    ["Target price", e.target_price],
    ["Requirements", e.requirements],
  ];
  const onMessage = (ev: FormEvent) => {
    ev.preventDefault();
    if (message.trim()) sendMessage.mutate();
  };
  const onQuote = (ev: FormEvent) => {
    ev.preventDefault();
    sendQuote.mutate();
  };
  const q = (key: keyof typeof emptyQuote) => ({
    id: `quote-${key}`,
    value: quote[key],
    onChange: (ev: { target: { value: string } }) => setQuote((s) => ({ ...s, [key]: ev.target.value })),
  });

  return (
    <div className="bg-background py-10 sm:py-14">
      <Container>
        <Link to={admin ? "/admin" : "/portal"} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-deep">
          <ArrowLeft className="size-4" aria-hidden="true" /> {admin ? "Admin dashboard" : "Buyer portal"}
        </Link>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">{TYPE_LABEL[e.type] ?? "Enquiry"}</p>
            <h1 className="mt-2 text-4xl text-deep sm:text-5xl">{e.reference}</h1>
            <p className="mt-2 text-sm text-muted-foreground">Submitted {formatDate(e.created_at)}</p>
          </div>
          <StatusBadge status={e.status} label={STATUS_LABEL[e.status] ?? e.status} />
        </div>

        <ol className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Enquiry progress">
          {STEPS.map((s, i) => {
            const done = stepIndex >= i;
            return (
              <li
                key={s}
                className={cn(
                  "flex items-center gap-3 rounded-sm border px-4 py-3 text-sm font-semibold",
                  done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground",
                )}
              >
                <span className={cn("inline-flex size-6 items-center justify-center rounded-full text-xs", done ? "bg-gold text-deep" : "bg-muted")}>
                  {done ? <Check className="size-3.5" aria-hidden="true" /> : i + 1}
                </span>
                {STATUS_LABEL[s]}
              </li>
            );
          })}
        </ol>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <div className="space-y-6">
            <Panel title="Enquiry details">
              <dl className="divide-y divide-border">
                {details
                  .filter(([, v]) => v)
                  .map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[9rem_minmax(0,1fr)] gap-3 py-2.5 text-sm">
                      <dt className="font-semibold text-deep">{label}</dt>
                      <dd className="break-words whitespace-pre-wrap text-muted-foreground">{value}</dd>
                    </div>
                  ))}
              </dl>
              {admin ? (
                <div className="mt-6 border-t border-border pt-5">
                  <Label htmlFor="enquiry-status" className="mb-2 block text-sm font-semibold">
                    Update status
                  </Label>
                  <select
                    id="enquiry-status"
                    className={selectClass}
                    value={e.status}
                    onChange={(ev) => setStatus.mutate(ev.target.value)}
                  >
                    {ENQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_LABEL[s]}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </Panel>
            <Panel title="Documents">
              <DocumentsPanel enquiryId={enquiryId} canManage={admin} />
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel title="Quotations">
              {(quotations.data ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {admin ? "No quotation has been sent for this enquiry." : "Your quotation will appear here once our sales team has prepared it."}
                </p>
              ) : (
                <ul className="space-y-4">
                  {(quotations.data ?? []).map((qt) => (
                    <li key={qt.id} className="rounded-sm border border-border p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-3xl text-deep">{formatPrice(qt.unit_price, qt.currency, qt.price_unit)}</p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {[qt.product, qt.quantity].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                        <StatusBadge status={qt.status} label={qt.status === "sent" ? (admin ? "Awaiting buyer" : "Awaiting your response") : (STATUS_LABEL[qt.status] ?? qt.status)} />
                      </div>
                      <dl className="mt-4 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                        {qt.incoterm ? (
                          <div>
                            <dt className="inline font-semibold text-deep">Incoterm: </dt>
                            <dd className="inline text-muted-foreground">{qt.incoterm}</dd>
                          </div>
                        ) : null}
                        {qt.payment_terms ? (
                          <div>
                            <dt className="inline font-semibold text-deep">Payment: </dt>
                            <dd className="inline text-muted-foreground">{qt.payment_terms}</dd>
                          </div>
                        ) : null}
                        {qt.valid_until ? (
                          <div>
                            <dt className="inline font-semibold text-deep">Valid until: </dt>
                            <dd className="inline text-muted-foreground">{formatDate(qt.valid_until)}</dd>
                          </div>
                        ) : null}
                        <div>
                          <dt className="inline font-semibold text-deep">Issued: </dt>
                          <dd className="inline text-muted-foreground">{formatDate(qt.created_at)}</dd>
                        </div>
                      </dl>
                      {qt.notes ? <p className="mt-3 text-sm whitespace-pre-wrap text-muted-foreground">{qt.notes}</p> : null}
                      {!admin && qt.status === "sent" ? (
                        <div className="mt-5 flex flex-wrap gap-3">
                          <button type="button" className={`${btnGold} py-2.5`} disabled={respond.isPending} onClick={() => respond.mutate({ id: qt.id, status: "accepted" })}>
                            Accept quotation
                          </button>
                          <button type="button" className={`${btnOutline} py-2.5`} disabled={respond.isPending} onClick={() => respond.mutate({ id: qt.id, status: "declined" })}>
                            Decline
                          </button>
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
              {admin ? (
                <form onSubmit={onQuote} className="mt-6 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
                  <p className="text-sm font-semibold text-deep sm:col-span-2">Send a quotation</p>
                  <div>
                    <Label htmlFor="quote-product" className="mb-2 block text-xs font-semibold">Product</Label>
                    <Input {...q("product")} placeholder={e.product_name} />
                  </div>
                  <div>
                    <Label htmlFor="quote-quantity" className="mb-2 block text-xs font-semibold">Quantity</Label>
                    <Input {...q("quantity")} placeholder={[e.quantity, e.unit].filter(Boolean).join(" ")} />
                  </div>
                  <div>
                    <Label htmlFor="quote-unit_price" className="mb-2 block text-xs font-semibold">Unit price</Label>
                    <Input {...q("unit_price")} inputMode="decimal" required />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="quote-currency" className="mb-2 block text-xs font-semibold">Currency</Label>
                      <Input {...q("currency")} />
                    </div>
                    <div>
                      <Label htmlFor="quote-price_unit" className="mb-2 block text-xs font-semibold">Per</Label>
                      <Input {...q("price_unit")} />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="quote-incoterm" className="mb-2 block text-xs font-semibold">Incoterm</Label>
                    <Input {...q("incoterm")} placeholder="e.g. FOB, CIF" />
                  </div>
                  <div>
                    <Label htmlFor="quote-payment_terms" className="mb-2 block text-xs font-semibold">Payment terms</Label>
                    <Input {...q("payment_terms")} />
                  </div>
                  <div>
                    <Label htmlFor="quote-valid_until" className="mb-2 block text-xs font-semibold">Valid until</Label>
                    <Input {...q("valid_until")} type="date" />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="quote-notes" className="mb-2 block text-xs font-semibold">Notes</Label>
                    <Textarea {...q("notes")} rows={3} />
                  </div>
                  <button type="submit" disabled={sendQuote.isPending} className={`${btnPrimary} sm:col-span-2 sm:justify-self-start`}>
                    {sendQuote.isPending ? "Sending…" : "Send quotation"}
                  </button>
                </form>
              ) : null}
            </Panel>

            <Panel title="Messages">
              {(messages.data ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No messages yet. Use this space for questions about this enquiry.</p>
              ) : (
                <ul className="space-y-3">
                  {(messages.data ?? []).map((m) => {
                    const mine = (m.sender_role === "admin") === admin;
                    return (
                      <li key={m.id} className={cn("max-w-[85%] rounded-sm p-4 text-sm", mine ? "ml-auto bg-primary text-primary-foreground" : "bg-muted text-foreground")}>
                        <p className="text-xs font-semibold opacity-75">
                          {m.sender_role === "admin" ? "Lachitha Global" : "Buyer"} · {formatDateTime(m.created_at)}
                        </p>
                        <p className="mt-1.5 break-words whitespace-pre-wrap">{m.body}</p>
                      </li>
                    );
                  })}
                </ul>
              )}
              <form onSubmit={onMessage} className="mt-5 border-t border-border pt-5">
                <Label htmlFor="thread-message" className="mb-2 block text-sm font-semibold">
                  New message
                </Label>
                <Textarea id="thread-message" rows={3} maxLength={4000} value={message} onChange={(ev) => setMessage(ev.target.value)} />
                <button type="submit" disabled={!message.trim() || sendMessage.isPending} className={`${btnPrimary} mt-3`}>
                  Send message
                </button>
              </form>
            </Panel>
          </div>
        </div>
      </Container>
    </div>
  );
}
