import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BloodSugarReading } from '../../readings/types';
import { formatTrendAxisTick, getTrendPoints, type TrendPoint } from '../utils';

type GlucoseTrendChartProps = {
  readings: BloodSugarReading[];
};

type TrendTooltipProps = {
  active?: boolean;
  payload?: { payload: TrendPoint }[];
};

function TrendTooltip({ active, payload }: TrendTooltipProps) {
  const trendPoint = payload?.[0]?.payload;

  if (!active || !trendPoint) {
    return null;
  }

  return (
    <div className="chart-tooltip">
      <strong>{trendPoint.glucoseValue} mg/dL</strong>
      <span>{trendPoint.tooltipDateTime}</span>
      <span>{trendPoint.mealContextLabel}</span>
    </div>
  );
}

export function GlucoseTrendChart({ readings }: GlucoseTrendChartProps) {
  const trendPoints = getTrendPoints(readings);

  return (
    <section className="insight-card" aria-labelledby="trend-title">
      <div className="section-heading">
        <p className="eyebrow">{trendPoints.length} readings</p>
        <h2 id="trend-title">Glucose Trend</h2>
      </div>

      {trendPoints.length > 0 ? (
        <div className="chart-frame">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={trendPoints}
              margin={{ top: 14, right: 22, bottom: 18, left: -12 }}
            >
              <CartesianGrid
                stroke="var(--chart-grid)"
                strokeDasharray="4 8"
                vertical={false}
              />
              <XAxis
                dataKey="timestamp"
                type="number"
                domain={['dataMin', 'dataMax']}
                tickFormatter={(timestamp) => formatTrendAxisTick(Number(timestamp))}
                tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 800 }}
                tickLine={false}
                axisLine={false}
                minTickGap={24}
                padding={{ left: 16, right: 16 }}
              />
              <YAxis
                tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 800 }}
                tickLine={false}
                axisLine={false}
                width={42}
                domain={['dataMin - 10', 'dataMax + 10']}
              />
              <Tooltip
                content={<TrendTooltip />}
                allowEscapeViewBox={{ x: false, y: true }}
                wrapperStyle={{ outline: 'none' }}
                labelFormatter={(timestamp) =>
                  trendPoints.find((point) => point.timestamp === timestamp)
                    ?.axisLabel ?? ''
                }
              />
              <Line
                type="monotone"
                dataKey="glucoseValue"
                stroke="var(--chart-line)"
                strokeWidth={3}
                dot={{
                  r: 4,
                  fill: 'var(--surface)',
                  stroke: 'var(--chart-line)',
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 7,
                  fill: 'var(--chart-line)',
                  stroke: 'var(--surface)',
                  strokeWidth: 3,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="empty-insight">No readings match the current filters.</p>
      )}
    </section>
  );
}
