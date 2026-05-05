import { DEFAULT_PAGE_SIZE } from "../constants";

export interface PageOpts {
  page: number;
  pageSize: number;
}

export function readPageOpts(query: Record<string, any>): PageOpts {
  const page = Math.max(1, parseInt(query.page) || 1);
  const pageSize = Math.min(200, Math.max(1, parseInt(query.pageSize) || DEFAULT_PAGE_SIZE));
  return { page, pageSize };
}

export function paginate<T>(items: T[], { page, pageSize }: PageOpts): { items: T[]; total: number; page: number; pageSize: number } {
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total: items.length, page, pageSize };
}
