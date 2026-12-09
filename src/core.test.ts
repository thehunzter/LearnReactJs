import { describe, expect, it } from "vitest";
import { can, type User } from "./auth/permissions";
import { defaultFilters, parseFilters, serializeFilters } from "./filters";
import { getSafeRedirect } from "./paths";

const admin: User = { id: "u1", name: "Admin", email: "admin@example.com", role: "admin" };
const instructor: User = { id: "u2", name: "Teacher", email: "teacher@example.com", role: "instructor" };
const student: User = { id: "u3", name: "Student", email: "student@example.com", role: "student" };
const draft = { instructorId: "u2", status: "draft" as const };
describe("permissions", () => {
  it("allows instructors to modify only their own courses", () => {
    expect(can(instructor, "course:update", draft)).toBe(true);
    expect(can(instructor, "course:publish", { ...draft, instructorId: "u1" })).toBe(false);
    expect(can(admin, "course:update", draft)).toBe(true);
    expect(can(student, "course:create")).toBe(false);
  });
  it("prevents deleting published courses even for admins", () => {
    expect(can(admin, "course:delete", { ...draft, status: "published" })).toBe(false);
    expect(can(instructor, "course:delete", draft)).toBe(true);
  });
});
describe("safe redirect", () => {
  it("allows relative destinations and rejects external URLs", () => {
    expect(getSafeRedirect("/courses/2?returnTo=%2Fcourses")).toBe("/courses/2?returnTo=%2Fcourses");
    for (const value of ["//evil.com", "https://evil.com", "/\\evil.com", null]) expect(getSafeRedirect(value)).toBe("/courses");
  });
});
describe("filters", () => {
  it("uses defaults for absent or invalid values", () => {
    expect(parseFilters(new URLSearchParams("page=-2&sort=wrong&status=no&order=no"))).toEqual(defaultFilters);
    expect(parseFilters(new URLSearchParams("page=2.5"))).toEqual(defaultFilters);
  });
  it("round trips valid values and preserves unrelated params while omitting defaults", () => {
    const filters = { ...defaultFilters, q: "React", status: "draft" as const, page: 2 };
    const params = serializeFilters(filters, new URLSearchParams("extra=1&order=asc"));
    expect(params.toString()).toBe("extra=1&q=React&status=draft&page=2");
    expect(parseFilters(params)).toEqual(filters);
    expect(serializeFilters(defaultFilters).toString()).toBe("");
  });
});
