import type { BloodSugarReading } from '../../readings/types';
import { getFoodTagInsights } from '../utils';

type FoodTagInsightsProps = {
  readings: BloodSugarReading[];
};

export function FoodTagInsights({ readings }: FoodTagInsightsProps) {
  const foodTagInsights = getFoodTagInsights(readings).slice(0, 6);

  return (
    <section className="insight-card" aria-labelledby="food-insights-title">
      <div className="section-heading">
        <p className="eyebrow">After meal</p>
        <h2 id="food-insights-title">Food Tag Insights</h2>
      </div>

      {foodTagInsights.length > 0 ? (
        <div className="food-insight-list">
          {foodTagInsights.map((insight) => (
            <div className="food-insight" key={insight.tag}>
              <div>
                <strong>{insight.tag}</strong>
                <span>{insight.count} logged</span>
              </div>
              <p>{insight.averageGlucose} mg/dL avg</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty-insight">Add food tags to after-meal readings.</p>
      )}
    </section>
  );
}
