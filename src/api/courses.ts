import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import type { Resource } from "../auth/permissions";
import { serializeFilters, type Filters } from "../filters";
import { request } from "./client";

export type Course = Resource & {
  id: string; title: string; description: string; instructorName: string; price: number;
  startDate: string; endDate: string; createdAt: string; updatedAt: string;
};
export type CourseList = { items: Course[]; total: number; page: number; pageSize: number; totalPages: number };
export const courseSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().max(500),
  status: z.enum(["draft", "published", "archived"]),
  price: z.coerce.number().min(0, "Price cannot be negative"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a start date"),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter an end date"),
}).refine(data => data.endDate > data.startDate, { path: ["endDate"], message: "End date must be after start date" });
export const courseKeys = { all: ["courses"] as const, list: (filters: Filters) => ["courses", "list", filters] as const, detail: (id: string) => ["courses", "detail", id] as const };
export const listOptions = (filters: Filters, signal?: AbortSignal) => queryOptions({
  queryKey: courseKeys.list(filters), queryFn: ({ signal: querySignal }) => request<CourseList>(`/courses?${serializeFilters(filters)}`, { signal: signal ?? querySignal }),
});
export const detailOptions = (id: string, signal?: AbortSignal) => queryOptions({
  queryKey: courseKeys.detail(id), queryFn: ({ signal: querySignal }) => request<Course>(`/courses/${encodeURIComponent(id)}`, { signal: signal ?? querySignal }),
});
