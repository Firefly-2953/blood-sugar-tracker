import { useEffect, useState, type TouchEvent } from 'react';
import { Filter, X } from 'lucide-react';
import {
  defaultReadingFilters,
  type ReadingFilters,
} from '../utils';

type ReadingControlsProps = {
  filters: ReadingFilters;
  foodTagOptions: string[];
  onFiltersChange: (filters: ReadingFilters) => void;
};

type FilterChip = {
  id: keyof ReadingFilters;
  label: string;
};

const mealContextLabels: Record<ReadingFilters['mealContext'], string> = {
  all: 'All Contexts',
  fasting: 'Fasting',
  'before meal': 'Before Meal',
  'after meal': 'After Meal',
  bedtime: 'Bedtime',
};

const dateRangeLabels: Record<ReadingFilters['dateRange'], string> = {
  all: 'All Time',
  last7: 'Last 7 Days',
  last30: 'Last 30 Days',
};

const sortLabels: Record<ReadingFilters['sortBy'], string> = {
  newest: 'Newest First',
  oldest: 'Oldest First',
  'highest-glucose': 'Highest Glucose',
  'lowest-glucose': 'Lowest Glucose',
};

function getActiveFilterChips(filters: ReadingFilters): FilterChip[] {
  const chips: FilterChip[] = [];

  if (filters.mealContext !== defaultReadingFilters.mealContext) {
    chips.push({
      id: 'mealContext',
      label: mealContextLabels[filters.mealContext],
    });
  }

  if (filters.foodTag !== defaultReadingFilters.foodTag) {
    chips.push({
      id: 'foodTag',
      label: filters.foodTag,
    });
  }

  if (filters.dateRange !== defaultReadingFilters.dateRange) {
    chips.push({
      id: 'dateRange',
      label: dateRangeLabels[filters.dateRange],
    });
  }

  if (filters.sortBy !== defaultReadingFilters.sortBy) {
    chips.push({
      id: 'sortBy',
      label: sortLabels[filters.sortBy],
    });
  }

  return chips;
}

export function ReadingControls({
  filters,
  foodTagOptions,
  onFiltersChange,
}: ReadingControlsProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState(filters);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const activeChips = getActiveFilterChips(filters);

  useEffect(() => {
    if (isSheetOpen) {
      setDraftFilters(filters);
    }
  }, [filters, isSheetOpen]);

  function handleApplyFilters() {
    onFiltersChange(draftFilters);
    setIsSheetOpen(false);
  }

  function handleResetFilters() {
    setDraftFilters(defaultReadingFilters);
    onFiltersChange(defaultReadingFilters);
    setIsSheetOpen(false);
  }

  function handleRemoveChip(filterName: keyof ReadingFilters) {
    onFiltersChange({
      ...filters,
      [filterName]: defaultReadingFilters[filterName],
    });
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    setTouchStartY(event.touches[0].clientY);
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (touchStartY === null) {
      return;
    }

    const touchEndY = event.changedTouches[0].clientY;

    if (touchEndY - touchStartY > 60) {
      setIsSheetOpen(false);
    }

    setTouchStartY(null);
  }

  return (
    <section className="history-controls" aria-labelledby="history-title">
      <div className="history-title-row">
        <h2 id="history-title">History</h2>
        <button
          className="filter-button"
          type="button"
          onClick={() => setIsSheetOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isSheetOpen}
        >
          <Filter aria-hidden="true" size={16} />
          <span>Filter</span>
          {activeChips.length > 0 ? <strong>({activeChips.length})</strong> : null}
        </button>
      </div>

      {activeChips.length > 0 ? (
        <div className="active-filter-chips" aria-label="Active filters">
          {activeChips.map((chip) => (
            <button
              className="active-filter-chip"
              type="button"
              key={chip.id}
              onClick={() => handleRemoveChip(chip.id)}
            >
              <span>{chip.label}</span>
              <X aria-hidden="true" size={13} />
            </button>
          ))}
        </div>
      ) : null}

      {isSheetOpen ? (
        <div
          className="filter-sheet-backdrop"
          role="presentation"
          onClick={() => setIsSheetOpen(false)}
        >
          <div
            className="filter-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="filter-sheet-title"
            onClick={(event) => event.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="filter-sheet__handle" aria-hidden="true" />
            <div className="filter-sheet__header">
              <div>
                <p className="eyebrow">Refine timeline</p>
                <h2 id="filter-sheet-title">Filters & Sorting</h2>
              </div>
              <button
                className="icon-button"
                type="button"
                onClick={() => setIsSheetOpen(false)}
                aria-label="Close filters"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </div>

            <div className="controls-grid">
              <label className="form-field">
                <span>Meal Context</span>
                <select
                  value={draftFilters.mealContext}
                  onChange={(event) =>
                    setDraftFilters({
                      ...draftFilters,
                      mealContext: event.target
                        .value as ReadingFilters['mealContext'],
                    })
                  }
                >
                  <option value="all">All contexts</option>
                  <option value="fasting">Fasting</option>
                  <option value="before meal">Before Meal</option>
                  <option value="after meal">After Meal</option>
                  <option value="bedtime">Bedtime</option>
                </select>
              </label>

              <label className="form-field">
                <span>Food Tag</span>
                <select
                  value={draftFilters.foodTag}
                  onChange={(event) =>
                    setDraftFilters({
                      ...draftFilters,
                      foodTag: event.target.value,
                    })
                  }
                >
                  <option value="all">All tags</option>
                  {foodTagOptions.map((foodTag) => (
                    <option value={foodTag} key={foodTag}>
                      {foodTag}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>Date Range</span>
                <select
                  value={draftFilters.dateRange}
                  onChange={(event) =>
                    setDraftFilters({
                      ...draftFilters,
                      dateRange: event.target.value as ReadingFilters['dateRange'],
                    })
                  }
                >
                  <option value="all">All time</option>
                  <option value="last7">Last 7 days</option>
                  <option value="last30">Last 30 days</option>
                </select>
              </label>

              <label className="form-field">
                <span>Sort By</span>
                <select
                  value={draftFilters.sortBy}
                  onChange={(event) =>
                    setDraftFilters({
                      ...draftFilters,
                      sortBy: event.target.value as ReadingFilters['sortBy'],
                    })
                  }
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="highest-glucose">Highest glucose</option>
                  <option value="lowest-glucose">Lowest glucose</option>
                </select>
              </label>
            </div>

            <div className="filter-sheet__actions">
              <button
                className="secondary-button"
                type="button"
                onClick={handleResetFilters}
              >
                Reset Filters
              </button>
              <button
                className="primary-button"
                type="button"
                onClick={handleApplyFilters}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
