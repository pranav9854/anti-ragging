import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabaseClient";
import type { Profile, UserRole } from "../types/domain";

interface AuthContextValue {
  profile: Profile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const demoRoleFromEmail = (email: string): UserRole => {
  if (email.includes("admin")) return "super_admin";
  if (email.includes("committee")) return "committee";
  if (email.includes("counsellor")) return "counsellor";
  if (email.includes("witness")) return "witness";
  return "student";
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(() => {
    const raw = localStorage.getItem("safecampus.profile");
    return raw ? (JSON.parse(raw) as Profile) : null;
  });
  const [loading, setLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    const client = supabase;

    client.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }
      const { data: profileRow } = await client
        .from("profiles")
        .select("id,email,full_name,role")
        .eq("id", user.id)
        .single();
      setProfile(
        profileRow
          ? {
              id: profileRow.id,
              email: profileRow.email,
              fullName: profileRow.full_name,
              role: profileRow.role
            }
          : { id: user.id, email: user.email ?? "", fullName: "SafeCampus User", role: "student" }
      );
      setLoading(false);
    });

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setProfile(null);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      profile,
      loading,
      async login(email, password) {
        if (supabase) {
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) throw new Error(error.message);
          window.location.assign("/dashboard");
          return;
        }
        const demoProfile = {
          id: crypto.randomUUID(),
          email,
          fullName: email.split("@")[0] || "Demo User",
          role: demoRoleFromEmail(email)
        };
        localStorage.setItem("safecampus.profile", JSON.stringify(demoProfile));
        setProfile(demoProfile);
      },
      async register(email, password, fullName) {
        if (supabase) {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName } }
          });
          if (error) throw new Error(error.message);
          if (data.user) {
            await supabase.from("profiles").upsert({
              id: data.user.id,
              email,
              full_name: fullName,
              role: "student"
            });
          }
          return;
        }
        const demoProfile = { id: crypto.randomUUID(), email, fullName, role: "student" as const };
        localStorage.setItem("safecampus.profile", JSON.stringify(demoProfile));
        setProfile(demoProfile);
      },
      async forgotPassword(email) {
        if (supabase) {
          const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + "/login"
          });
          if (error) throw new Error(error.message);
        }
      },
      async logout() {
        if (supabase) await supabase.auth.signOut();
        localStorage.removeItem("safecampus.profile");
        setProfile(null);
      }
    }),
    [loading, profile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
