import { useState, type FormEvent } from 'react';
import type { BloodSugarReading } from '../types';

type ReadingCardProps = {
  reading: BloodSugarReading;
  onDeleteReading: (readingId: string) => Promise<void> | void;
  onUpdateReading: (reading: BloodSugarReading) => Promise<boolean> | boolean;
};

type EditFormValues = {
  glucoseValue: string;
  dateTime: string;
  mealContext: BloodSugarReading['mealContext'];
  foodTags: string;
  notes: string;
};

type EditFormErrors = {
  glucoseValue?: string;
  dateTime?: string;
};

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
});

function formatMealContext(mealContext: BloodSugarReading['mealContext']) {
  return mealContext
    .split(' ')
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ');
}

function parseFoodTags(foodTags: string) {
  const parsedTags = foodTags
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);

  return parsedTags.length > 0 ? parsedTags : undefined;
}

function getInitialEditValues(reading: BloodSugarReading): EditFormValues {
  return {
    glucoseValue: String(reading.glucoseValue),
    dateTime: reading.dateTime,
    mealContext: reading.mealContext,
    foodTags: reading.foodTags?.join(', ') ?? '',
    notes: reading.notes ?? '',
  };
}

function validateEditForm(values: EditFormValues) {
  const errors: EditFormErrors = {};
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

  return errors;
}

export function ReadingCard({
  reading,
  onDeleteReading,
  onUpdateReading,
}: ReadingCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState<EditFormValues>(
    getInitialEditValues(reading),
  );
  const [errors, setErrors] = useState<EditFormErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const readingDate = new Date(reading.dateTime);

  function handleCancelEdit() {
    setIsEditing(false);
    setErrors({});
    setEditValues(getInitialEditValues(reading));
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationErrors = validateEditForm(editValues);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    const wasSaved = await onUpdateReading({
      ...reading,
      glucoseValue: Number(editValues.glucoseValue),
      dateTime: editValues.dateTime,
      mealContext: editValues.mealContext,
      foodTags:
        editValues.mealContext === 'after meal'
          ? parseFoodTags(editValues.foodTags)
          : undefined,
      notes: editValues.notes.trim() || undefined,
    });
    setIsSaving(false);

    if (wasSaved) {
      setIsEditing(false);
    }
  }

  async function handleDeleteReading() {
    setIsDeleting(true);
    await onDeleteReading(reading.id);
    setIsDeleting(false);
  }

  if (isEditing) {
    return (
      <article className="reading-card">
        <form className="edit-reading-form" onSubmit={handleEditSubmit} noValidate>
          <label className="form-field">
            <span>Glucose Value</span>
            <input
              type="number"
              inputMode="numeric"
              min="40"
              max="400"
              value={editValues.glucoseValue}
              onChange={(event) =>
                setEditValues({
                  ...editValues,
                  glucoseValue: event.target.value,
                })
              }
              aria-describedby={
                errors.glucoseValue ? `${reading.id}-glucose-error` : undefined
              }
            />
            {errors.glucoseValue ? (
              <span className="field-error" id={`${reading.id}-glucose-error`}>
                {errors.glucoseValue}
              </span>
            ) : null}
          </label>

          <label className="form-field">
            <span>Date and Time</span>
            <input
              type="datetime-local"
              value={editValues.dateTime}
              onChange={(event) =>
                setEditValues({
                  ...editValues,
                  dateTime: event.target.value,
                })
              }
              aria-describedby={
                errors.dateTime ? `${reading.id}-date-time-error` : undefined
              }
            />
            {errors.dateTime ? (
              <span className="field-error" id={`${reading.id}-date-time-error`}>
                {errors.dateTime}
              </span>
            ) : null}
          </label>

          <label className="form-field">
            <span>Meal Context</span>
            <select
              value={editValues.mealContext}
              onChange={(event) =>
                setEditValues({
                  ...editValues,
                  mealContext: event.target.value as BloodSugarReading['mealContext'],
                  foodTags:
                    event.target.value === 'after meal' ? editValues.foodTags : '',
                })
              }
            >
              <option value="fasting">Fasting</option>
              <option value="before meal">Before Meal</option>
              <option value="after meal">After Meal</option>
              <option value="bedtime">Bedtime</option>
            </select>
          </label>

          {editValues.mealContext === 'after meal' ? (
            <label className="form-field">
              <span>Food Tags</span>
              <input
                type="text"
                placeholder="pasta, chicken, salad"
                value={editValues.foodTags}
                onChange={(event) =>
                  setEditValues({
                    ...editValues,
                    foodTags: event.target.value,
                  })
                }
              />
            </label>
          ) : null}

          <label className="form-field">
            <span>Notes</span>
            <textarea
              rows={3}
              value={editValues.notes}
              onChange={(event) =>
                setEditValues({
                  ...editValues,
                  notes: event.target.value,
                })
              }
            />
          </label>

          <div className="card-actions">
            <button className="primary-button" type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save'}
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={handleCancelEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className="reading-card">
      <div className="reading-card__main">
        <div>
          <p className="reading-card__label">Glucose</p>
          <p className="reading-card__value">
            {reading.glucoseValue}
            <span> mg/dL</span>
          </p>
        </div>
        <span className="reading-card__badge">
          {formatMealContext(reading.mealContext)}
        </span>
      </div>

      <p className="reading-card__datetime">
        {dateFormatter.format(readingDate)} at {timeFormatter.format(readingDate)}
      </p>

      {reading.notes ? <p className="reading-card__notes">{reading.notes}</p> : null}

      {reading.foodTags && reading.foodTags.length > 0 ? (
        <div className="food-tags" aria-label="Food tags">
          {reading.foodTags.map((tag, index) => (
            <span className="food-tag" key={`${tag}-${index}`}>
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      <div className="card-actions">
        <button
          className="secondary-button"
          type="button"
          onClick={() => setIsEditing(true)}
        >
          Edit
        </button>
        <button
          className="danger-button"
          type="button"
          onClick={handleDeleteReading}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </article>
  );
}
