import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, Outlet, isRouteErrorResponse, useLocation, useNavigate, useNavigation, useRevalidator, useRouteError } from "react-router-dom";
import { Can } from "../auth/AuthProvider";
import { useAuth } from "../auth/context";
import { paths } from "../paths";

export function AuthLayout() { return <main className="auth-layout"><Outlet /></main>; }
export function AppLayout() {
  const navigation = useNavigation();
  const navigate = useNavigate();
  const { state, logout } = useAuth();
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const handler = () => setNotice("This action is forbidden. Your permissions may have changed.");
    window.addEventListener("api-forbidden", handler);
    return () => window.removeEventListener("api-forbidden", handler);
  }, []);
  async function handleLogout() {
    try { await logout(); navigate(paths.login, { replace: true }); }
    catch { setNotice("Logout failed. Please try again."); }
  }
  return <>
    <header className="site-header">
      <div className="header-inner"><Link className="brand" to={paths.home}>Course dashboard</Link>
        <nav aria-label="Main navigation">
          <NavLink end to={paths.home}>Home</NavLink>
          {state.status === "authenticated" && <><NavLink to={paths.courses}>Courses</NavLink><Can permission="user:manage"><NavLink to={paths.admin}>Admin</NavLink></Can></>}
        </nav>
        {state.status === "authenticated" ? <div className="account"><span>{state.user.name}</span><button onClick={handleLogout}>Log out</button></div> : <Link to={paths.login}>Log in</Link>}
      </div>
      {navigation.state !== "idle" && <div className="progress" role="progressbar" aria-label="Loading page" />}
    </header>
    {notice && <div className="toast" role="alert">{notice} <button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}
    <main><Outlet /></main>
  </>;
}
export function RequireAuth() {
  const { state } = useAuth();
  const location = useLocation();
  if (state.status !== "authenticated") return <Navigate replace to={`${paths.login}?${new URLSearchParams({ redirectTo: location.pathname + location.search + location.hash })}`} />;
  return <Outlet />;
}
export function CourseLayout() { return <Outlet />; }
export function HomePage() {
  return <section className="panel"><p className="eyebrow">LEARN, TEACH, GROW</p><h1>Your course dashboard</h1><p>Explore courses, manage your teaching, and keep learning in one place.</p><Link className="button" to={paths.courses}>Browse courses</Link></section>;
}
export function ForbiddenPage() { return <section className="panel"><h1>403 — Forbidden</h1><p>You do not have permission to access this page.</p><Link to={paths.courses}>Back to courses</Link></section>; }
export function NotFoundPage() { return <section className="panel"><h1>404 — Not found</h1><p>This page or course could not be found.</p><Link to={paths.home}>Go home</Link></section>; }
export function ErrorPage() {
  const error = useRouteError();
  const revalidator = useRevalidator();
  let title = "Something went wrong";
  let message = "An unexpected error occurred.";
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) return <NotFoundPage />;
    if (error.status === 403) return <ForbiddenPage />;
    if (error.status === 500) { title = "500 — Server error"; message = "The server could not complete your request."; }
    else { title = `${error.status} — Request failed`; message = typeof error.data === "string" ? error.data : message; }
  }
  return <section className="panel" role="alert"><h1>{title}</h1><p>{message}</p><button onClick={() => revalidator.revalidate()}>Try again</button> <Link to={paths.home}>Go home</Link></section>;
}
