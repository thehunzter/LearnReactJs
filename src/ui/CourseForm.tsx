import { Form, Link, useActionData, useNavigation, useSearchParams } from "react-router-dom";
import type { Course } from "../api/courses";
import { getSafeRedirect } from "../paths";

type ActionData = { errors?: Record<string, string[]> };
export function CourseForm({ course }: { course?: Course }) {
  const action = useActionData() as ActionData | undefined;
  const navigation = useNavigation();
  const [params] = useSearchParams();
  const returnTo = getSafeRedirect(params.get("returnTo"));
  const submitting = navigation.state === "submitting";
  const fields = [
    { name: "title", label: "Title", value: course?.title ?? "", type: "text" },
    { name: "price", label: "Price", value: course?.price ?? 0, type: "number" },
    { name: "startDate", label: "Start date", value: course?.startDate ?? "", type: "date" },
    { name: "endDate", label: "End date", value: course?.endDate ?? "", type: "date" },
  ];
  return <section className="panel"><h1>{course ? "Edit course" : "New course"}</h1>
    <Form method="post" className="course-form" noValidate>
      <input type="hidden" name="returnTo" value={returnTo} />
      {fields.map(field => <div key={field.name}><label>{field.label}<input name={field.name} type={field.type} defaultValue={field.value} min={field.type === "number" ? 0 : undefined} step={field.type === "number" ? "0.01" : undefined} aria-invalid={Boolean(action?.errors?.[field.name])} /></label>{action?.errors?.[field.name]?.map(error => <p className="error" key={error}>{error}</p>)}</div>)}
      <div><label>Description<textarea name="description" rows={4} defaultValue={course?.description ?? ""} /></label>{action?.errors?.description?.map(error => <p className="error" key={error}>{error}</p>)}</div>
      <div><label>Status<select name="status" defaultValue={course?.status ?? "draft"}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label>{action?.errors?.status?.map(error => <p className="error" key={error}>{error}</p>)}</div>
      <div className="actions"><button disabled={submitting}>{submitting ? "Saving..." : "Save course"}</button><Link to={returnTo}>Cancel</Link></div>
    </Form>
  </section>;
}
