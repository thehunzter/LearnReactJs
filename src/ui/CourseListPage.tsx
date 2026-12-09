import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Link, useFetcher, useLocation, useNavigation, useSearchParams } from "react-router-dom";
import { listOptions, type Course } from "../api/courses";
import { Can } from "../auth/AuthProvider";
import { useCan } from "../auth/context";
import { parseFilters, serializeFilters, type Filters } from "../filters";
import { paths } from "../paths";

function CourseRow({ course, returnTo }: { course: Course; returnTo: string }) {
  const fetcher = useFetcher<{ ok?: boolean; error?: string }>();
  const canPublish = useCan("course:publish", course);
  const canDelete = useCan("course:delete", course);
  const busy = fetcher.state !== "idle";
  const intent = fetcher.formData?.get("intent");
  const status = intent === "publish" ? "published" : intent === "unpublish" ? "draft" : course.status;
  const destination = `${paths.course(course.id)}?${new URLSearchParams({ returnTo })}`;
  return <tr>
    <td><Link to={destination}>{course.title}</Link><div className="muted">{course.instructorName}</div>{fetcher.data?.error && <p className="error" role="alert">{fetcher.data.error}</p>}</td>
    <td><span className="badge">{status}</span></td><td>${course.price.toFixed(2)}</td>
    <td><div className="row-actions">
      <Can permission="course:update" resource={course}><Link to={`${paths.editCourse(course.id)}?${new URLSearchParams({ returnTo })}`}>Edit</Link></Can>
      {canPublish && <fetcher.Form method="post" action={paths.course(course.id)}>
        <button disabled={busy} name="intent" value={course.status === "published" ? "unpublish" : "publish"}>{busy && intent !== "delete" ? "Saving..." : course.status === "published" ? "Unpublish" : "Publish"}</button>
      </fetcher.Form>}
      {canDelete && <fetcher.Form method="post" action={paths.course(course.id)} onSubmit={event => { if (!window.confirm(`Delete "${course.title}"?`)) event.preventDefault(); }}>
        <button disabled={busy} name="intent" value="delete">{busy && intent === "delete" ? "Deleting..." : "Delete"}</button>
      </fetcher.Form>}
      {!canDelete && canPublish && course.status === "published" && <span><button type="button" aria-disabled="true" aria-describedby={`delete-help-${course.id}`}>Delete</button><small id={`delete-help-${course.id}`}>Unpublish before deleting.</small></span>}
    </div></td>
  </tr>;
}
function SearchInput({ query }: { query: string }) {
  const [search, setSearch] = useState(query);
  const [, setParams] = useSearchParams();
  useEffect(() => {
    if (search === query) return;
    const timer = window.setTimeout(() => {
      setParams(previous => serializeFilters({ ...parseFilters(previous), q: search.trim(), page: 1 }, previous), { replace: true });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search, query, setParams]);
  return <label>Search<input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search courses" /></label>;
}
export function CourseListPage() {
  const [params, setParams] = useSearchParams();
  const filters = parseFilters(params);
  const location = useLocation();
  const navigation = useNavigation();
  const { data, isFetching, error } = useQuery({ ...listOptions(filters), placeholderData: keepPreviousData });
  function update(patch: Partial<Filters>) {
    setParams(previous => serializeFilters({ ...parseFilters(previous), ...patch, page: patch.page ?? 1 }, previous));
  }
  function pageLink(page: number) {
    const next = serializeFilters({ ...filters, page }, params);
    return `${paths.courses}${next.size ? `?${next}` : ""}`;
  }
  const returnTo = location.pathname + location.search;
  return <section>
    <div className="page-heading"><div><p className="eyebrow">YOUR LEARNING LIBRARY</p><h1>Courses</h1><p className="muted">Find and manage your courses.</p></div><Can permission="course:create"><Link className="button" to={`${paths.newCourse}?${new URLSearchParams({ returnTo })}`}>+ New course</Link></Can></div>
    <div className="panel">
      <div className="filters">
        <SearchInput key={filters.q} query={filters.q} />
        <label>Status<select value={filters.status} onChange={event => update({ status: event.target.value as Filters["status"] })}><option value="all">All statuses</option><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>
        <label>Order<select value={filters.order} onChange={event => update({ order: event.target.value as Filters["order"] })}><option value="desc">Descending</option><option value="asc">Ascending</option></select></label>
      </div>
      {error && <p className="error" role="alert">Could not load courses. Please try again.</p>}
      {data && <div className={isFetching || navigation.state === "loading" ? "list-loading" : ""} aria-busy={isFetching || navigation.state === "loading"}>
        <p className="muted">{data.total} courses</p>
        <div className="table-wrap"><table><thead><tr>
          <th><button className="sort" onClick={() => update({ sort: "title", order: filters.sort === "title" && filters.order === "asc" ? "desc" : "asc" })}>Course{filters.sort === "title" ? filters.order === "asc" ? " ↑" : " ↓" : ""}</button></th>
          <th>Status<br /><button className="sort" onClick={() => update({ sort: "createdAt", order: filters.sort === "createdAt" && filters.order === "asc" ? "desc" : "asc" })}>Sort by date{filters.sort === "createdAt" ? filters.order === "asc" ? " ↑" : " ↓" : ""}</button></th>
          <th><button className="sort" onClick={() => update({ sort: "price", order: filters.sort === "price" && filters.order === "asc" ? "desc" : "asc" })}>Price{filters.sort === "price" ? filters.order === "asc" ? " ↑" : " ↓" : ""}</button></th>
          <th>Actions</th>
        </tr></thead><tbody>{data.items.map(course => <CourseRow key={course.id} course={course} returnTo={returnTo} />)}</tbody></table></div>
        {data.items.length === 0 && <p>No courses match these filters.</p>}
        <div className="pagination"><span>Page {data.page} of {data.totalPages}</span><nav aria-label="Course pages">
          {data.page > 1 && <Link to={pageLink(data.page - 1)}>Previous</Link>}
          {Array.from({ length: data.totalPages }, (_, index) => index + 1).map(page => <Link key={page} to={pageLink(page)} aria-current={page === data.page ? "page" : undefined}>{page}</Link>)}
          {data.page < data.totalPages && <Link to={pageLink(data.page + 1)}>Next</Link>}
        </nav></div>
      </div>}
    </div>
  </section>;
}
