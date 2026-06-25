import type { BloodSugarReading } from '../../readings/types';
import { formatMealContext, getMealContextAverages } from '../utils';

type MealContextInsightsProps = {
  readings: BloodSugarReading[];
};

export function MealContextInsights({ readings }: MealContextInsightsProps) {
  const mealContextAverages = getMealContextAverages(readings);

  return (
    <section className="insight-card" aria-labelledby="meal-insights-title">
      <div className="section-heading">
        <p className="eyebrow">By context</p>
        <h2 id="meal-insights-title">Average Glucose</h2>
      </div>

      {mealContextAverages.length > 0 ? (
        <div className="insight-list">
          {mealContextAverages.map((average) => (
            <div className="insight-row" key={average.mealContext}>
              <div>
                <strong>{formatMealContext(average.mealContext)}</strong>
                <span>{average.count} readings</span>
              </div>
              <p>{average.averageGlucose} mg/dL</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty-insight">No averages available for this filter.</p>
      )}
    </section>
  );
}
