import { StartPublicFilter, HasVulnerabilityFilter, EndSinkFilter } from '../filters/index.js';
import { loadGraph } from '../../graph/loader.js';
import type { Path } from '../../types/index.js';

describe('Predicate Filters', () => {
  const graph = loadGraph();

  test('StartPublicFilter should accept paths starting from public nodes', () => {
    const pathFromPublic: Path = ['frontend', 'admin-basic-info-service'];
    const pathNotPublic: Path = ['auth-service', 'prod-postgresdb'];
    
    expect(StartPublicFilter.predicate(pathFromPublic, graph)).toBe(true);
    expect(StartPublicFilter.predicate(pathNotPublic, graph)).toBe(false);
  });

  test('HasVulnerabilityFilter should accept paths with vulnerable nodes', () => {
    const pathWithVuln: Path = ['user-service', 'auth-service'];
    const pathNoVuln: Path = ['frontend', 'admin-basic-info-service'];
    
    expect(HasVulnerabilityFilter.predicate(pathWithVuln, graph)).toBe(true);
    expect(HasVulnerabilityFilter.predicate(pathNoVuln, graph)).toBe(false);
  });

  test('EndSinkFilter should accept paths ending at sink nodes', () => {
    const pathToSink: Path = ['auth-service', 'prod-postgresdb'];
    const pathNotSink: Path = ['auth-service', 'verification-code-service'];
    
    expect(EndSinkFilter.predicate(pathToSink, graph)).toBe(true);
    expect(EndSinkFilter.predicate(pathNotSink, graph)).toBe(false);
  });
});


