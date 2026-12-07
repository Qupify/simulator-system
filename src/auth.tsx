import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, ApiError, type Trainee } from "./api.ts";

type AuthState =
  | { status: "loading" }
  | { status: "anon"; accessCodeRequired: boolean }
  | { status: "ready"; trainee: Trainee; accessCodeRequired: boolean }
  | { status: "error"; message: string };

type AuthContextValue = AuthState & {
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  setTrainee: (trainee: Trainee) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading" });

  async function refresh() {
    try {
      const [health, me] = await Promise.all([
        api<{ accessCodeRequired: boolean }>("/api/health"),
        api<{ trainee: Trainee }>("/api/me").catch((error: unknown) => {
          if (error instanceof ApiError && error.status === 401) return null;
          throw error;
        }),
      ]);
      if (me) setState({ status: "ready", trainee: me.trainee, accessCodeRequired: health.accessCodeRequired });
      else setState({ status: "anon", accessCodeRequired: health.accessCodeRequired });
    } catch (error) {
      setState({ status: "error", message: error instanceof Error ? error.message : "Could not open the floor." });
    }
  }

  useEffect(() => {
    void refresh();
    const onUnauthorized = () => setState((current) => ({ status: "anon", accessCodeRequired: current.status === "ready" || current.status === "anon" ? current.accessCodeRequired : false }));
    window.addEventListener("lp7:unauthorized", onUnauthorized);
    return () => window.removeEventListener("lp7:unauthorized", onUnauthorized);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      refresh,
      logout: async () => {
        await api("/api/auth/logout", { method: "POST" });
        setState((current) => ({
          status: "anon",
          accessCodeRequired: current.status === "ready" || current.status === "anon" ? current.accessCodeRequired : false,
        }));
      },
      setTrainee: (trainee) => {
        setState((current) => ({
          status: "ready",
          trainee,
          accessCodeRequired: current.status === "ready" || current.status === "anon" ? current.accessCodeRequired : false,
        }));
      },
    }),
    [state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider is missing.");
  return value;
}
