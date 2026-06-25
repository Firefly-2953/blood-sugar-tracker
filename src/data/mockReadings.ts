import type { BloodSugarReading } from '../features/readings/types';

export const mockReadings: BloodSugarReading[] = [
  {
    id: 'reading-001',
    glucoseValue: 94,
    dateTime: '2026-06-17T07:20:00',
    mealContext: 'fasting',
    notes: 'Morning check before breakfast.',
  },
  {
    id: 'reading-002',
    glucoseValue: 128,
    dateTime: '2026-06-17T12:45:00',
    mealContext: 'after meal',
    notes: 'Two hours after lunch.',
    foodTags: ['rice', 'chicken', 'coffee'],
  },
  {
    id: 'reading-003',
    glucoseValue: 102,
    dateTime: '2026-06-18T07:10:00',
    mealContext: 'fasting',
  },
  {
    id: 'reading-004',
    glucoseValue: 116,
    dateTime: '2026-06-18T18:05:00',
    mealContext: 'before meal',
    notes: 'Before dinner.',
  },
  {
    id: 'reading-005',
    glucoseValue: 142,
    dateTime: '2026-06-18T20:15:00',
    mealContext: 'after meal',
    foodTags: ['pasta', 'salad', 'dessert'],
  },
  {
    id: 'reading-006',
    glucoseValue: 108,
    dateTime: '2026-06-19T22:30:00',
    mealContext: 'bedtime',
    notes: 'Light snack in the evening.',
  },
  {
    id: 'reading-007',
    glucoseValue: 89,
    dateTime: '2026-06-20T07:35:00',
    mealContext: 'fasting',
  },
  {
    id: 'reading-008',
    glucoseValue: 121,
    dateTime: '2026-06-20T11:50:00',
    mealContext: 'before meal',
  },
  {
    id: 'reading-009',
    glucoseValue: 136,
    dateTime: '2026-06-20T14:10:00',
    mealContext: 'after meal',
    notes: 'After a higher-carb lunch.',
    foodTags: ['oatmeal', 'coffee'],
  },
];
