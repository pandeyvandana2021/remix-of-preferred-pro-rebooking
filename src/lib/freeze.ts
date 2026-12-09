// Rebooking reminder rules for the 90-day preferred-professional freeze.
export const FREEZE_DAYS = 90;
export const FIRST_REMINDER = 25;
export const REPEAT_REMINDER = 10;

/** All reminder days (day numbers since freeze start) for a given last completed service day, if every one is ignored. */
export function reminderSchedule(lastServiceDay: number, freezeStartDay: number): number[] {
  const expiry = freezeStartDay + FREEZE_DAYS;
  const days: number[] = [];
  for (let d = lastServiceDay + FIRST_REMINDER; d < expiry; d += REPEAT_REMINDER) days.push(d);
  return days;
}

/** Next reminder after `afterDay` (exclusive), or null once the freeze has expired. */
export function nextReminder(
  lastServiceDay: number,
  freezeStartDay: number,
  afterDay: number,
): number | null {
  return reminderSchedule(lastServiceDay, freezeStartDay).find((d) => d > afterDay) ?? null;
}

/** Four selectable simulator reminders, anchored to the latest completed service. */
export function reminderTriggers(lastServiceDay: number, freezeStartDay: number): number[] {
  return reminderSchedule(lastServiceDay, freezeStartDay).slice(0, 4);
}

export function canTriggerReminder(
  saved: boolean,
  day: number,
  lastServiceDay: number,
  freezeStartDay: number,
): boolean {
  return saved && reminderSchedule(lastServiceDay, freezeStartDay).includes(day);
}
