import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from './constants';

export interface PageParams {
  page: number; // 1-based
  pageSize: number;
}

export interface PageMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export function parsePageParams(input: Record<string, unknown>): PageParams {
  const rawPage = Number((input.page as string) ?? '1');
  const rawSize = Number((input.pageSize as string) ?? String(DEFAULT_PAGE_SIZE));
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  let pageSize = Number.isFinite(rawSize) && rawSize > 0 ? Math.floor(rawSize) : DEFAULT_PAGE_SIZE;
  if (pageSize > MAX_PAGE_SIZE) pageSize = MAX_PAGE_SIZE;
  return { page, pageSize };
}

export function paginate<T>(items: T[], { page, pageSize }: PageParams): { data: T[]; meta: PageMeta } {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const end = start + pageSize;
  const data = items.slice(start, end);
  return { data, meta: { page: safePage, pageSize, totalItems, totalPages } };
}
