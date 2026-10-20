import { LEVELS, STATUSES } from "./constants.ts";
import type { CourseFilterValues } from "./filterCourses.ts";
import "./CourseFilter.css";

type CourseFilterProps = {
  filters: CourseFilterValues;
  hasActiveFilters: boolean;
  onChange: (filters: CourseFilterValues) => void;
  onReset: () => void;
};

export default function CourseFilter({
  filters,
  hasActiveFilters,
  onChange,
  onReset,
}: CourseFilterProps) {
  return (
    <div className="course-filters">
      <div className="control">
        <label htmlFor="course-search">Search</label>
        <input
          id="course-search"
          type="search"
          value={filters.search}
          onChange={(event) =>
            onChange({ ...filters, search: event.target.value })
          }
          placeholder="Course title or instructor"
        />
      </div>
      <div className="control">
        <label htmlFor="course-level-filter">Level</label>
        <select
          id="course-level-filter"
          value={filters.level}
          onChange={(event) =>
            onChange({ ...filters, level: event.target.value })
          }
        >
          <option value="">All levels</option>
          {LEVELS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
      <div className="control">
        <label htmlFor="course-status-filter">Status</label>
        <select
          id="course-status-filter"
          value={filters.status}
          onChange={(event) =>
            onChange({ ...filters, status: event.target.value })
          }
        >
          <option value="">All statuses</option>
          {STATUSES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        className="reset-filters"
        onClick={onReset}
        disabled={!hasActiveFilters}
      >
        Reset
      </button>
    </div>
  );
}
