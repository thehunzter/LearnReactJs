import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { session } from "./session";
import { AuthContext, useCan } from "./context";
import type { Permission, Resource } from "./permissions";

export function AuthProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(session.subscribe, session.getSnapshot);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { void session.restore().catch(() => setError("Could not connect to the server. Please reload.")); }, []);
  const value = useMemo(() => ({ state, login: session.login, logout: session.logout }), [state]);
  if (error) return <main role="alert">{error}</main>;
  if (state.status === "loading") return <main>Loading session...</main>;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function Can({ permission, resource, children }: { permission: Permission; resource?: Resource; children: ReactNode }) {
  return useCan(permission, resource) ? <>{children}</> : null;
}
