import {
  Check,
  ChevronRight,
  RotateCcw,
  CalendarDays,
  Heart,
  Bell,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { JOURNEYS } from "@/lib/proconnect-catalogue";
import type { JourneyId, Concern } from "@/lib/proconnect";
import { MessageCircle } from "lucide-react";
export const JOURNEY = [
  "Service completion",
  "Save your Preferred Pro",
  "Smart Preferences",
  "Success confirmation",
  "Smart Notifications",
  "Flexible booking",
  "Booking confirmation",
  "Post-service chat",
  "24-hour check-in",
];
export function JourneyPanel({
  journey,
  active,
  enabled,
  onSelect,
  onStep,
  onReset,
  onSelection,
}: {
  journey: JourneyId | null;
  active: number;
  enabled: boolean[];
  onSelect: (id: JourneyId) => void;
  onStep: (step: number) => void;
  onReset: (id: JourneyId) => void;
  onSelection: () => void;
}) {
  return (
    <aside className="journey-panel">
      <div className="mb-7 flex items-center gap-2 text-sm font-semibold">
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-foreground text-xs text-background">
          UC
        </span>{" "}
        Urban Company
      </div>
      <h1 className="text-3xl font-bold">ProConnect</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Your preferred professional.
        <br />
        Your time. Your way.
      </p>
      <section className="mt-6 space-y-2" aria-label="Journey selection">
        {(["women", "men"] as JourneyId[]).map((id) => (
          <div key={id} className="flex items-center gap-1">
            <Button
              variant="outline"
              aria-pressed={journey === id}
              onClick={() => onSelect(id)}
              className={`h-auto min-h-11 flex-1 justify-start whitespace-normal px-2 py-2 text-xs ${journey === id ? "border-primary bg-primary/10 text-primary" : ""}`}
            >
              {JOURNEYS[id].short}
              <ChevronRight className="ml-auto shrink-0" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title={`Reset ${id === "women" ? "women's" : "men's"} journey`}
              aria-label={`Reset ${id === "women" ? "women's" : "men's"} journey`}
              onClick={() => onReset(id)}
            >
              <RotateCcw />
            </Button>
          </div>
        ))}
      </section>
      <h2 className="mb-4 mt-7 text-xs font-semibold uppercase text-muted-foreground">
        Customer journey
      </h2>
      <nav aria-label="Customer journey" className="journey-steps space-y-2">
        {JOURNEY.map((label, i) => (
          <Button
            key={label}
            variant="ghost"
            disabled={!journey || !enabled[i]}
            onClick={() => onStep(i)}
            aria-current={journey && active === i ? "step" : undefined}
            className={`h-auto min-h-11 w-full justify-start whitespace-normal px-2 py-2 text-left text-xs ${journey && active === i ? "bg-primary/10 text-primary" : ""}`}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${journey && active === i ? "border-primary bg-primary text-primary-foreground" : ""}`}
            >
              {journey && enabled[i] && i < active ? <Check /> : i + 1}
            </span>
            <span className="flex-1">{label}</span>
          </Button>
        ))}
      </nav>
      <div className="mt-5 border-t pt-4">
        <p className="text-xs text-muted-foreground">
          {journey ? `Completion OTP from ${JOURNEYS[journey].name}` : "Select a customer journey"}
        </p>
        {journey && <p className="mt-1 font-mono text-lg font-semibold">{JOURNEYS[journey].otp}</p>}
        <Button variant="outline" className="mt-3 w-full" onClick={onSelection}>
          <ArrowLeft /> Journey selection
        </Button>
      </div>
    </aside>
  );
}
export function ExplainerPanel(p: {
  journey: JourneyId | null;
  saved: boolean;
  withPrefs: boolean;
  today: number;
  next: number | null;
  triggers: number[];
  selected: number | null;
  onTrigger: (day: number) => void;
  onNext: () => void;
  onRepeat: () => void;
  onExpire: () => void;
  available: boolean;
  onAvailability: (value: boolean) => void;
  hasAppointment: boolean;
  hoursRemaining: number;
  onHours: (hours: number) => void;
  concern: Concern;
  checkinOpen: boolean;
  onCheckin: () => void;
}) {
  const name = p.journey ? JOURNEYS[p.journey].name : "Your professional";
  const disabled = !p.journey || !p.saved || p.today >= 90;
  const sections = [
    {
      icon: Heart,
      title: "Preferred Pro",
      text: "Save a professional you trust for 90 days.",
    },
    {
      icon: CalendarDays,
      title: "Smart Preferences",
      text: "Set your booking preferences once and edit them anytime.",
    },
    {
      icon: Sparkles,
      title: "Flexible Booking",
      text: "Confirm the professional first or select services while booking. Add services up to two hours before, subject to booking conditions.",
    },
    {
      icon: MessageCircle,
      title: "Continued Support",
      text: "Chat with your professional and receive a thoughtful follow-up when you raise a concern.",
    },
  ];
  return (
    <aside className="explainer-panel text-sm">
      <h2 className="text-lg font-semibold">How ProConnect Works</h2>
      <div className="mt-4 space-y-4">
        {sections.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex gap-3">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div>
              <h3 className="text-xs font-semibold">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </div>
      <section className="mt-5 border-y py-4">
        <h3 className="text-xs font-semibold">Availability & booking conditions</h3>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Preferred Pro matching is subject to availability. Saving does not reserve a slot; booking
          happens only after you confirm. Additional services depend on availability, duration and
          booking rules.
        </p>
      </section>
      <section className="mt-5" aria-label="ProConnect Smart Notifications">
        <h2 className="flex items-center gap-2 font-semibold">
          <Bell className="h-4 w-4 text-primary" /> Smart Rebooking Notifications
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">
          {!p.journey
            ? "Choose a journey to explore notifications."
            : !p.saved
              ? `Save ${name} with either option to try notifications.`
              : p.today >= 90
                ? "Preference expired · notifications stopped"
                : `${name} saved · ${p.withPrefs ? "Smart Preferences on" : "professional only"}`}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {p.triggers.map((day, i) => (
            <Button
              key={day}
              variant="outline"
              disabled={disabled}
              aria-pressed={p.selected === day}
              onClick={() => p.onTrigger(day)}
              className={`h-auto flex-col gap-1 px-2 py-2 ${p.selected === day ? "border-primary bg-primary/10 text-primary" : ""}`}
            >
              <span>Day {day}</span>
              <span className="text-[10px] font-normal">
                {["First", "Second", "Third", "Fourth"][i]} notification
              </span>
            </Button>
          ))}
        </div>
        <div className="mt-3 flex justify-between text-xs">
          <span className="text-muted-foreground">Today: day {p.today}</span>
          <span>Valid until day 90</span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {p.saved && p.next !== null && p.today < 90
            ? `Next notification: day ${p.next} · in ${Math.max(0, p.next - p.today)} days`
            : "No notification pending"}
        </p>
        <Button className="mt-3 w-full" disabled={disabled || p.next === null} onClick={p.onNext}>
          {p.next !== null ? `Send next · day ${p.next}` : "No more notifications"}
        </Button>
        <Button
          variant="outline"
          className="mt-2 h-auto w-full whitespace-normal py-2 text-xs"
          disabled={disabled}
          onClick={p.onRepeat}
        >
          Simulate repeat service completed
        </Button>
        <Button
          variant="link"
          className="mt-1 w-full text-xs"
          disabled={disabled}
          onClick={p.onExpire}
        >
          Skip to day 90 · expiry
        </Button>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Both save options receive notifications. Repeat completion restarts the countdown at 25
          days; original day-90 expiry never moves.
        </p>
      </section>
      <section className="mt-5 border-t pt-4" aria-label="24-Hour Post-Service Check-in">
        <h2 className="flex items-center gap-2 font-semibold">
          <MessageCircle className="h-4 w-4 text-primary" /> 24-Hour Post-Service Check-in
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">
          {!p.journey
            ? "Choose a journey to explore support."
            : p.concern === "open"
              ? `Concern raised with ${name} · check-in scheduled in 24 hours`
              : p.concern === "resolved"
                ? "Concern resolved · no further follow-ups"
                : `Sent only after the customer chats with ${name} about a concern.`}
        </p>
        <Button
          variant="outline"
          className="mt-3 h-auto w-full whitespace-normal py-2 text-xs"
          disabled={!p.journey || p.concern !== "open" || p.checkinOpen}
          onClick={p.onCheckin}
        >
          Simulate 24 hours later
        </Button>
      </section>
      <label className="mt-4 flex items-center justify-between gap-3 border-t pt-4 text-xs">
        <span>{name} available in preferred window</span>
        <input
          type="checkbox"
          aria-label="Preferred Pro available"
          checked={p.available}
          disabled={!p.journey}
          onChange={(e) => p.onAvailability(e.target.checked)}
          className="h-4 w-4 accent-primary"
        />
      </label>
      {p.hasAppointment && p.journey && (
        <label className="mt-4 block border-t pt-3 text-xs">
          Appointment starts in {p.hoursRemaining} hours
          <input
            aria-label="Hours before appointment"
            className="mt-2 w-full accent-primary"
            type="range"
            min="1"
            max="72"
            step="1"
            value={p.hoursRemaining}
            onChange={(e) => p.onHours(Number(e.target.value))}
          />
        </label>
      )}
      <p className="mt-4 text-[10px] text-muted-foreground">
        Interactive prototype · sample dates, prices and portraits · no real booking or payment
      </p>
    </aside>
  );
}
