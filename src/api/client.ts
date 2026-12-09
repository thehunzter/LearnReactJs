import type { User } from "../auth/permissions";

const base = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;
  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

let refreshPromise: Promise<User> | null = null;
let onExpired = () => {};
let onForbidden = () => {};
export function setApiHandlers(handlers: { expired: () => void; forbidden: () => void }) {
  onExpired = handlers.expired;
  onForbidden = handlers.forbidden;
}
async function raw<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${base}${path}`, { ...init, credentials: "include", headers: { ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers } });
  if (!response.ok) {
    const body: { error?: { message?: string; fieldErrors?: Record<string, string> } } = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body.error?.message ?? `Request failed (${response.status})`, body.error?.fieldErrors);
  }
  return response.status === 204 ? undefined as T : response.json() as Promise<T>;
}
export async function refresh(): Promise<User> {
  if (!refreshPromise) {
    refreshPromise = raw<{ user: User }>("/auth/refresh", { method: "POST" }).then(result => result.user).finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}
export async function request<T>(path: string, init: RequestInit = {}, options: { initial?: boolean; noRefresh?: boolean; noForbiddenHandler?: boolean } = {}): Promise<T> {
  try {
    return await raw<T>(path, init);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && !options.noRefresh) {
      try {
        await refresh();
      } catch (refreshError) {
        if (refreshError instanceof ApiError && refreshError.status === 401) {
          if (!options.initial) onExpired();
        }
        throw refreshError;
      }
      try {
        return await raw<T>(path, init);
      } catch (retryError) {
        if (retryError instanceof ApiError && retryError.status === 401 && !options.initial) onExpired();
        if (retryError instanceof ApiError && retryError.status === 403 && !options.noForbiddenHandler) onForbidden();
        throw retryError;
      }
    }
    if (error instanceof ApiError && error.status === 403 && !options.noForbiddenHandler) onForbidden();
    throw error;
  }
}
