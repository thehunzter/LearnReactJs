import type { Course } from "../../components/AddCourse/NewCourseForm.tsx";

export type CourseFilterValues = {
  search: string;
  level: string;
  status: string;
};

export function filterCourses(courses: Course[], filters: CourseFilterValues): Course[] {
  const query = filters.search.trim().toLowerCase();

  return courses.filter((course) => {
    const matchesSearch =
      query === "" ||
      course.name.toLowerCase().includes(query) ||
      course.instructor.toLowerCase().includes(query);
    const matchesLevel = filters.level === "" || course.level === filters.level;
    const matchesStatus = filters.status === "" || course.status === filters.status;
    return matchesSearch && matchesLevel && matchesStatus;
  });
}

export function hasActiveFilters(filters: CourseFilterValues): boolean {
  return filters.search !== "" || filters.level !== "" || filters.status !== "";
}
