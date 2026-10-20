import { useState } from "react";
import type { Course } from "../../components/AddCourse/NewCourseForm.tsx";
import {
  filterCourses,
  hasActiveFilters,
  type CourseFilterValues,
} from "./filterCourses.ts";

const EMPTY_FILTERS: CourseFilterValues = {
  search: "",
  level: "",
  status: "",
};

export function useCourseFilter(courses: Course[]) {
  const [filters, setFilters] = useState<CourseFilterValues>(EMPTY_FILTERS);

  const filteredCourses = filterCourses(courses, filters);
  const isActive = hasActiveFilters(filters);

  function resetFilters() {
    setFilters(EMPTY_FILTERS);
  }

  return {
    filters,
    setFilters,
    filteredCourses,
    hasActiveFilters: isActive,
    resetFilters,
  };
}
