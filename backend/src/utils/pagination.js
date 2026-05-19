/**
 * Parses page & limit from query with safe defaults and bounds.
 */
export function getPaginationQuery(query, { defaultLimit = 10, maxLimit = 100 } = {}) {
  const page = Math.max(1, parseInt(String(query.page), 10) || 1);
  const rawLimit = parseInt(String(query.limit), 10) || defaultLimit;
  const limit = Math.min(Math.max(1, rawLimit), maxLimit);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function paginationMeta({ page, limit, total }) {
  const pages = Math.ceil(total / limit) || 1;
  return {
    page,
    limit,
    total,
    pages,
    hasNext: page < pages,
    hasPrev: page > 1,
  };
}
