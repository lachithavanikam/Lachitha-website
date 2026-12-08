import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

interface AuthValue {
  user: User | null;
  ready: boolean;
  isAdmin: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue>({
  user: null,
  ready: false,
  isAdmin: false,
  signOut: async () => {},
});

/** The one auth subscriber for the app; mounted once in the root route. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const missing = [
      ...(!import.meta.env["VITE_SUPABASE_URL"] ? ["VITE_SUPABASE_URL"] : []),
      ...(!import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]
        ? ["VITE_SUPABASE_PUBLISHABLE_KEY"]
        : []),
    ];

    if (missing.length > 0) {
      console.warn(`[Supabase] Browser auth is unavailable. Missing: ${missing.join(", ")}.`);
      setReady(true);
      return;
    }

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      // Deferred: Supabase calls made inside this callback would wait on its own lock.
      setTimeout(() => {
        void router.invalidate();
        if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  const userId = user?.id;
  const roles = useQuery({
    queryKey: ["roles", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId!);
      return (data ?? []).map((r) => r.role);
    },
  });
  const isAdmin = !!userId && (roles.data ?? []).includes("admin");

  const value = useMemo<AuthValue>(
    () => ({
      user,
      ready,
      isAdmin,
      signOut: async () => {
        await queryClient.cancelQueries();
        queryClient.clear();
        await supabase.auth.signOut();
        await router.navigate({ to: "/auth", replace: true });
      },
    }),
    [user, ready, isAdmin, queryClient, router],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
