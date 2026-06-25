import type { BloodSugarReading, MealContext } from '../readings/types';

export type TrendPoint = {
  timestamp: number;
  axisLabel: string;
  tooltipDateTime: string;
  mealContextLabel: string;
  glucoseValue: number;
};

export type MealContextAverage = {
  mealContext: MealContext;
  averageGlucose: number;
  count: number;
};

export type FoodTagInsight = {
  tag: string;
  count: number;
  averageGlucose: number;
};

const shortDateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const compactTimeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
});

const fullDateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const mealContextOrder: MealContext[] = [
  'fasting',
  'before meal',
  'after meal',
  'bedtime',
];

export function formatMealContext(mealContext: MealContext) {
  return mealContext
    .split(' ')
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ');
}

export function getReadingsOldestFirst(readings: BloodSugarReading[]) {
  return [...readings].sort(
    (firstReading, secondReading) =>
      new Date(firstReading.dateTime).getTime() -
      new Date(secondReading.dateTime).getTime(),
  );
}

export function getTrendPoints(readings: BloodSugarReading[]): TrendPoint[] {
  return getReadingsOldestFirst(readings).map((reading) => {
    const readingDate = new Date(reading.dateTime);

    return {
      timestamp: readingDate.getTime(),
      axisLabel: shortDateTimeFormatter.format(readingDate),
      tooltipDateTime: fullDateTimeFormatter.format(readingDate),
      mealContextLabel: formatMealContext(reading.mealContext),
      glucoseValue: reading.glucoseValue,
    };
  });
}

export function formatTrendAxisTick(timestamp: number) {
  return compactTimeFormatter
    .format(new Date(timestamp))
    .replace(' AM', 'a')
    .replace(' PM', 'p');
}

export function getAverageGlucose(readings: BloodSugarReading[]) {
  if (readings.length === 0) {
    return 0;
  }

  const total = readings.reduce((sum, reading) => sum + reading.glucoseValue, 0);
  return Math.round(total / readings.length);
}

export function getMealContextAverages(
  readings: BloodSugarReading[],
): MealContextAverage[] {
  return mealContextOrder
    .map((mealContext) => {
      const matchingReadings = readings.filter(
        (reading) => reading.mealContext === mealContext,
      );

      return {
        mealContext,
        averageGlucose: getAverageGlucose(matchingReadings),
        count: matchingReadings.length,
      };
    })
    .filter((average) => average.count > 0);
}

export function getFoodTagInsights(
  readings: BloodSugarReading[],
): FoodTagInsight[] {
  const tagStats = readings.reduce<Record<string, { count: number; total: number }>>(
    (stats, reading) => {
      if (reading.mealContext !== 'after meal' || !reading.foodTags) {
        return stats;
      }

      reading.foodTags.forEach((tag) => {
        const currentStats = stats[tag] ?? { count: 0, total: 0 };

        stats[tag] = {
          count: currentStats.count + 1,
          total: currentStats.total + reading.glucoseValue,
        };
      });

      return stats;
    },
    {},
  );

  return Object.entries(tagStats)
    .map(([tag, stats]) => ({
      tag,
      count: stats.count,
      averageGlucose: Math.round(stats.total / stats.count),
    }))
    .sort((firstTag, secondTag) => {
      if (secondTag.count !== firstTag.count) {
        return secondTag.count - firstTag.count;
      }

      return secondTag.averageGlucose - firstTag.averageGlucose;
    });
}
