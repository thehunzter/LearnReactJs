import { useQuery } from "@tanstack/react-query";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { detailOptions } from "../api/courses";
import { Can } from "../auth/AuthProvider";
import { getSafeRedirect, paths } from "../paths";
export function Component() {
  const { courseId = "" } = useParams();
  const [params] = useSearchParams();
  const { data: course } = useQuery(detailOptions(courseId));
  const returnTo = getSafeRedirect(params.get("returnTo"));
  if (!course) return <p>Loading course...</p>;
  return <section className="panel"><Link to={returnTo}>← Back to courses</Link><p className="eyebrow">{course.status}</p><h1>{course.title}</h1><p className="muted">By {course.instructorName}</p><p>{course.description}</p><dl><dt>Price</dt><dd>${course.price.toFixed(2)}</dd><dt>Dates</dt><dd>{course.startDate} – {course.endDate}</dd></dl>
    <Can permission="course:update" resource={course}><Link className="button" to={`${paths.editCourse(course.id)}?${new URLSearchParams({ returnTo })}`}>Edit course</Link></Can>
  </section>;
}
