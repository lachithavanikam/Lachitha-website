import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { selectClass } from "@/components/site/EnquiryForm";
import { btnPrimary } from "@/components/site/ui";
import { supabase } from "@/integrations/supabase/client";
import { toMarket } from "@/lib/catalog";
import { useCountryNames } from "@/lib/world";

const empty = { country: "", city: "", kind: "destination", status: "potential", note: "" };

export function MarketsAdmin() {
  const queryClient = useQueryClient();
  const countries = useCountryNames();
  const [form, setForm] = useState(empty);

  const markets = useQuery({
    queryKey: ["markets", "admin"],
    queryFn: async () => {
      const { data, error } = await supabase.from("market_locations").select("*").order("country");
      if (error) throw new Error("Markets could not be loaded");
      return data.map(toMarket);
    },
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["markets"] });
  const fail = (e: Error) => toast.error(e.message);

  const add = useMutation({
    mutationFn: async () => {
      if (!countries.includes(form.country)) throw new Error("Choose a country from the list so it can be shown on the map");
      const { error } = await supabase.from("market_locations").insert({
        country: form.country,
        city: form.city.trim(),
        kind: form.kind,
        status: form.status,
        note: form.note.trim(),
      });
      if (error) throw new Error("The market could not be added");
    },
    onSuccess: () => {
      setForm(empty);
      toast.success("Market added");
      void refresh();
    },
    onError: fail,
  });

  const update = useMutation({
    mutationFn: async (input: { id: string; patch: { status?: string; kind?: string; is_visible?: boolean } }) => {
      const { error } = await supabase.from("market_locations").update(input.patch).eq("id", input.id);
      if (error) throw new Error("The market could not be updated");
    },
    onSuccess: () => void refresh(),
    onError: fail,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("market_locations").delete().eq("id", id);
      if (error) throw new Error("The market could not be removed");
    },
    onSuccess: () => void refresh(),
    onError: fail,
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    add.mutate();
  };
  const lbl = "mb-2 block text-xs font-semibold";

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">
        Mark a country as "Actual operations" only where the company really trades. Everything else stays a potential market and is shown as an outline on the map.
      </p>
      <form onSubmit={onSubmit} className="grid gap-4 rounded-sm border border-border bg-card p-6 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto] lg:items-end">
        <div>
          <Label htmlFor="market-country" className={lbl}>Country</Label>
          <Input id="market-country" list="market-countries" value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} required />
          <datalist id="market-countries">
            {countries.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <div>
          <Label htmlFor="market-city" className={lbl}>City or location (optional)</Label>
          <Input id="market-city" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
        </div>
        <div>
          <Label htmlFor="market-kind" className={lbl}>Type</Label>
          <select id="market-kind" className={selectClass} value={form.kind} onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value }))}>
            <option value="sourcing">Sourcing country</option>
            <option value="destination">Destination market</option>
          </select>
        </div>
        <div>
          <Label htmlFor="market-status" className={lbl}>Status</Label>
          <select id="market-status" className={selectClass} value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
            <option value="potential">Potential market</option>
            <option value="active">Actual operations</option>
          </select>
        </div>
        <button type="submit" disabled={add.isPending} className={`${btnPrimary} py-2`}>
          Add
        </button>
      </form>

      <ul className="divide-y divide-border overflow-hidden rounded-sm border border-border bg-card">
        {(markets.data ?? []).map((m) => (
          <li key={m.id} className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <p className="min-w-0 truncate text-sm font-semibold text-deep">
              {m.country}
              {m.city ? <span className="font-normal text-muted-foreground"> · {m.city}</span> : null}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <select
                className={`${selectClass} w-auto`}
                value={m.kind}
                aria-label={`Type for ${m.country}`}
                onChange={(e) => update.mutate({ id: m.id, patch: { kind: e.target.value } })}
              >
                <option value="sourcing">Sourcing</option>
                <option value="destination">Destination</option>
              </select>
              <select
                className={`${selectClass} w-auto`}
                value={m.status}
                aria-label={`Status for ${m.country}`}
                onChange={(e) => update.mutate({ id: m.id, patch: { status: e.target.value } })}
              >
                <option value="potential">Potential market</option>
                <option value="active">Actual operations</option>
              </select>
              <Switch checked={m.is_visible} onCheckedChange={(v) => update.mutate({ id: m.id, patch: { is_visible: v } })} aria-label={`Show ${m.country} on map`} />
              <button type="button" onClick={() => remove.mutate(m.id)} className="inline-flex size-10 items-center justify-center rounded-sm text-destructive hover:bg-muted" aria-label={`Remove ${m.country}`}>
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
        {markets.data?.length === 0 ? <li className="p-5 text-sm text-muted-foreground">No markets listed.</li> : null}
      </ul>
    </div>
  );
}
