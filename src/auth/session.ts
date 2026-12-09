import { ApiError, request, setApiHandlers } from "../api/client";
import { queryClient } from "../queryClient";
import type { User } from "./permissions";

export type AuthState = { status: "loading" } | { status: "unauthenticated"; message?: string } | { status: "authenticated"; user: User };
let state: AuthState = { status: "loading" };
const listeners = new Set<() => void>();
let restoration: Promise<User | null> | null = null;
let generation = 0;
const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("course-dashboard-auth") : null;
function setState(next: AuthState) { state = next; listeners.forEach(listener => listener()); }
function clear(message?: string, broadcast = false) {
  generation++;
  restoration = null;
  queryClient.clear();
  setState({ status: "unauthenticated", message });
  if (broadcast) channel?.postMessage("logout");
}
channel?.addEventListener("message", event => { if (event.data === "logout") clear(); });
export const session = {
  subscribe: (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); },
  getSnapshot: () => state,
  async restore(): Promise<User | null> {
    if (state.status === "authenticated") return state.user;
    if (state.status === "unauthenticated") return null;
    if (!restoration) {
      const current = generation;
      restoration = request<{ user: User }>("/me", {}, { initial: true }).then(({ user }) => {
        if (current === generation) setState({ status: "authenticated", user });
        return current === generation ? user : null;
      }).catch(error => {
        if (error instanceof ApiError && error.status === 401) { if (current === generation) clear(); return null; }
        throw error;
      }).finally(() => { if (current === generation) restoration = null; });
    }
    return restoration;
  },
  async login(email: string, password: string) {
    const { user } = await request<{ user: User }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }, { noRefresh: true });
    generation++;
    queryClient.clear();
    setState({ status: "authenticated", user });
  },
  async logout() {
    await request<void>("/auth/logout", { method: "POST" }, { noRefresh: true });
    clear(undefined, true);
  },
  async updateUser() {
    const current = generation;
    const { user } = await request<{ user: User }>("/me", {}, { noForbiddenHandler: true });
    if (current === generation) setState({ status: "authenticated", user });
  },
};
setApiHandlers({
  expired: () => clear("Your session has expired", true),
  forbidden: () => {
    window.dispatchEvent(new CustomEvent("api-forbidden"));
    void session.updateUser().catch(error => console.error("Could not refresh user permissions", error));
  },
});
