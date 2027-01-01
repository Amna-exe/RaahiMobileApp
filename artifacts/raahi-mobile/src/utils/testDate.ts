function startOfDay(date: Date): Date {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
}

/** Whole calendar days from today to the test. Negative once it has passed. */
export function daysUntil(value: string, now: Date = new Date()): number {
  const difference = startOfDay(new Date(value)).getTime() - startOfDay(now).getTime();
  // Rounding absorbs the one-hour shift when clocks change.
  return Math.round(difference / 86400000);
}

/** A test date may be today or later. */
export function isValidTestDate(value: string, now: Date = new Date()): boolean {
  return !Number.isNaN(Date.parse(value)) && daysUntil(value, now) >= 0;
}

type Translate = (text: string, values?: Record<string, string | number>) => string;

export function testDateLabel(value: string, t: Translate, now: Date = new Date()): string {
  const days = daysUntil(value, now);
  if (days < 0) return t('Your test date has passed');
  if (days === 0) return t('Test today');
  return t(days === 1 ? 'Test in 1 day' : 'Test in {days} days', { days });
}
