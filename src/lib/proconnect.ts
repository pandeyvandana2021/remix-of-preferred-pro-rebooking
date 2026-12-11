export type JourneyId = "women" | "men";
export type Screen =
  | "otp"
  | "offer"
  | "prefs"
  | "explore"
  | "success"
  | "home"
  | "profile"
  | "booking"
  | "review"
  | "confirmed"
  | "chat"
  | "preappt"
  | "presummary"
  | "preconfirmed";
export type Choice = "smart" | "pro" | "later";
export const TIME_WINDOWS = ["9 AM–11 AM", "11 AM–1 PM", "1 PM–3 PM", "3 PM–5 PM", "5 PM–7 PM"];
export const BOOKING_FEE = 79;
export const PREFERRED_PRO_AVAILABILITY_MESSAGE =
  "We'll do our best to prioritise your preferred professional for your next booking, subject to their availability.";
export type PreferredProStatus = "trusted" | "pre-save";
export function preferredProStatus(saved: boolean, day: number): PreferredProStatus {
  return saved && day < 90 ? "trusted" : "pre-save";
}
export function isValidSimulationDay(day: number): boolean {
  return Number.isInteger(day) && day >= 1 && day <= 90;
}
export function isValidPreAppointmentLeadHours(hours: number): boolean {
  return Number.isInteger(hours) && hours >= 3 && hours <= 24;
}
export function canConfirmAdditionalServices(selected: readonly string[]): boolean {
  return selected.length > 0;
}
export type Concern = "none" | "open" | "resolved";
export type ChatMessage = { from: "customer" | "pro"; text: string; time: string };
export type Preferences = { day: string; time: string; window: string; services: string[] };
export type Appointment = {
  professional: string;
  date: string;
  window: string;
  services: string[];
  total: number;
};
export type JourneyState = {
  screen: Screen;
  history: Screen[];
  otp: string;
  error: boolean;
  verified: boolean;
  choice: Choice;
  saved: boolean;
  smart: boolean;
  prefs: Preferences;
  draft: Preferences;
  editing: boolean;
  today: number;
  lastService: number;
  handled: number;
  notification: number | null;
  selected: number | null;
  available: boolean;
  professional: string;
  slot: string;
  bookingServices: string[];
  mode: "pro" | "services";
  exploreFor: "prefs" | "booking" | "amend";
  category: string;
  appointment: Appointment | null;
  hoursRemaining: number;
  toast: string;
  chat: ChatMessage[];
  concern: Concern;
  checkin: boolean;
  preLeadHours: number;
  preSelection: string[];
  preConfirmed: boolean;
  supportChat: boolean;
};
export const professionalName = (id: JourneyId) => (id === "women" ? "Asha" : "Raja");
export function initialJourney(id: JourneyId): JourneyState {
  const prefs = {
    day: "Weekend",
    time: "Morning",
    window: "11 AM–1 PM",
    services: id === "women" ? ["Classic Facial", "Threading"] : ["Haircut", "Beard trimming"],
  };
  return {
    screen: "otp",
    history: [],
    otp: "",
    error: false,
    verified: false,
    choice: "smart",
    saved: false,
    smart: false,
    prefs,
    draft: { ...prefs, services: [...prefs.services] },
    editing: false,
    today: 0,
    lastService: 0,
    handled: 0,
    notification: null,
    selected: null,
    available: true,
    professional: professionalName(id),
    slot: "",
    bookingServices: [],
    mode: "pro",
    exploreFor: "prefs",
    category: "All",
    appointment: null,
    hoursRemaining: 72,
    toast: "",
    chat: [],
    concern: "none",
    checkin: false,
    preLeadHours: 12,
    preSelection: [],
    preConfirmed: false,
    supportChat: false,
  };
}
export function canAmendServices(hoursBefore: number): boolean {
  return hoursBefore >= 2;
}
export function validSlots(available: boolean, preferredWindow: string): string[] {
  return available ? TIME_WINDOWS : TIME_WINDOWS.filter((w) => w !== preferredWindow);
}
export function toggleService(selected: string[], service: string): string[] {
  return selected.includes(service)
    ? selected.filter((n) => n !== service)
    : [...selected, service];
}
export function bookingTotal(
  selected: string[],
  catalogue: { name: string; price: number }[],
): number {
  return selected.length
    ? selected.reduce(
        (total, name) => total + (catalogue.find((s) => s.name === name)?.price ?? 0),
        0,
      ) + BOOKING_FEE
    : 0;
}
/** The 24-hour check-in exists only for a concern the customer raised and has not resolved. */
export function canSendCheckin(concern: Concern): boolean {
  return concern === "open";
}
/** Positive answer resolves the concern; "still need help" keeps it open and reopens the chat. */
export function answerCheckin(positive: boolean): { concern: Concern; reopenChat: boolean } {
  return positive
    ? { concern: "resolved", reopenChat: false }
    : { concern: "open", reopenChat: true };
}
/** Any new customer message raises (or re-raises) a concern. */
export function concernAfterMessage(): Concern {
  return "open";
}
