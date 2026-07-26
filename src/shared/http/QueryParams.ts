export interface Pagination {
  page: number;
  limit: number;
  offset: number;
}

export interface PaginationLimits {
  defaultLimit?: number;
  maxLimit?: number;
}

/**
 * Reads `page`/`limit` query values. A page is never below 1 and a limit is
 * clamped into [1, maxLimit]; anything unparseable falls back to the default.
 */
export const parsePagination = (
  page: unknown,
  limit: unknown,
  { defaultLimit = 20, maxLimit = 50 }: PaginationLimits = {},
): Pagination => {
  const currentPage = Math.max(parseInt(String(page), 10) || 1, 1);
  const pageSize = Math.min(
    Math.max(parseInt(String(limit), 10) || defaultLimit, 1),
    maxLimit,
  );

  return {
    page: currentPage,
    limit: pageSize,
    offset: (currentPage - 1) * pageSize,
  };
};

/**
 * Collapses a free-text search term and strips the LIKE wildcards, so a term
 * containing `%` or `_` searches for itself rather than for everything.
 */
export const normalizeSearchTerm = (
  value: unknown,
  maxLength = 100,
): string => {
  if (typeof value !== 'string') return '';

  return value
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[%_]/g, '')
    .slice(0, maxLength);
};

/** Reads the spellings a caller may use for a boolean query flag. */
export const parseBoolQuery = (value: string | undefined): boolean => {
  const normalized = (value ?? '').trim().toLowerCase();

  return normalized === '1' || normalized === 'true' || normalized === 'yes';
};
