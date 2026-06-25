import { Activity, Clock3, Sigma } from 'lucide-react';
import type { BloodSugarReading } from '../../readings/types';
import { getAverageGlucose } from '../utils';

type DashboardSummaryProps = {
  readings: BloodSugarReading[];
};

function findLatestReading(readings: BloodSugarReading[]) {
  return readings.reduce<BloodSugarReading | undefined>((latest, reading) => {
    if (!latest) {
      return reading;
    }

    return new Date(reading.dateTime) > new Date(latest.dateTime) ? reading : latest;
  }, undefined);
}

export function DashboardSummary() {
  return (
    <section className="dashboard-card" aria-labelledby="dashboard-title">
      <div className="dashboard-card__header">
        <div>
          <p className="eyebrow">Health Log</p>
          <h1 id="dashboard-title">GlucoFlow</h1>
        </div>
        <p className="dashboard-card__subtitle">Smarter glucose insights.</p>
      </div>
    </section>
  );
}

export function DashboardStats({ readings }: DashboardSummaryProps) {
  const averageGlucose = getAverageGlucose(readings);
  const latestReading = findLatestReading(readings);

  return (
    <section className="summary-section" aria-labelledby="summary-title">
      <div className="section-heading">
        <p className="eyebrow">Today at a glance</p>
        <h2 id="summary-title">Summary</h2>
      </div>

      <div className="stats-grid" aria-label="Reading summary">
        <div className="stat-tile">
          <span>
            <Activity aria-hidden="true" size={15} />
            Total
          </span>
          <strong>{readings.length}</strong>
        </div>
        <div className="stat-tile">
          <span>
            <Sigma aria-hidden="true" size={15} />
            Average
          </span>
          <strong>{averageGlucose} mg/dL</strong>
        </div>
        <div className="stat-tile stat-tile--wide">
          <span>
            <Clock3 aria-hidden="true" size={15} />
            Latest
          </span>
          <strong>
            {latestReading ? `${latestReading.glucoseValue} mg/dL` : 'No readings'}
          </strong>
        </div>
      </div>
    </section>
  );
}
