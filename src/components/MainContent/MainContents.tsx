
import { useState } from "react";
import { Link } from "react-router-dom";
import MainContent from "./MainContent.tsx";
import type { Course } from "../AddCourse/NewCourseForm.tsx";
import CourseFilter from "../../features/CourseFilter/CourseFilter.tsx";
import { useCourseFilter } from "../../features/CourseFilter/useCourseFilter.ts";
import CourseDetails from "../../features/CourseDetails/CourseDetails.tsx";

type MainContentsProps = {
    courses: Course[];
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
};

export default function MainContents({ courses, isLoading, error, onRetry }: MainContentsProps) {
    const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
    const {
        filters,
        setFilters,
        filteredCourses,
        hasActiveFilters,
        resetFilters,
    } = useCourseFilter(courses);

    const selectedCourse =
        courses.find((course) => course.id === selectedCourseId) ?? null;

    if (isLoading) {
        return (
            <section id="core-concepts">
                <p className="list-state" role="status">Loading courses...</p>
            </section>
        )
    }

    if (error) {
        return (
            <section id="core-concepts">
                <div className="list-state error" role="alert">
                    <p>{error}</p>
                    <button type="button" onClick={onRetry}>Try again</button>
                </div>
            </section>
        )
    }

    if (courses.length === 0) {
        return (
            <section id="core-concepts">
                <div className="list-state">
                    <p>No courses yet.</p>
                    <Link to="/courses/new">Add the first course</Link>
                </div>
            </section>
        )
    }

    return (
        <section id="core-concepts">
            <CourseFilter
                filters={filters}
                hasActiveFilters={hasActiveFilters}
                onChange={setFilters}
                onReset={resetFilters}
            />

            {filteredCourses.length === 0 ? (
                <div className="list-state">
                    <p>No courses found</p>
                    {hasActiveFilters && (
                        <button type="button" onClick={resetFilters}>
                            Clear search and filters
                        </button>
                    )}
                </div>
            ) : (
                <ul>
                    {filteredCourses.map((course) => (
                        <MainContent
                            key={course.id}
                            {...course}
                            isSelected={course.id === selectedCourseId}
                            onSelect={setSelectedCourseId}
                        />
                    ))}
                </ul>
            )}

            <CourseDetails course={selectedCourse} />
        </section>
    )
}
