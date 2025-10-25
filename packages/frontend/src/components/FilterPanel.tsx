import React, { useState, useEffect } from 'react';
import type { FilterDefinition } from '../api/client';
import { fetchFilters } from '../api/client';

interface FilterPanelProps {
  filters: Record<string, boolean>;
  onFilterChange: (filterName: string, value: boolean) => void;
}

export function FilterPanel({ filters, onFilterChange }: FilterPanelProps) {
  const [filterDefinitions, setFilterDefinitions] = useState<FilterDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchFilters()
      .then((filters) => setFilterDefinitions(filters))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      // Use capture phase to ensure we catch all clicks
      document.addEventListener('mousedown', handleClickOutside, true);
      document.addEventListener('click', handleClickOutside, true);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('click', handleClickOutside, true);
    };
  }, [isDropdownOpen]);

  const activeFilters = filterDefinitions.filter(
    (filterDef) => filters[filterDef.name]
  );

  const availableFilters = filterDefinitions.filter(
    (filterDef) => !filters[filterDef.name]
  );

  const handleAddFilter = (filterName: string) => {
    onFilterChange(filterName, true);
    setIsDropdownOpen(false);
  };

  const handleRemoveFilter = (filterName: string) => {
    onFilterChange(filterName, false);
  };

  if (loading) {
    return <div className="filter-panel loading">Loading filters...</div>;
  }

  return (
    <div className="filter-panel">
      <h3>Filters</h3>
      
      {/* Dropdown for adding filters */}
      <div className="filter-dropdown-container" ref={dropdownRef}>
        <button
          className="filter-dropdown-button"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          disabled={availableFilters.length === 0}
        >
          {availableFilters.length === 0 ? 'All filters applied' : '+ Add Filter'}
        </button>

        {isDropdownOpen && availableFilters.length > 0 && (
          <div className="filter-dropdown-menu">
            {availableFilters.map((filterDef) => (
              <div
                key={filterDef.name}
                className="filter-dropdown-item"
                onClick={() => handleAddFilter(filterDef.name)}
              >
                <div className="filter-dropdown-name">
                  {formatFilterName(filterDef.name)}
                </div>
                <div className="filter-dropdown-description">
                  {filterDef.description}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active filters displayed as removable tags */}
      {activeFilters.length > 0 && (
        <div className="active-filters">
          <div className="active-filters-label">Active Filters:</div>
          <div className="filter-tags">
            {activeFilters.map((filterDef) => (
              <div key={filterDef.name} className="filter-tag">
                <span className="filter-tag-name">
                  {formatFilterName(filterDef.name)}
                </span>
                <button
                  className="filter-tag-remove"
                  onClick={() => handleRemoveFilter(filterDef.name)}
                  aria-label={`Remove ${filterDef.name} filter`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function formatFilterName(name: string): string {
  // Convert camelCase to Title Case
  return name
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

