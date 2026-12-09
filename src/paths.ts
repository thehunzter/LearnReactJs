export const paths = {
  home: "/",
  login: "/login",
  courses: "/courses",
  newCourse: "/courses/new",
  course: (id: string) => `/courses/${encodeURIComponent(id)}`,
  editCourse: (id: string) => `/courses/${encodeURIComponent(id)}/edit`,
  admin: "/admin",
};

export function getSafeRedirect(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\") || [...value].some(char => char.charCodeAt(0) < 32)) return paths.courses;
  try {
    const url = new URL(value, "https://local.invalid");
    return url.origin === "https://local.invalid" ? `${url.pathname}${url.search}${url.hash}` : paths.courses;
  } catch {
    return paths.courses;
  }
}
