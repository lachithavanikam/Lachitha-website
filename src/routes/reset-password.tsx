import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { btnGold, Container } from "@/components/site/ui";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [...pageMeta("Set a New Password", "Reset your Lachitha Global buyer portal password."), { name: "robots", content: "noindex" }],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("Choose a password of at least 8 characters.");
      return;
    }
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) {
      setError("Your password could not be updated. Please request a new reset link.");
      return;
    }
    toast.success("Password updated");
    void navigate({ to: "/portal", replace: true });
  };

  return (
    <Container className="max-w-md py-20">
      <h1 className="text-4xl text-deep">Set a new password</h1>
      {!ready ? (
        <p className="mt-6 text-muted-foreground">Checking your reset link…</p>
      ) : !user ? (
        <p className="mt-6 text-muted-foreground">
          This reset link has expired or was already used.{" "}
          <Link to="/auth" className="font-semibold text-primary underline underline-offset-4">
            Request a new one
          </Link>
          .
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div>
            <Label htmlFor="new-password" className="mb-2 block text-sm font-semibold">
              New password
            </Label>
            <Input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error ? (
            <p className="text-sm font-medium text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" disabled={busy} className={`${btnGold} w-full`}>
            {busy ? "Saving…" : "Save new password"}
          </button>
        </form>
      )}
    </Container>
  );
}
