export type MealContext = 'fasting' | 'before meal' | 'after meal' | 'bedtime';

export interface BloodSugarReading {
  id: string;
  glucoseValue: number;
  dateTime: string;
  mealContext: MealContext;
  notes?: string;
  foodTags?: string[];
}
