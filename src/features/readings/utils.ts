import type { BloodSugarReading, MealContext } from './types';

export type MealContextFilter = MealContext | 'all';
export type DateRangeFilter = 'all' | 'last7' | 'last30';
export type ReadingSortOption =
  | 'newest'
  | 'oldest'
  | 'highest-glucose'
  | 'lowest-glucose';

export type ReadingFilters = {
  mealContext: MealContextFilter;
  foodTag: string;
  dateRange: DateRangeFilter;
  sortBy: ReadingSortOption;
};

export const defaultReadingFilters: ReadingFilters = {
  mealContext: 'all',
  foodTag: 'all',
  dateRange: 'all',
  sortBy: 'newest',
};

function getDateRangeStart(dateRange: DateRangeFilter) {
  if (dateRange === 'all') {
    return null;
  }

  const daysToSubtract = dateRange === 'last7' ? 7 : 30;
  const startDate = new Date();

  startDate.setHours(0, 0, 0, 0);
  startDate.setDate(startDate.getDate() - daysToSubtract);

  return startDate;
}

export function getAvailableFoodTags(readings: BloodSugarReading[]) {
  const foodTags = readings.flatMap((reading) => reading.foodTags ?? []);
  return Array.from(new Set(foodTags)).sort();
}

export function getFilteredAndSortedReadings(
  readings: BloodSugarReading[],
  filters: ReadingFilters,
) {
  const dateRangeStart = getDateRangeStart(filters.dateRange);

  const filteredReadings = readings.filter((reading) => {
    const matchesMealContext =
      filters.mealContext === 'all' || reading.mealContext === filters.mealContext;
    const matchesFoodTag =
      filters.foodTag === 'all' || reading.foodTags?.includes(filters.foodTag);
    const matchesDateRange =
      !dateRangeStart || new Date(reading.dateTime) >= dateRangeStart;

    return matchesMealContext && matchesFoodTag && matchesDateRange;
  });

  return [...filteredReadings].sort((firstReading, secondReading) => {
    if (filters.sortBy === 'oldest') {
      return (
        new Date(firstReading.dateTime).getTime() -
        new Date(secondReading.dateTime).getTime()
      );
    }

    if (filters.sortBy === 'highest-glucose') {
      return secondReading.glucoseValue - firstReading.glucoseValue;
    }

    if (filters.sortBy === 'lowest-glucose') {
      return firstReading.glucoseValue - secondReading.glucoseValue;
    }

    return (
      new Date(secondReading.dateTime).getTime() -
      new Date(firstReading.dateTime).getTime()
    );
  });
}
