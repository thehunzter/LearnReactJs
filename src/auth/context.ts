import { createContext, useContext } from "react";
import { can, type Permission, type Resource } from "./permissions";
import { session, type AuthState } from "./session";

export type AuthContextValue = { state: AuthState; login: typeof session.login; logout: typeof session.logout };
export const AuthContext = createContext<AuthContextValue | null>(null);
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
export function useCan(permission: Permission, resource?: Resource) {
  const { state } = useAuth();
  return can(state.status === "authenticated" ? state.user : null, permission, resource);
}
