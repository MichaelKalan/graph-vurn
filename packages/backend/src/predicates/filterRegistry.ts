import type { Predicate } from '../graph/pathfinder.js';
import { startPublicFilter, hasVulnerabilityFilter, endSinkFilter } from './filters.js';

/**
 * Filter definition
 */
export interface FilterDefinition {
  name: string;
  predicate: Predicate;
  description: string;
}

/**
 * Central registry of all available filters
 * ADD NEW FILTERS HERE ONLY
 */
export const FILTER_REGISTRY: FilterDefinition[] = [
  {
    name: 'startPublic',
    predicate: startPublicFilter,
    description: 'Path must start from a public node',
  },
  {
    name: 'hasVulnerability',
    predicate: hasVulnerabilityFilter,
    description: 'Path must contain at least one vulnerable node',
  },
  {
    name: 'endSink',
    predicate: endSinkFilter,
    description: 'Path must end at a sink node (RDS or SQS)',
  },
];

/**
 * Get predicate by filter name
 */
export function getPredicateByName(name: string): Predicate | undefined {
  return FILTER_REGISTRY.find((f) => f.name === name)?.predicate;
}

/**
 * Get all filter names
 */
export function getAllFilterNames(): string[] {
  return FILTER_REGISTRY.map((f) => f.name);
}

/**
 * Get predicates for multiple filter names
 */
export function getPredicates(filterNames: string[]): Predicate[] {
  return filterNames
    .map((name) => getPredicateByName(name))
    .filter((p): p is Predicate => p !== undefined);
}

/**
 * Get all available filters
 */
export function getAllFilters(): FilterDefinition[] {
  return FILTER_REGISTRY;
}

