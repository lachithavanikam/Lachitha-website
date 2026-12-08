import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { selectClass } from "@/components/site/EnquiryForm";
import { btnOutline, btnPrimary } from "@/components/site/ui";
import { supabase } from "@/integrations/supabase/client";
import { DIVISIONS, toProduct, type Product } from "@/lib/catalog";

const list = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

interface Draft {
  id: string | null;
  category: string;
  name: string;
  slug: string;
  description: string;
  origin: string;
  varieties: string;
  grades: string;
  packaging: string;
  documentation: string;
  moq: string;
  bulk_options: string;
  specifications: string;
  image_url: string;
  sort_order: string;
  is_active: boolean;
}

const newDraft = (category: string): Draft => ({
  id: null,
  category,
  name: "",
  slug: "",
  description: "",
  origin: "",
  varieties: "",
  grades: "",
  packaging: "",
  documentation: "",
  moq: "",
  bulk_options: "",
  specifications: "",
  image_url: "",
  sort_order: "50",
  is_active: true,
});

const toDraft = (p: Product): Draft => ({
  id: p.id,
  category: p.category,
  name: p.name,
  slug: p.slug,
  description: p.description,
  origin: p.origin,
  varieties: p.varieties.join(", "),
  grades: p.grades.join(", "),
  packaging: p.packaging.join(", "),
  documentation: p.documentation.join(", "),
  moq: p.moq,
  bulk_options: p.bulk_options,
  specifications: p.specifications.map((s) => `${s.label}: ${s.value}`).join("\n"),
  image_url: p.image_url,
  sort_order: String(p.sort_order),
  is_active: p.is_active,
});

