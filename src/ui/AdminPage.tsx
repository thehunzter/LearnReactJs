import { useQuery } from "@tanstack/react-query";
import { request } from "../api/client";
import type { User } from "../auth/permissions";
export function Component() {
  const { data, isLoading, error } = useQuery({ queryKey: ["admin", "users"], queryFn: ({ signal }) => request<User[]>("/admin/users", { signal }) });
  if (isLoading) return <p>Loading users...</p>;
  if (error) return <section className="panel" role="alert"><h1>Could not load users</h1><p>Please try again.</p></section>;
  return <section className="panel"><h1>Administration</h1><h2>Users</h2><ul>{data?.map(user => <li key={user.id}>{user.name} — {user.email} ({user.role})</li>)}</ul></section>;
}
