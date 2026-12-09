import { z } from "zod";

const schema = z.object({
  q: z.string().trim().catch(""),
  status: z.enum(["all", "draft", "published", "archived"]).catch("all"),
  sort: z.enum(["title", "createdAt", "price"]).catch("createdAt"),
  order: z.enum(["asc", "desc"]).catch("desc"),
  page: z.coerce.number().int().min(1).safe().catch(1),
});
export type Filters = z.infer<typeof schema>;
export const defaultFilters: Filters = { q: "", status: "all", sort: "createdAt", order: "desc", page: 1 };
export function parseFilters(params: URLSearchParams): Filters {
  return schema.parse(Object.fromEntries(Object.keys(defaultFilters).map(key => [key, params.get(key) ?? undefined])));
}
export function serializeFilters(filters: Filters, existing = new URLSearchParams()): URLSearchParams {
  const result = new URLSearchParams(existing);
  for (const key of Object.keys(defaultFilters) as (keyof Filters)[]) {
    if (filters[key] === defaultFilters[key]) result.delete(key);
    else result.set(key, String(filters[key]));
  }
  return result;
}
