import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { DIVISIONS, UNITS, type Product } from "@/lib/catalog";
import { submitEnquiry } from "@/lib/enquiries.functions";
import {
  createEnquiryReference,
  emptyEnquiry,
  enquirySchema,
  type EnquiryInput,
} from "@/lib/enquiry-schema";
import { btnGold, btnOutline } from "./ui";

export const selectClass =
  "h-9 w-full rounded-md border border-input bg-card px-3 text-sm shadow-xs outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50";

function Field({
  id,
  label,
  error,
  optional,
  children,
  wide,
}: {
  id: string;
  label: string;
  error: string | undefined;
  optional?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <Label htmlFor={id} className="mb-2 block text-sm font-semibold text-deep">
        {label}
        {optional ? (
          <span className="ml-1 font-normal text-muted-foreground">(optional)</span>
        ) : null}
      </Label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const SUBMIT_LABEL: Record<EnquiryInput["type"], string> = {
  rfq: "Submit quote request",
  sample: "Submit sample request",
  general: "Send message",
  partnership: "Send partnership enquiry",
};

export function EnquiryForm({
  type,
  products = [],
  initial,
}: {
  type: EnquiryInput["type"];
  products?: Product[];
  initial?: Partial<EnquiryInput>;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const submit = useServerFn(submitEnquiry);
  const [form, setForm] = useState<EnquiryInput>(() => ({ ...emptyEnquiry(type), ...initial }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState<boolean | null>(null);
  const [saved, setSaved] = useState<boolean | null>(null);
  const userId = user?.id;

  const profile = useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", userId!).maybeSingle();
      return data;
    },
  });

  useEffect(() => {
    const p = profile.data;
    if (!p) return;
    setForm((f) => ({
      ...f,
      full_name: f.full_name || p.full_name,
      company_name: f.company_name || p.company_name,
      email: f.email || p.email,
      country: f.country || p.country,
      whatsapp: f.whatsapp || p.whatsapp,
    }));
  }, [profile.data]);

  const mutation = useMutation({
    mutationFn: async (input: EnquiryInput) => {
      if (honeypot) return { reference: "", saved: false, emailSent: null };

      let savedReference = createEnquiryReference();
      let wasSaved = false;
      if (userId) {
        try {
          const { data, error } = await supabase
            .from("enquiries")
            .insert({ ...input, user_id: userId })
            .select("reference")
            .single();
          if (error || !data) {
            console.error("[EnquiryForm] Database insert failed", error?.message);
          } else {
            savedReference = data.reference;
            wasSaved = true;
          }
        } catch (error) {
          console.error(
            "[EnquiryForm] Database insert failed",
            error instanceof Error ? error.message : "Unknown error",
          );
        }
      } else {
        try {
          const result = await submit({ data: { enquiry: input, website: honeypot } });
          savedReference = result.reference || savedReference;
          wasSaved = result.saved;
        } catch (error) {
          console.error(
            "[EnquiryForm] Database insert failed",
            error instanceof Error ? error.message : "Unknown error",
          );
        }
      }

      if (input.type !== "rfq" && input.type !== "sample") {
        return { reference: savedReference, saved: wasSaved, emailSent: null };
      }

      try {
        const response = await fetch("/api/send-quote-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: savedReference, enquiry: input }),
        });
        if (!response.ok) {
          console.error("[quote-email] Delivery request failed", { status: response.status });
          return { reference: savedReference, saved: wasSaved, emailSent: false };
        }
        return { reference: savedReference, saved: wasSaved, emailSent: true };
      } catch (error) {
        console.error("[quote-email] Delivery request failed", error);
        return { reference: savedReference, saved: wasSaved, emailSent: false };
      }
    },
    onSuccess: (result) => {
      setReference(result.reference);
      setEmailSent(result.emailSent);
      setSaved(result.saved);
      void queryClient.invalidateQueries({ queryKey: ["enquiries"] });
    },
  });

  const set =
    (key: keyof EnquiryInput) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }) as EnquiryInput);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = enquirySchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data);
  };

  if (reference !== null) {
    return (
      <div
        className="rounded-sm border border-gold/50 bg-card p-8 text-center sm:p-12"
        role="status"
      >
        <CheckCircle2 className="mx-auto size-12 text-primary" aria-hidden="true" />
        <h2 className="mt-5 text-3xl text-deep">Enquiry received</h2>
        {reference ? (
          <>
            <p className="mt-4 text-sm text-muted-foreground">Your enquiry reference</p>
            <p
              className="mt-1 font-display text-4xl font-semibold tracking-wide text-primary"
              data-testid="enquiry-reference"
            >
              {reference}
            </p>
          </>
        ) : null}
        <p
          className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted-foreground"
          role={emailSent === false || saved === false ? "alert" : undefined}
        >
          {!reference
            ? "Thank you. We have received your enquiry."
            : emailSent === false && saved === false
              ? "We assigned your reference, but could not save your request or send the sales notification and email confirmation. Please contact sales and include your reference."
              : emailSent === false
                ? "Your enquiry was saved, but the sales notification and email confirmation could not be sent. Please contact sales and include your reference."
                : emailSent === true && saved === false
                  ? "Your request was emailed to sales and a confirmation was sent to you, but we could not save it to the buyer portal. Please keep this reference for follow-up."
                  : saved === false
                    ? "We assigned your reference, but could not save your enquiry to the buyer portal. Please keep this reference for follow-up."
                    : "Your enquiry has been saved and passed to our sales team. Please keep this reference for any follow-up."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {user ? (
            <Link to="/portal" className={btnGold}>
              Track in buyer portal
            </Link>
          ) : (
            <Link to="/auth" className={btnGold}>
              Create a buyer account to track it
            </Link>
          )}
          <button
            type="button"
            className={btnOutline}
            onClick={() => {
              setReference(null);
              setEmailSent(null);
              setSaved(null);
              setForm((f) => ({
                ...f,
                product_name: "",
                quantity: "",
                grade: "",
                packaging: "",
                target_price: "",
                requirements: "",
              }));
            }}
          >
            Submit another enquiry
          </button>
        </div>
      </div>
    );
  }

  const isProduct = type === "rfq" || type === "sample";
  const division = DIVISIONS.find((d) => d.name === form.product_category);
  const productOptions = division ? products.filter((p) => p.category === division.slug) : products;
  const err = (k: keyof EnquiryInput) => errors[k];

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-sm border border-border bg-card p-6 sm:p-10"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="full_name" label="Full name" error={err("full_name")}>
          <Input
            id="full_name"
            value={form.full_name}
            onChange={set("full_name")}
            autoComplete="name"
          />
        </Field>
        <Field id="company_name" label="Company name" error={err("company_name")}>
          <Input
            id="company_name"
            value={form.company_name}
            onChange={set("company_name")}
            autoComplete="organization"
          />
        </Field>
        <Field id="email" label="Business email" error={err("email")}>
          <Input
            id="email"
            type="email"
            value={form.email}
            onChange={set("email")}
            autoComplete="email"
          />
        </Field>
        <Field id="country" label="Country" error={err("country")}>
          <Input
            id="country"
            value={form.country}
            onChange={set("country")}
            autoComplete="country-name"
          />
        </Field>
        <Field id="whatsapp" label="WhatsApp number" error={err("whatsapp")} optional={!isProduct}>
          <Input
            id="whatsapp"
            type="tel"
            value={form.whatsapp}
            onChange={set("whatsapp")}
            placeholder="Include country code"
          />
        </Field>
        {isProduct ? (
          <>
            <Field id="product_category" label="Product category" error={err("product_category")}>
              <select
                id="product_category"
                className={selectClass}
                value={form.product_category}
                onChange={set("product_category")}
              >
                <option value="">Select a category</option>
                {DIVISIONS.map((d) => (
                  <option key={d.slug} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="product_name" label="Product name" error={err("product_name")}>
              <Input
                id="product_name"
                list="product-options"
                value={form.product_name}
                onChange={set("product_name")}
              />
              <datalist id="product-options">
                {productOptions.map((p) => (
                  <option key={p.id} value={p.name} />
                ))}
              </datalist>
            </Field>
            <Field
              id="quantity"
              label="Required quantity"
              error={err("quantity")}
              optional={type === "sample"}
            >
              <Input
                id="quantity"
                inputMode="decimal"
                value={form.quantity}
                onChange={set("quantity")}
              />
            </Field>
            <Field
              id="unit"
              label="Unit of measurement"
              error={err("unit")}
              optional={type === "sample"}
            >
              <select id="unit" className={selectClass} value={form.unit} onChange={set("unit")}>
                <option value="">Select a unit</option>
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="grade" label="Product grade" error={err("grade")} optional>
              <Input id="grade" value={form.grade} onChange={set("grade")} />
            </Field>
            <Field id="packaging" label="Packaging preference" error={err("packaging")} optional>
              <Input id="packaging" value={form.packaging} onChange={set("packaging")} />
            </Field>
            <Field
              id="destination_country"
              label="Destination country"
              error={err("destination_country")}
            >
              <Input
                id="destination_country"
                value={form.destination_country}
                onChange={set("destination_country")}
              />
            </Field>
            {type === "rfq" ? (
              <Field id="target_price" label="Target price" error={err("target_price")} optional>
                <Input
                  id="target_price"
                  value={form.target_price}
                  onChange={set("target_price")}
                  placeholder="e.g. USD per MT"
                />
              </Field>
            ) : null}
          </>
        ) : null}
        <Field
          id="requirements"
          label={isProduct ? "Additional requirements" : "Your message"}
          error={err("requirements")}
          optional={isProduct}
          wide
        >
          <Textarea
            id="requirements"
            rows={5}
            value={form.requirements}
            onChange={set("requirements")}
          />
        </Field>
      </div>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
      />
      {mutation.isError ? (
        <p className="mt-5 text-sm font-medium text-destructive" role="alert">
          {mutation.error.message}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={mutation.isPending}
        className={`${btnGold} mt-8 w-full sm:w-auto`}
      >
        {mutation.isPending ? "Submitting…" : SUBMIT_LABEL[type]}
      </button>
    </form>
  );
}
