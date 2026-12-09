import { describe, expect, it } from "vitest";
import { nextReminder, reminderSchedule, reminderTriggers, canTriggerReminder } from "@/lib/freeze";

describe("freeze reminders", () => {
  it("first at day 25, then every 10 days until day 90", () => {
    expect(reminderSchedule(0, 0)).toEqual([25, 35, 45, 55, 65, 75, 85]);
  });
  it("repeat service restarts at +25 but keeps original expiry", () => {
    expect(reminderSchedule(40, 0)).toEqual([65, 75, 85]);
  });
  it("no reminders after expiry", () => {
    expect(nextReminder(0, 0, 85)).toBeNull();
  });
  it("provides day 25, 35, 45 and 55 simulator triggers", () => {
    expect(reminderTriggers(0, 0)).toEqual([25, 35, 45, 55]);
  });
  it("does not activate reminders for the later path", () => {
    expect(canTriggerReminder(false, 25, 0, 0)).toBe(false);
  });
  it("allows reminders for both saved paths", () => {
    for (const path of ["rem", "freeze"]) {
      expect(canTriggerReminder(path === "rem" || path === "freeze", 35, 0, 0)).toBe(true);
    }
  });
  it("stops on day 90, even if a reminder would fall exactly at expiry", () => {
    expect(reminderSchedule(65, 0)).toEqual([]);
    expect(canTriggerReminder(true, 90, 65, 0)).toBe(false);
  });
  it("repeat completion on day 35 resets countdown to day 60 without extending expiry", () => {
    expect(nextReminder(35, 0, 35)).toBe(60);
    expect(reminderTriggers(35, 0)).toEqual([60, 70, 80]);
  });
});
