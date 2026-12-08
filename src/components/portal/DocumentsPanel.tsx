import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { btnPrimary } from "@/components/site/ui";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { getDocumentUrl } from "@/lib/enquiries.functions";
import { formatDate } from "@/lib/format";

/** Lists documents for one enquiry, the general library, or everything the buyer may see. */
export function DocumentsPanel({
  enquiryId,
  all,
  canManage,
}: {
  enquiryId?: string;
  all?: boolean;
  canManage: boolean;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const getUrl = useServerFn(getDocumentUrl);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const scope = all ? "all" : (enquiryId ?? "general");

  const docs = useQuery({
    queryKey: ["documents", scope],
    queryFn: async () => {
      let q = supabase.from("documents").select("*, enquiries(reference)").order("created_at", { ascending: false });
      if (!all) q = enquiryId ? q.eq("enquiry_id", enquiryId) : q.is("enquiry_id", null);
      const { data, error } = await q;
      if (error) throw new Error("Documents could not be loaded");
      return data;
    },
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["documents"] });

  const download = useMutation({
    mutationFn: (id: string) => getUrl({ data: { id } }),
    onSuccess: ({ url }) => {
      const win = window.open(url, "_blank", "noopener");
      if (!win) window.location.assign(url);
    },
    onError: () => toast.error("The document could not be opened."),
  });

  const upload = useMutation({
    mutationFn: async () => {
      if (!file || !user) throw new Error("Choose a file first");
      const safe = file.name.replace(/[^\w.-]+/g, "_");
      const path = `${enquiryId ?? "general"}/${crypto.randomUUID()}-${safe}`;
      const up = await supabase.storage.from("documents").upload(path, file);
      if (up.error) throw new Error("The file could not be uploaded");
      const { error } = await supabase.from("documents").insert({
        title: title.trim() || file.name,
        file_path: path,
        enquiry_id: enquiryId ?? null,
        uploaded_by: user.id,
      });
      if (error) throw new Error("The document could not be saved");
    },
    onSuccess: () => {
      setTitle("");
      setFile(null);
      toast.success("Document added");
      void refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (doc: { id: string; file_path: string }) => {
      await supabase.storage.from("documents").remove([doc.file_path]);
      const { error } = await supabase.from("documents").delete().eq("id", doc.id);
      if (error) throw new Error("The document could not be removed");
    },
    onSuccess: () => void refresh(),
    onError: (e) => toast.error(e.message),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    upload.mutate();
  };

  return (
    <div>
      {docs.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading documents…</p>
      ) : (docs.data ?? []).length === 0 ? (
        <p className="text-sm text-muted-foreground">No documents have been shared yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {(docs.data ?? []).map((d) => (
            <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-deep">{d.title}</p>
                <p className="text-xs text-muted-foreground">
                  {d.enquiries?.reference ? `${d.enquiries.reference} · ` : "General · "}
                  {formatDate(d.created_at)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => download.mutate(d.id)}
                  className="inline-flex size-10 items-center justify-center rounded-sm text-primary hover:bg-muted"
                  aria-label={`Download ${d.title}`}
                >
                  <Download className="size-4" aria-hidden="true" />
                </button>
                {canManage ? (
                  <button
                    type="button"
                    onClick={() => remove.mutate({ id: d.id, file_path: d.file_path })}
                    className="inline-flex size-10 items-center justify-center rounded-sm text-destructive hover:bg-muted"
                    aria-label={`Remove ${d.title}`}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
      {canManage ? (
        <form onSubmit={onSubmit} className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
          <div>
            <Label htmlFor={`doc-title-${scope}`} className="mb-2 block text-xs font-semibold">
              Document title
            </Label>
            <Input id={`doc-title-${scope}`} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
          </div>
          <div>
            <Label htmlFor={`doc-file-${scope}`} className="mb-2 block text-xs font-semibold">
              File
            </Label>
            <Input id={`doc-file-${scope}`} type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>
          <button type="submit" disabled={!file || upload.isPending} className={`${btnPrimary} py-2`}>
            {upload.isPending ? "Uploading…" : "Upload"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
