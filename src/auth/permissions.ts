export type Role = "admin" | "instructor" | "student";
export type Permission = "course:create" | "course:update" | "course:delete" | "course:publish" | "user:manage";
export type User = { id: string; email: string; name: string; role: Role; permissions?: Permission[] };
export type Resource = { instructorId: string; status: "draft" | "published" | "archived" };

export const rolePermissions: Record<Role, readonly Permission[]> = {
  admin: ["course:create", "course:update", "course:delete", "course:publish", "user:manage"],
  instructor: ["course:create", "course:update", "course:delete", "course:publish"],
  student: [],
};

export function can(user: User | null, permission: Permission, resource?: Resource): boolean {
  if (!user || !rolePermissions[user.role]?.includes(permission)) return false;
  if (resource && permission === "course:delete" && resource.status === "published") return false;
  if (resource && permission !== "course:create" && permission.startsWith("course:") && user.role === "instructor") return resource.instructorId === user.id;
  return true;
}
