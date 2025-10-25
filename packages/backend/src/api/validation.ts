import { getAllFilterNames } from '../predicates/filterRegistry.js';

/**
 * Parse boolean query parameters
 */
export function parseBoolean(value: string | undefined): boolean {
  if (!value) return false;
  return value === 'true' || value === '1';
}

/**
 * Filter parameters - dynamically typed based on registry
 */
export type FilterParams = Record<string, boolean>;

/**
 * Validate and parse filter parameters from query string
 * Automatically handles all filters from the registry
 */
export function validateFilters(query: any): FilterParams {
  const filterNames = getAllFilterNames();
  const result: FilterParams = {};

  for (const filterName of filterNames) {
    result[filterName] = parseBoolean(query[filterName]);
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
