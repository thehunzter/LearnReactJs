import { createBrowserRouter, redirect, type ActionFunctionArgs, type LoaderFunctionArgs } from "react-router-dom";
import { ApiError, request } from "./api/client";
import { courseKeys, courseSchema, detailOptions, listOptions, type Course } from "./api/courses";
import { can, type Permission } from "./auth/permissions";
import { session } from "./auth/session";
import { parseFilters, serializeFilters } from "./filters";
import { paths, getSafeRedirect } from "./paths";
import { queryClient } from "./queryClient";
import { AppLayout, AuthLayout, CourseLayout, ErrorPage, HomePage, NotFoundPage, RequireAuth } from "./ui/layout";
import { LoginPage } from "./ui/LoginPage";
import { CourseListPage } from "./ui/CourseListPage";

async function requireUser(requestUrl: string) {
  const user = await session.restore();
  if (!user) throw redirect(`${paths.login}?${new URLSearchParams({ redirectTo: new URL(requestUrl).pathname + new URL(requestUrl).search })}`);
  return user;
}
function courseId(params: { courseId?: string }): string {
  if (!params.courseId || !/^\d+$/.test(params.courseId)) throw new Response("Course not found", { status: 404 });
  return params.courseId;
}
function routeError(error: unknown): never {
  if (error instanceof ApiError) throw new Response(error.message, { status: error.status });
  throw error;
}
async function getCourse(id: string, signal?: AbortSignal) {
  try { return await queryClient.ensureQueryData(detailOptions(id, signal)); } catch (error) { return routeError(error); }
}
async function courseLoader({ request: req, params }: LoaderFunctionArgs) {
  await requireUser(req.url);
  return getCourse(courseId(params), req.signal);
}
async function editLoader(args: LoaderFunctionArgs) {
  const user = await requireUser(args.request.url);
  const course = await getCourse(courseId(args.params), args.request.signal);
  if (!can(user, "course:update", course)) throw new Response("Forbidden", { status: 403 });
  return course;
}
function permissionLoader(permission: Permission) {
  return async ({ request: req }: LoaderFunctionArgs) => {
    const user = await requireUser(req.url);
    if (!can(user, permission)) throw new Response("Forbidden", { status: 403 });
    return null;
  };
}
async function listLoader({ request: req }: LoaderFunctionArgs) {
  await requireUser(req.url);
  const url = new URL(req.url);
  const filters = parseFilters(url.searchParams);
  try {
    const data = await queryClient.ensureQueryData(listOptions(filters, req.signal));
    if (filters.page > data.totalPages) {
      const params = serializeFilters({ ...filters, page: data.totalPages }, url.searchParams);
      throw redirect(`${paths.courses}${params.size ? `?${params}` : ""}`);
    }
    return null;
  } catch (error) { return routeError(error); }
}
async function courseAction({ request: req, params }: ActionFunctionArgs) {
  await requireUser(req.url);
  const form = await req.formData();
  const intent = String(form.get("intent") ?? "save");
  const id = params.courseId ? courseId(params) : undefined;
  try {
    if (intent === "delete" || intent === "publish" || intent === "unpublish") {
      if (!id) throw new Response("Course not found", { status: 404 });
      await request(intent === "delete" ? `/courses/${id}` : `/courses/${id}/${intent}`, { method: intent === "delete" ? "DELETE" : "POST" });
      await queryClient.invalidateQueries({ queryKey: courseKeys.all });
      return { ok: true };
    }
    const parsed = courseSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
    const course = await request<Course>(id ? `/courses/${id}` : "/courses", { method: id ? "PUT" : "POST", body: JSON.stringify(parsed.data) });
    await queryClient.invalidateQueries({ queryKey: courseKeys.all });
    const returnTo = getSafeRedirect(String(form.get("returnTo") ?? paths.courses));
    return redirect(`${paths.course(course.id)}?${new URLSearchParams({ returnTo })}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 422) {
      return { errors: Object.fromEntries(Object.entries(error.fieldErrors).map(([key, value]) => [key, [value]])) };
    }
    if (error instanceof ApiError && error.status === 403 && intent !== "save") return { error: error.message };
    return routeError(error);
  }
}
export const router = createBrowserRouter([
  {
    element: <AuthLayout />, errorElement: <ErrorPage />, children: [{
      path: paths.login,
      loader: async ({ request: req }) => {
        const user = await session.restore();
        if (user) {
          const target = getSafeRedirect(new URL(req.url).searchParams.get("redirectTo"));
          throw redirect(new URL(target, req.url).pathname === paths.login ? paths.courses : target);
        }
        return null;
      },
      element: <LoginPage />,
    }],
  },
  {
    path: paths.home, element: <AppLayout />, errorElement: <ErrorPage />, children: [
      { index: true, element: <HomePage /> },
      { element: <RequireAuth />, children: [
        { path: "courses", element: <CourseLayout />, errorElement: <ErrorPage />, children: [
          { index: true, loader: listLoader, element: <CourseListPage /> },
          { path: "new", loader: permissionLoader("course:create"), action: courseAction, lazy: () => import("./ui/NewCoursePage") },
          { path: ":courseId", loader: courseLoader, action: courseAction, lazy: () => import("./ui/CourseDetailsPage") },
          { path: ":courseId/edit", loader: editLoader, action: courseAction, lazy: () => import("./ui/EditCoursePage") },
        ] },
        { path: "admin", loader: permissionLoader("user:manage"), errorElement: <ErrorPage />, lazy: () => import("./ui/AdminPage") },
      ] },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

