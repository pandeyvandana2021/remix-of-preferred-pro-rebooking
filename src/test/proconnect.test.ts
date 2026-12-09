import { describe, expect, it } from "vitest";
import { initialJourney, canAmendServices, validSlots, bookingTotal } from "@/lib/proconnect";
import { canSendCheckin, answerCheckin } from "@/lib/proconnect";
import { canTriggerReminder } from "@/lib/freeze";
describe("separate ProConnect journeys", () => {
  it("keeps Asha and beauty preferences separate from Raja and grooming", () => {
    const women = initialJourney("women");
    const men = initialJourney("men");
    expect(women.professional).toBe("Asha");
    expect(men.professional).toBe("Raja");
    expect(women.prefs.services).toEqual(["Classic Facial", "Threading"]);
    expect(men.prefs.services).toEqual(["Haircut", "Beard trimming"]);
    women.draft.services.push("Waxing");
    expect(men.draft.services).not.toContain("Waxing");
  });
  it("defaults both save offers to Smart Preferences", () => {
    expect(initialJourney("women").choice).toBe("smart");
    expect(initialJourney("men").choice).toBe("smart");
  });
  it("permits service changes at two hours but not inside the two-hour cutoff", () => {
    expect(canAmendServices(2)).toBe(true);
    expect(canAmendServices(1.99)).toBe(false);
  });
  it("allows confirming a professional without selecting paid services", () => {
    expect(bookingTotal([], [{ name: "Haircut", price: 399 }])).toBe(0);
  });
  it("keeps preferred unavailable slots out of booking confirmation", () => {
    expect(validSlots(false, "11 AM–1 PM")).not.toContain("11 AM–1 PM");
    expect(validSlots(false, "11 AM–1 PM")).toContain("9 AM–11 AM");
  });
  it("skipping does not activate notifications for either journey", () => {
    for (const id of ["women", "men"] as const)
      expect(canTriggerReminder(initialJourney(id).saved, 25, 0, 0)).toBe(false);
  });
});

describe("24-hour check-in", () => {
  it("is only available after the customer raises a concern", () => {
    expect(canSendCheckin("none")).toBe(false);
    expect(canSendCheckin("open")).toBe(true);
  });
  it("positive answer resolves and stops further follow-ups", () => {
    const r = answerCheckin(true);
    expect(r.concern).toBe("resolved");
    expect(canSendCheckin(r.concern)).toBe(false);
  });
  it("still need help keeps the concern open and reopens chat", () => {
    expect(answerCheckin(false)).toEqual({ concern: "open", reopenChat: true });
  });
});
