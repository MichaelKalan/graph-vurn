import { Request, Response, NextFunction } from 'express';
import { handleFilters, handlePredicates } from '../middleware.js';

describe('Middleware', () => {
  describe('handleFilters', () => {
    test('should parse and attach filters to request', () => {
      const mockReq = {
        query: {
          startPublic: 'true',
          hasVulnerability: 'false',
          endSink: 'true',
        },
      } as unknown as Request;
      
      const mockRes = {} as Response;
      let nextCalled = false;
      const mockNext: NextFunction = () => { nextCalled = true; };

      handleFilters(mockReq, mockRes, mockNext);

      expect(mockReq.filters).toBeDefined();
      expect(mockReq.filters?.startPublic).toBe(true);
      expect(mockReq.filters?.hasVulnerability).toBe(false);
      expect(mockReq.filters?.endSink).toBe(true);
      expect(mockReq.activeFilters).toEqual(['startPublic', 'endSink']);
      expect(nextCalled).toBe(true);
    });

    test('should handle empty query parameters', () => {
      const mockReq = {
        query: {},
      } as unknown as Request;
      
      const mockRes = {} as Response;
      let nextCalled = false;
      const mockNext: NextFunction = () => { nextCalled = true; };

      handleFilters(mockReq, mockRes, mockNext);

      expect(mockReq.filters).toBeDefined();
      expect(mockReq.filters?.startPublic).toBe(false);
      expect(mockReq.filters?.hasVulnerability).toBe(false);
      expect(mockReq.filters?.endSink).toBe(false);
      expect(mockReq.activeFilters).toEqual([]);
      expect(nextCalled).toBe(true);
    });

    test('should handle unknown filters gracefully', () => {
      const mockReq = {
        query: {
          startPublic: 'true',
          unknownFilter: 'true',
        },
      } as unknown as Request;
      
      const mockRes = {} as Response;
      let nextCalled = false;
      const mockNext: NextFunction = () => { nextCalled = true; };

      handleFilters(mockReq, mockRes, mockNext);

      expect(mockReq.filters).toBeDefined();
      expect(mockReq.filters?.startPublic).toBe(true);
      // Unknown filters are ignored, not included in result
      expect(mockReq.activeFilters).toEqual(['startPublic']);
      expect(nextCalled).toBe(true);
    });
  });

  describe('handlePredicates', () => {
    test('should attach predicates based on active filters', () => {
      const mockReq = {
        activeFilters: ['startPublic', 'hasVulnerability'],
      } as unknown as Request;
      
      const mockRes = {} as Response;
      let nextCalled = false;
      const mockNext: NextFunction = () => { nextCalled = true; };

      handlePredicates(mockReq, mockRes, mockNext);

      expect(mockReq.predicates).toBeDefined();
      expect(mockReq.predicates?.length).toBe(2);
      expect(nextCalled).toBe(true);
    });

    test('should handle empty active filters', () => {
      const mockReq = {
        activeFilters: [],
      } as unknown as Request;
      
      const mockRes = {} as Response;
      let nextCalled = false;
      const mockNext: NextFunction = () => { nextCalled = true; };

      handlePredicates(mockReq, mockRes, mockNext);

      expect(mockReq.predicates).toBeDefined();
      expect(mockReq.predicates?.length).toBe(0);
      expect(nextCalled).toBe(true);
    });

    test('should ignore unknown filter names', () => {
      const mockReq = {
        activeFilters: ['startPublic', 'unknownFilter', 'hasVulnerability'],
      } as unknown as Request;
      
      const mockRes = {} as Response;
      let nextCalled = false;
      const mockNext: NextFunction = () => { nextCalled = true; };

      handlePredicates(mockReq, mockRes, mockNext);

      expect(mockReq.predicates).toBeDefined();
      // Should only get predicates for known filters
      expect(mockReq.predicates?.length).toBe(2);
      expect(nextCalled).toBe(true);
    });
  });
});

