import type { BloodSugarReading } from '../types';
import { ReadingCard } from './ReadingCard';

type ReadingListProps = {
  readings: BloodSugarReading[];
  hasActiveFilters: boolean;
  onDeleteReading: (readingId: string) => Promise<void> | void;
  onUpdateReading: (reading: BloodSugarReading) => Promise<boolean> | boolean;
};

export function ReadingList({
  readings,
  hasActiveFilters,
  onDeleteReading,
  onUpdateReading,
}: ReadingListProps) {
  return (
    <section className="readings-section" aria-label="Reading history">
      {readings.length > 0 ? (
        <div className="readings-grid">
          {readings.map((reading) => (
            <ReadingCard
              key={reading.id}
              reading={reading}
              onDeleteReading={onDeleteReading}
              onUpdateReading={onUpdateReading}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <strong>No readings found</strong>
          <p>
            {hasActiveFilters
              ? 'Try changing your filters or sorting controls.'
              : 'Add your first reading to start tracking.'}
          </p>
        </div>
      )}
    </section>
  );
}
