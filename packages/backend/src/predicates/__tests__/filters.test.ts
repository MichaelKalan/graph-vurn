import { startPublicFilter, hasVulnerabilityFilter, endSinkFilter } from '../filters.js';
import { loadGraph } from '../../graph/loader.js';
import type { Path } from '../../graph/types.js';

describe('Predicate Filters', () => {
  const graph = loadGraph();

  test('startPublicFilter should accept paths starting from public nodes', () => {
    const pathFromPublic: Path = ['frontend', 'admin-basic-info-service'];
    const pathNotPublic: Path = ['auth-service', 'prod-postgresdb'];
    
    expect(startPublicFilter(pathFromPublic, graph)).toBe(true);
    expect(startPublicFilter(pathNotPublic, graph)).toBe(false);
  });

  test('hasVulnerabilityFilter should accept paths with vulnerable nodes', () => {
    const pathWithVuln: Path = ['user-service', 'auth-service'];
    const pathNoVuln: Path = ['frontend', 'admin-basic-info-service'];
    
    expect(hasVulnerabilityFilter(pathWithVuln, graph)).toBe(true);
    expect(hasVulnerabilityFilter(pathNoVuln, graph)).toBe(false);
  });

  test('endSinkFilter should accept paths ending at sink nodes', () => {
    const pathToSink: Path = ['auth-service', 'prod-postgresdb'];
    const pathNotSink: Path = ['auth-service', 'verification-code-service'];
    
    expect(endSinkFilter(pathToSink, graph)).toBe(true);
    expect(endSinkFilter(pathNotSink, graph)).toBe(false);
  });
});

