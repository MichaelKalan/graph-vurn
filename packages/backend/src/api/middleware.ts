import { Request, Response, NextFunction } from 'express';
import { validateFilters, getActiveFilters, FilterParams } from './validation.js';
import { getPredicates } from '../predicates/filterRegistry.js';
import type { Predicate } from '../graph/pathfinder.js';

// Extend Express Request to include our custom properties
declare global {
  namespace Express {
    interface Request {
      filters?: FilterParams;
      activeFilters?: string[];
      predicates?: Predicate[];
    }
  }
}

/**
 * Middleware: Parse and validate filter parameters from query string
 */
export function handleFilters(req: Request, res: Response, next: NextFunction) {
  try {
    // Validate and parse filters
    const filters = validateFilters(req.query);
    const activeFilters = getActiveFilters(filters);

    // Attach to request context
    req.filters = filters;
    req.activeFilters = activeFilters;

    next();
  } catch (error) {
    res.status(400).json({
      error: 'Invalid filter parameters',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Middleware: Get predicates based on active filters
 */
export function handlePredicates(req: Request, res: Response, next: NextFunction) {
  try {
    const activeFilters = req.activeFilters || [];
    const predicates = getPredicates(activeFilters);

    // Attach to request context
    req.predicates = predicates;

    next();
  } catch (error) {
    res.status(500).json({
      error: 'Error loading predicates',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
