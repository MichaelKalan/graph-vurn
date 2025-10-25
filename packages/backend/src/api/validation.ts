import { FILTER_REGISTRY } from '../predicates/filterRegistry.js';
import type { FilterParams } from '../types/index.js';

/**
 * Parse boolean query parameters
 */
export function parseBoolean(value: string | undefined): boolean {
  if (!value) return false;
  return value === 'true' || value === '1';
}

/**
 * Validate and parse filter parameters from query string
 * Automatically handles all filters from the registry
 */
export function validateFilters(query: any): FilterParams {
  const result: FilterParams = {};

  for (const filter of FILTER_REGISTRY) {
    result[filter.name] = parseBoolean(query[filter.name]);
  }

  return result;
}

/**
 * Get active filter names (those set to true)
 */
export function getActiveFilters(params: FilterParams): string[] {
  return Object.entries(params)
    .filter(([_, value]) => value === true)
    .map(([key, _]) => key);
}
