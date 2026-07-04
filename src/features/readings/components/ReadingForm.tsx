import { useState, type FormEvent } from 'react';
import type { BloodSugarReading, MealContext } from '../types';

type ReadingFormProps = {
  onAddReading: (reading: BloodSugarReading) => Promise<boolean> | boolean;
};

type ReadingFormValues = {
  glucoseValue: string;
  dateTime: string;
  mealContext: MealContext;
  foodTags: string;
  notes: string;
};

type ReadingFormErrors = {
  glucoseValue?: string;
  dateTime?: string;
  notes?: string;
};

const initialFormValues: ReadingFormValues = {
  glucoseValue: '',
  dateTime: '',
  mealContext: 'fasting',
  foodTags: '',
  notes: '',
};

function parseFoodTags(foodTags: string) {
  const parsedTags = foodTags
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);

  return parsedTags.length > 0 ? parsedTags : undefined;
}

function validateReadingForm(values: ReadingFormValues) {
  const errors: ReadingFormErrors = {};
  const glucoseNumber = Number(values.glucoseValue);

  if (!values.glucoseValue) {
    errors.glucoseValue = 'Enter a glucose value.';
  } else if (!Number.isFinite(glucoseNumber)) {
    errors.glucoseValue = 'Glucose value must be a number.';
  } else if (glucoseNumber < 40 || glucoseNumber > 400) {
    errors.glucoseValue = 'Enter a value between 40 and 400 mg/dL.';
  }

  if (!values.dateTime) {
    errors.dateTime = 'Choose the date and time for this reading.';
  }

  if (values.notes.length > 140) {
    errors.notes = 'Notes must be 140 characters or fewer.';
  }

  return errors;
}

export function ReadingForm({ onAddReading }: ReadingFormProps) {
  const [formValues, setFormValues] = useState<ReadingFormValues>(initialFormValues);
  const [errors, setErrors] = useState<ReadingFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateReadingForm(formValues);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const newReading: BloodSugarReading = {
      id: crypto.randomUUID(),
      glucoseValue: Number(formValues.glucoseValue),
      dateTime: formValues.dateTime,
      mealContext: formValues.mealContext,
      foodTags:
        formValues.mealContext === 'after meal'
          ? parseFoodTags(formValues.foodTags)
          : undefined,
      notes: formValues.notes.trim() || undefined,
    };

    setIsSubmitting(true);
    const wasSaved = await onAddReading(newReading);
    setIsSubmitting(false);

    if (wasSaved) {
      setFormValues(initialFormValues);
    }
  }

  return (
    <section className="form-section" aria-labelledby="form-title">
      <form className="reading-form" onSubmit={handleSubmit} noValidate>
        <div className="quick-log-header">
          <p className="eyebrow">LOG READING</p>
          <h2 id="form-title">New Glucose Entry</h2>
          <p>Add a reading with meal context, notes, and food tags.</p>
        </div>

        <div className="form-grid">
          <label className="form-field">
            <span>Glucose Value</span>
            <input
              type="number"
              inputMode="numeric"
              min="40"
              max="400"
              placeholder="110"
              value={formValues.glucoseValue}
              onChange={(event) =>
                setFormValues({
                  ...formValues,
                  glucoseValue: event.target.value,
                })
              }
              aria-describedby={errors.glucoseValue ? 'glucose-error' : undefined}
            />
            {errors.glucoseValue ? (
              <span className="field-error" id="glucose-error">
                {errors.glucoseValue}
              </span>
            ) : null}
          </label>

          <label className="form-field">
            <span>Date and Time</span>
            <input
              type="datetime-local"
              value={formValues.dateTime}
              onChange={(event) =>
                setFormValues({
                  ...formValues,
                  dateTime: event.target.value,
                })
              }
              aria-describedby={errors.dateTime ? 'date-time-error' : undefined}
            />
            {errors.dateTime ? (
              <span className="field-error" id="date-time-error">
                {errors.dateTime}
              </span>
            ) : null}
          </label>

          <label className="form-field">
            <span>Meal Context</span>
            <select
              value={formValues.mealContext}
              onChange={(event) =>
                setFormValues({
                  ...formValues,
                  mealContext: event.target.value as MealContext,
                  foodTags:
                    event.target.value === 'after meal' ? formValues.foodTags : '',
                })
              }
            >
              <option value="fasting">Fasting</option>
              <option value="before meal">Before Meal</option>
              <option value="after meal">After Meal</option>
              <option value="bedtime">Bedtime</option>
            </select>
          </label>

          {formValues.mealContext === 'after meal' ? (
            <label className="form-field form-field--wide">
              <span>Food Tags</span>
              <input
                type="text"
                placeholder="pasta, chicken, salad"
                value={formValues.foodTags}
                onChange={(event) =>
                  setFormValues({
                    ...formValues,
                    foodTags: event.target.value,
                  })
                }
              />
            </label>
          ) : null}

          <label className="form-field form-field--wide">
            <span>Notes</span>
            <textarea
              rows={3}
              placeholder="Optional note"
              value={formValues.notes}
              onChange={(event) =>
                setFormValues({
                  ...formValues,
                  notes: event.target.value,
                })
              }
              aria-describedby={errors.notes ? 'notes-error' : undefined}
            />
            {errors.notes ? (
              <span className="field-error" id="notes-error">
                {errors.notes}
              </span>
            ) : null}
          </label>
        </div>

        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Add Reading'}
        </button>
      </form>
    </section>
  );
}
