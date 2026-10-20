import type { Course } from "../../components/AddCourse/NewCourseForm.tsx";
import "./CourseDetails.css";

type CourseDetailsProps = {
  course: Course | null;
};

export default function CourseDetails({ course }: CourseDetailsProps) {
  if (!course) {
    return (
      <section id="course-details" className="empty">
        <p>Select a course to see its details.</p>
      </section>
    );
  }

  const statusClass = course.status.toLowerCase().replace(/\s+/g, "-");

  return (
    <section id="course-details">
      <img src={course.image} alt={course.name} />
      <div className="info">
        <h2>{course.name}</h2>
        <p className="instructor">by {course.instructor}</p>
        <p className="meta">
          {course.level} · {course.learners.toLocaleString()} learners
        </p>
        <span className={`status ${statusClass}`}>{course.status}</span>
        <p className="desc">{course.desc}</p>
      </div>
    </section>
  );
}
