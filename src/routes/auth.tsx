import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { btnGold, Container } from "@/components/site/ui";
import { useAuth } from "@/hooks/use-auth";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: pageMeta("Buyer Portal Sign In", "Sign in or register your company to track enquiries, quotations and documents with Lachitha Global."),
  }),
  component: AuthPage,
});

type Mode = "signin" | "register" | "forgot";

function GoogleLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18 }}>
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function AuthPage() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [f, setF] = useState({ email: "", password: "", full_name: "", company_name: "", country: "", whatsapp: "" });

  useEffect(() => {
    if (ready && user) void navigate({ to: "/portal", replace: true });
  }, [ready, user, navigate]);

  const field = (key: keyof typeof f) => ({
    id: `auth-${key}`,
    value: f[key],
    onChange: (e: { target: { value: string } }) => setF((s) => ({ ...s, [key]: e.target.value })),
  });

  const social = async (provider: "google" | "lovable") => {
    setError("");
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
    if (result.error) setError("Sign-in could not be completed. Please try again.");
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({ email: f.email.trim(), password: f.password });
        if (err) setError("The email or password is incorrect, or the email has not been confirmed yet.");
      } else if (mode === "register") {
        if (f.password.length < 8) {
          setError("Choose a password of at least 8 characters.");
          return;
        }
        const { data, error: err } = await supabase.auth.signUp({
          email: f.email.trim(),
          password: f.password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              full_name: f.full_name.trim(),
              company_name: f.company_name.trim(),
              country: f.country.trim(),
              whatsapp: f.whatsapp.trim(),
            },
          },
        });
        if (err) setError(err.message);
        else if (!data.session) setNotice("Check your email and open the confirmation link to activate your buyer account.");
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(f.email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (err) setError("The reset email could not be sent. Please try again.");
        else setNotice("If that email is registered, a password reset link is on its way.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-beige/40 py-14 sm:py-20">
      <Container className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="eyebrow">Buyer portal</p>
          <h1 className="mt-4 text-5xl leading-tight text-deep sm:text-6xl">Your trading desk with Lachitha Global.</h1>
          <div className="gold-rule mt-7" />
          <ul className="mt-8 space-y-3 text-muted-foreground">
            <li>Register your company and keep your business profile up to date.</li>
            <li>Submit bulk quote requests and sample requests.</li>
            <li>Track each enquiry and review, accept or decline quotations.</li>
            <li>Download documents and keep all messages in one place.</li>
          </ul>
          <p className="mt-8 text-sm text-muted-foreground">
            Not ready to register?{" "}
            <Link to="/request-a-quote" className="font-semibold text-primary underline underline-offset-4">
              Request a quote as a guest
            </Link>
            .
          </p>
        </div>

        <div className="rounded-sm border border-border bg-card p-6 shadow-soft sm:p-10">
          {mode !== "forgot" ? (
            <div className="grid grid-cols-2 rounded-sm border border-border p-1" role="tablist">
              {(
                [
                  ["signin", "Sign in"],
                  ["register", "Register company"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={mode === value}
                  onClick={() => {
                    setMode(value);
                    setError("");
                    setNotice("");
                  }}
                  className={cn(
                    "rounded-sm py-2.5 text-sm font-semibold transition-colors",
                    mode === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-deep",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : (
            <h2 className="text-3xl text-deep">Reset your password</h2>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {mode === "register" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="auth-full_name" className="mb-2 block text-sm font-semibold">Full name</Label>
                  <Input {...field("full_name")} required autoComplete="name" />
                </div>
                <div>
                  <Label htmlFor="auth-company_name" className="mb-2 block text-sm font-semibold">Company name</Label>
                  <Input {...field("company_name")} required autoComplete="organization" />
                </div>
                <div>
                  <Label htmlFor="auth-country" className="mb-2 block text-sm font-semibold">Country</Label>
                  <Input {...field("country")} required autoComplete="country-name" />
                </div>
                <div>
                  <Label htmlFor="auth-whatsapp" className="mb-2 block text-sm font-semibold">WhatsApp number</Label>
                  <Input {...field("whatsapp")} type="tel" />
                </div>
              </div>
            ) : null}
            <div>
              <Label htmlFor="auth-email" className="mb-2 block text-sm font-semibold">Business email</Label>
              <Input {...field("email")} type="email" required autoComplete="email" />
            </div>
            {mode !== "forgot" ? (
              <div>
                <Label htmlFor="auth-password" className="mb-2 block text-sm font-semibold">Password</Label>
                <Input
                  {...field("password")}
                  type="password"
                  required
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                />
              </div>
            ) : null}
            {error ? (
              <p className="text-sm font-medium text-destructive" role="alert">
                {error}
              </p>
            ) : null}
            {notice ? (
              <p className="rounded-sm bg-muted p-3 text-sm text-deep" role="status">
                {notice}
              </p>
            ) : null}
            <button type="submit" disabled={busy} className={`${btnGold} w-full`}>
              {busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "register" ? "Create buyer account" : "Send reset link"}
            </button>
            <button
              type="button"
              className="block text-sm font-semibold text-primary underline underline-offset-4"
              onClick={() => {
                setMode(mode === "forgot" ? "signin" : "forgot");
                setError("");
                setNotice("");
              }}
            >
              {mode === "forgot" ? "Back to sign in" : "Forgot your password?"}
            </button>
          </form>

          {mode !== "forgot" ? (
            <>
              <div className="my-6 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
              </div>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => void social("google")}
                  className="flex h-11 w-full items-center justify-center rounded-sm text-sm font-medium"
                  style={{ background: "#FFFFFF", border: "1px solid #747775", color: "#1F1F1F", gap: 10, padding: "0 12px" }}
                >
                  <GoogleLogo />
                  Continue with Google
                </button>
                <Button type="button" variant="outline" className="h-11 w-full" onClick={() => void social("lovable")}>
                  <LovableMark className="size-[18px]" />
                  Continue with Lovable
                </Button>
              </div>
            </>
          ) : null}
        </div>
      </Container>
    </div>
  );
}