export function ProductsAdmin() {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);

  const products = useQuery({
    queryKey: ["products", "admin"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("sort_order");
      if (error) throw new Error("Products could not be loaded");
      return data.map(toProduct);
    },
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["products"] });
  const fail = (e: Error) => toast.error(e.message);

  const save = useMutation({
    mutationFn: async (d: Draft) => {
      const name = d.name.trim();
      if (!name) throw new Error("Enter a product name");
      const slug = slugify(d.slug || name);
      if (!slug) throw new Error("Enter a valid web address name");
      const row = {
        category: d.category,
        name,
        slug,
        description: d.description.trim(),
        origin: d.origin.trim(),
        varieties: list(d.varieties),
        grades: list(d.grades),
        packaging: list(d.packaging),
        documentation: list(d.documentation),
        moq: d.moq.trim(),
        bulk_options: d.bulk_options.trim(),
        specifications: d.specifications
          .split("\n")
          .map((line) => {
            const i = line.indexOf(":");
            return i === -1
              ? { label: line.trim(), value: "" }
              : { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() };
          })
          .filter((s) => s.label),
        image_url: d.image_url.trim(),
        sort_order: Number.parseInt(d.sort_order, 10) || 0,
        is_active: d.is_active,
        updated_at: new Date().toISOString(),
      };
      const { error } = d.id
        ? await supabase.from("products").update(row).eq("id", d.id)
        : await supabase.from("products").insert(row);
      if (error) throw new Error(error.code === "23505" ? "Another product already uses that web address name" : "The product could not be saved");
    },
    onSuccess: () => {
      setDraft(null);
      toast.success("Product saved");
      void refresh();
    },
    onError: fail,
  });

  const toggle = useMutation({
    mutationFn: async (input: { id: string; is_active: boolean }) => {
      const { error } = await supabase.from("products").update({ is_active: input.is_active }).eq("id", input.id);
      if (error) throw new Error("The product could not be updated");
    },
    onSuccess: () => void refresh(),
    onError: fail,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw new Error("The product could not be deleted");
    },
    onSuccess: () => {
      toast.success("Product deleted");
      void refresh();
    },
    onError: fail,
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (draft) save.mutate(draft);
  };
  const bind = (key: Exclude<keyof Draft, "id" | "is_active">) => ({
    id: `product-${key}`,
    value: draft?.[key] ?? "",
    onChange: (e: { target: { value: string } }) => setDraft((d) => (d ? { ...d, [key]: e.target.value } : d)),
  });
  const lbl = "mb-2 block text-xs font-semibold";

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">
        Only products switched on are shown on the website. Leave a detail empty if it is not verified: the website then says it is confirmed with the quotation.
      </p>
      {products.isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : null}
      {DIVISIONS.map((d) => {
        const items = (products.data ?? []).filter((p) => p.category === d.slug);
        return (
          <section key={d.slug} className="rounded-sm border border-border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
              <h3 className="text-2xl text-deep">{d.name}</h3>
              <button type="button" className={`${btnOutline} px-4 py-2`} onClick={() => setDraft(newDraft(d.slug))}>
                <Plus className="size-4" aria-hidden="true" /> Add product
              </button>
            </div>
            <ul className="divide-y divide-border">
              {items.map((p) => (
                <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-deep">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.is_active ? "Shown on website" : "Hidden"}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Switch
                      checked={p.is_active}
                      onCheckedChange={(v) => toggle.mutate({ id: p.id, is_active: v })}
                      aria-label={`Show ${p.name} on website`}
                    />
                    <button type="button" onClick={() => setDraft(toDraft(p))} className="inline-flex size-10 items-center justify-center rounded-sm text-primary hover:bg-muted" aria-label={`Edit ${p.name}`}>
                      <Pencil className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete ${p.name}? This cannot be undone.`)) remove.mutate(p.id);
                      }}
                      className="inline-flex size-10 items-center justify-center rounded-sm text-destructive hover:bg-muted"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
              {items.length === 0 ? <li className="px-5 py-4 text-sm text-muted-foreground">No products in this division.</li> : null}
            </ul>
          </section>
        );
      })}

      <Dialog open={draft !== null} onOpenChange={(o) => (o ? undefined : setDraft(null))}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{draft?.id ? "Edit product" : "Add product"}</DialogTitle>
            <DialogDescription>Separate several varieties, grades, packaging options or documents with commas.</DialogDescription>
          </DialogHeader>
          {draft ? (
            <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="product-name" className={lbl}>Product name</Label>
                <Input {...bind("name")} required />
              </div>
              <div>
                <Label htmlFor="product-category" className={lbl}>Division</Label>
                <select {...bind("category")} className={selectClass}>
                  {DIVISIONS.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="product-description" className={lbl}>Description</Label>
                <Textarea {...bind("description")} rows={3} />
              </div>
              <div>
                <Label htmlFor="product-origin" className={lbl}>Country of origin</Label>
                <Input {...bind("origin")} />
              </div>
              <div>
                <Label htmlFor="product-moq" className={lbl}>Minimum order quantity</Label>
                <Input {...bind("moq")} />
              </div>
              <div>
                <Label htmlFor="product-varieties" className={lbl}>Available varieties</Label>
                <Input {...bind("varieties")} />
              </div>
              <div>
                <Label htmlFor="product-grades" className={lbl}>Grades</Label>
                <Input {...bind("grades")} />
              </div>
              <div>
                <Label htmlFor="product-packaging" className={lbl}>Packaging options</Label>
                <Input {...bind("packaging")} />
              </div>
              <div>
                <Label htmlFor="product-documentation" className={lbl}>Quality documentation</Label>
                <Input {...bind("documentation")} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="product-bulk_options" className={lbl}>Bulk supply options</Label>
                <Input {...bind("bulk_options")} />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="product-specifications" className={lbl}>Technical specifications (one per line, as "Name: value")</Label>
                <Textarea {...bind("specifications")} rows={5} placeholder={"Moisture content: \nProduct grade: "} />
              </div>
              <div>
                <Label htmlFor="product-image_url" className={lbl}>Photo link (optional)</Label>
                <Input {...bind("image_url")} placeholder="https://" />
              </div>
              <div>
                <Label htmlFor="product-sort_order" className={lbl}>Position in list</Label>
                <Input {...bind("sort_order")} inputMode="numeric" />
              </div>
              <div className="flex items-center gap-3 sm:col-span-2">
                <Switch id="product-active" checked={draft.is_active} onCheckedChange={(v) => setDraft((d) => (d ? { ...d, is_active: v } : d))} />
                <Label htmlFor="product-active" className="text-sm">Show on website</Label>
              </div>
              <button type="submit" disabled={save.isPending} className={`${btnPrimary} sm:justify-self-start`}>
                {save.isPending ? "Saving…" : "Save product"}
              </button>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
