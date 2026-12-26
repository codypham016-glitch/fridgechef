import { z } from 'zod';

import type { BodyDay } from '@/services/body-log';
import { formatDate, type DateKey } from '@/utils/dates';

/** People see ounces, pounds and inches or milliliters, kilos and centimeters. The database is metric. */
export type Measures = 'us' | 'metric';
export const measuresOf = (value: string): Measures => (value === 'metric' ? 'metric' : 'us');

const ML_PER_OZ = 29.5735;
const KG_PER_LB = 0.453592;
const CM_PER_INCH = 2.54;

/** A glass, in whole numbers of the unit someone uses. */
export const glassOf = (measures: Measures) => (measures === 'us' ? 237 : 250);

export const formatWater = (ml: number, measures: Measures) =>
  measures === 'us'
    ? `${Math.round(ml / ML_PER_OZ)} oz`
    : ml >= 1000
      ? `${Math.round(ml / 10) / 100} l`
      : `${ml} ml`;

/** What someone wants to drink in a day, in their unit. The limits are those of the database. */
export const waterGoalSchema = (measures: Measures) => {
  const [min, max] = measures === 'us' ? [8, 270] : [200, 8000];
  return z.object({
    water: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === '' || (/^\d+$/.test(value) && Number(value) >= min! && Number(value) <= max!),
        `Enter a number from ${min} to ${max!.toLocaleString('en-US')}, or leave it blank.`,
      ),
  });
};
export const waterGoalIn = (ml: number, measures: Measures) =>
  measures === 'us' ? Math.round(ml / ML_PER_OZ) : ml;
export const readWaterGoal = (value: string, measures: Measures): number | null =>
  value === '' ? null : Math.round(Number(value) * (measures === 'us' ? ML_PER_OZ : 1));

const tenth = (value: number) => Math.round(value * 10) / 10;
export const weightIn = (kg: number, measures: Measures) =>
  tenth(measures === 'us' ? kg / KG_PER_LB : kg);
export const waistIn = (cm: number, measures: Measures) =>
  tenth(measures === 'us' ? cm / CM_PER_INCH : cm);
export const weightUnit = (measures: Measures) => (measures === 'us' ? 'lb' : 'kg');
export const waistUnit = (measures: Measures) => (measures === 'us' ? 'in' : 'cm');

const decimal = z
  .string()
  .trim()
  .regex(/^(\d{1,4}([.,]\d{1,2})?)?$/, 'Enter a number, or leave it blank.');

export const measurementsSchema = (measures: Measures) => {
  const between = (value: string, factor: number, min: number, max: number) =>
    value === '' || (toMetric(value, factor)! >= min && toMetric(value, factor)! <= max);
  return z.object({
    weight: decimal.refine(
      (value) => between(value, measures === 'us' ? KG_PER_LB : 1, 20, 500),
      'Check that number.',
    ),
    waist: decimal.refine(
      (value) => between(value, measures === 'us' ? CM_PER_INCH : 1, 30, 300),
      'Check that number.',
    ),
  });
};

function toMetric(value: string, factor: number): number | null {
  return value === '' ? null : Math.round(Number(value.replace(',', '.')) * factor * 100) / 100;
}

export const readMeasurements = (
  values: { weight: string; waist: string },
  measures: Measures,
): Pick<BodyDay, 'weight_kg' | 'waist_cm'> => ({
  weight_kg: toMetric(values.weight, measures === 'us' ? KG_PER_LB : 1),
  waist_cm: toMetric(values.waist, measures === 'us' ? CM_PER_INCH : 1),
});

export type Weighed = { day: DateKey; kg: number };
export const weighedDays = (days: readonly BodyDay[]): Weighed[] =>
  days.flatMap(({ day, weight_kg }) => (weight_kg === null ? [] : [{ day, kg: weight_kg }]));

/** "2.4 lb less than on Nov 28". Says what is, never whether that is good or bad. */
export function describeWeightChange(
  weighed: readonly Weighed[],
  measures: Measures,
): string | null {
  const [first, last] = [weighed[0], weighed.at(-1)];
  if (!first || !last || first === last) return null;
  const change = tenth(weightIn(last.kg, measures) - weightIn(first.kg, measures));
  const since = `on ${formatDate(first.day, { month: 'short', day: 'numeric' })}`;
  if (change === 0) return `The same as ${since}`;
  return `${Math.abs(change)} ${weightUnit(measures)} ${change < 0 ? 'less' : 'more'} than ${since}`;
}

export const exerciseIdeas = ['Walk', 'Run', 'Bike', 'Weights', 'Swim', 'Yoga'];
export const exerciseSchema = z.object({
  title: z.string().trim().min(1, 'Say what you did.').max(80),
  minutes: z
    .string()
    .trim()
    .refine(
      (value) => /^\d{1,4}$/.test(value) && Number(value) >= 1 && Number(value) <= 1440,
      'Enter how many minutes it took.',
    ),
  calories: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || (/^\d{1,5}$/.test(value) && Number(value) <= 10_000),
      'Enter calories as a number, or leave it blank.',
    ),
});
