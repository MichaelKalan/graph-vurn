/**
 * Central export for all filter definitions
 * 
 * TO ADD A NEW FILTER:
 * 1. Create a new file in this directory: MyNewFilter.ts
 * 2. Export a FilterDefinition object with name, description, and predicate
 * 3. Import and add it to ALL_FILTERS array below
 * 4. Done! The registry will auto-discover it
 */

import { StartPublicFilter } from './StartPublicFilter.js';
import { HasVulnerabilityFilter } from './HasVulnerabilityFilter.js';
import { EndSinkFilter } from './EndSinkFilter.js';
import type { FilterDefinition } from '../../types/index.js';

/**
 * All available filter definitions
 * ADD NEW FILTERS TO THIS ARRAY
 */
export const ALL_FILTERS: FilterDefinition[] = [
  StartPublicFilter,
  HasVulnerabilityFilter,
  EndSinkFilter,
];

// Re-export individual filters for testing
export { StartPublicFilter, HasVulnerabilityFilter, EndSinkFilter };
