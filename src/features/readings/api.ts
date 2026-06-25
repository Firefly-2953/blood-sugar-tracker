import { supabase } from '../../lib/supabase';
import type { BloodSugarReading, MealContext } from './types';

type ReadingRow = {
  id: string;
  glucose_value: number;
  measured_at: string;
  meal_context: MealContext;
  notes: string | null;
  reading_food_tags?: {
    food_tags:
      | {
          name: string;
        }
      | {
          name: string;
        }[]
      | null;
  }[];
};

function toLocalDateTimeValue(dateTime: string) {
  const date = new Date(dateTime);
  const timezoneOffset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

function mapReadingRow(row: ReadingRow): BloodSugarReading {
  const foodTags = row.reading_food_tags
    ?.map((tagLink) => {
      if (Array.isArray(tagLink.food_tags)) {
        return tagLink.food_tags[0]?.name;
      }

      return tagLink.food_tags?.name;
    })
    .filter((tagName): tagName is string => Boolean(tagName));

  return {
    id: row.id,
    glucoseValue: row.glucose_value,
    dateTime: toLocalDateTimeValue(row.measured_at),
    mealContext: row.meal_context,
    notes: row.notes ?? undefined,
    foodTags: foodTags && foodTags.length > 0 ? foodTags : undefined,
  };
}

async function saveFoodTags(
  userId: string,
  readingId: string,
  foodTags: string[] | undefined,
) {
  const { error: deleteError } = await supabase
    .from('reading_food_tags')
    .delete()
    .eq('reading_id', readingId);

  if (deleteError) {
    throw deleteError;
  }

  if (!foodTags || foodTags.length === 0) {
    return;
  }

  const uniqueFoodTags = Array.from(new Set(foodTags));

  const { data: savedTags, error: tagError } = await supabase
    .from('food_tags')
    .upsert(
      uniqueFoodTags.map((name) => ({
        user_id: userId,
        name,
      })),
      { onConflict: 'user_id,name' },
    )
    .select('id');

  if (tagError) {
    throw tagError;
  }

  const { error: linkError } = await supabase.from('reading_food_tags').insert(
    savedTags.map((tag) => ({
      reading_id: readingId,
      food_tag_id: tag.id,
    })),
  );

  if (linkError) {
    throw linkError;
  }
}

export async function fetchReadings(userId: string) {
  const { data, error } = await supabase
    .from('readings')
    .select(
      `
        id,
        glucose_value,
        measured_at,
        meal_context,
        notes,
        reading_food_tags (
          food_tags (
            name
          )
        )
      `,
    )
    .eq('user_id', userId)
    .order('measured_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data as unknown as ReadingRow[]).map(mapReadingRow);
}

export async function createReading(userId: string, reading: BloodSugarReading) {
  const { data, error } = await supabase
    .from('readings')
    .insert({
      user_id: userId,
      glucose_value: reading.glucoseValue,
      measured_at: new Date(reading.dateTime).toISOString(),
      meal_context: reading.mealContext,
      notes: reading.notes ?? null,
    })
    .select('id, glucose_value, measured_at, meal_context, notes')
    .single();

  if (error) {
    throw error;
  }

  await saveFoodTags(userId, data.id, reading.foodTags);

  return {
    ...mapReadingRow(data as ReadingRow),
    foodTags: reading.foodTags,
  };
}

export async function updateReading(userId: string, reading: BloodSugarReading) {
  const { data, error } = await supabase
    .from('readings')
    .update({
      glucose_value: reading.glucoseValue,
      measured_at: new Date(reading.dateTime).toISOString(),
      meal_context: reading.mealContext,
      notes: reading.notes ?? null,
    })
    .eq('id', reading.id)
    .eq('user_id', userId)
    .select('id, glucose_value, measured_at, meal_context, notes')
    .single();

  if (error) {
    throw error;
  }

  await saveFoodTags(userId, reading.id, reading.foodTags);

  return {
    ...mapReadingRow(data as ReadingRow),
    foodTags: reading.foodTags,
  };
}

export async function deleteReading(readingId: string) {
  const { error } = await supabase.from('readings').delete().eq('id', readingId);

  if (error) {
    throw error;
  }
}
