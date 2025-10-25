import type { Predicate, FilterDefinition } from '../types/index.js';
import { ALL_FILTERS } from './filters/index.js';

/**
 * Auto-generate filter definitions from filters/ directory
 * Filters are automatically discovered via ALL_FILTERS array
 */
const FILTER_DEFINITIONS: FilterDefinition[] = ALL_FILTERS;

/**
 * Optimized registry map for O(1) lookups
 * Maps filter name -> FilterDefinition
 */
const FILTER_MAP = new Map<string, FilterDefinition>(
  FILTER_DEFINITIONS.map((filter) => [filter.name, filter])
);

/**
 * Array export for backwards compatibility (iteration, etc.)
 */
export const FILTER_REGISTRY = FILTER_DEFINITIONS;

/**
 * Get predicates for multiple filter names (optimized with Map)
 * Time complexity: O(N) where N = number of filter names
 */
export function getPredicates(filterNames: string[]): Predicate[] {
  return filterNames
    .map((name) => FILTER_MAP.get(name)?.predicate)
    .filter((p): p is Predicate => p !== undefined);
}

/**
 * Get all available filters
 */
export function getAllFilters(): FilterDefinition[] {
  return FILTER_DEFINITIONS;
}

