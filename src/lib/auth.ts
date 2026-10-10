import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

/** Client-side session state; null until hydrated / when signed out. */
export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    supabase.auth.getSession().then(({ data: d }) => {
      setSession(d.session);
      setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return { session, ready };
}

/** Shows admin UI only; real access is still enforced on the server. */
export function useIsAdmin(userId: string | undefined) {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    if (!userId) { setIsAdmin(false); return; }
    let cancelled = false;
    const check = () =>
      supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle()
        .then(({ data, error }) => {
          if (cancelled) return;
          if (error) return false; // retry once below
          setIsAdmin(!!data);
          return true;
        });
    // Retry once after a short delay so a transient network hiccup doesn't
    // hide the admin entry until the next full reload.
    check().then((ok) => {
      if (!ok && !cancelled) setTimeout(() => { if (!cancelled) void check(); }, 1500);
    });
    return () => { cancelled = true; };
  }, [userId]);
  return isAdmin;
}
