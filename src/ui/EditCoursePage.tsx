import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { detailOptions } from "../api/courses";
import { CourseForm } from "./CourseForm";
export function Component() {
  const { courseId = "" } = useParams();
  const { data } = useQuery(detailOptions(courseId));
  return data ? <CourseForm course={data} /> : <p>Loading course...</p>;
}
