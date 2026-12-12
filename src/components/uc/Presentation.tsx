import {
  Check,
  ChevronRight,
  RotateCcw,
  CalendarDays,
  Heart,
  Bell,
  Sparkles,
  ArrowLeft,
  MessageCircle,
  Clock,
  Play,
  ArrowDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { JOURNEYS } from "@/lib/proconnect-catalogue";
import type { JourneyId, Concern } from "@/lib/proconnect";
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

function Choice({
  on,
  onClick,
  children,
  disabled = false,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <Button
      variant="outline"
      size="sm"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={`h-auto min-h-8 whitespace-normal px-2 py-1.5 text-[11px] ${on ? "border-primary bg-primary/10 text-primary" : ""}`}
    >
      {children}
    </Button>
  );
}

function JourneyChoice({
  value,
  onChange,
}: {
  value: JourneyId;
  onChange: (id: JourneyId) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {(["women", "men"] as JourneyId[]).map((id) => (
        <Choice key={id} on={value === id} onClick={() => onChange(id)}>
          {id === "women" ? "Women · Asha" : "Men · Raja"}
        </Choice>
      ))}
    </div>
  );
}

function DayField({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="mt-2 flex items-center gap-2">
      <input
        type="range"
        aria-label="Simulation day"
        min={1}
        max={90}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="min-w-0 flex-1 accent-primary"
      />
      <input
        type="number"
        aria-label="Simulation day number"
        min={1}
        max={90}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-8 w-16 rounded-md border px-2 text-xs outline-hidden focus:border-primary"
      />
    </div>
  );
}

export function ExplainerPanel(p: {
  journey: JourneyId | null;
  saved: boolean;
  withPrefs: boolean;
  next: number | null;
  simJourney: JourneyId;
  onSimJourney: (id: JourneyId) => void;
  simDay: number;
  onSimDay: (day: number) => void;
  simScenario: "smart" | "pro";
  onSimScenario: (scenario: "smart" | "pro") => void;
  simDate: string;
  onSimDate: (value: string) => void;
  simNote: string;
  onTriggerRebooking: () => void;
  onResetRebooking: () => void;
  preJourney: JourneyId;
  onPreJourney: (id: JourneyId) => void;
  preHours: number;
  onPreHours: (hours: number) => void;
  preNote: string;
  onTriggerPre: () => void;
  onResetPre: () => void;
  checkJourney: JourneyId;
  onCheckJourney: (id: JourneyId) => void;
  checkRaised: boolean;
  onRaiseConcern: () => void;
  onTriggerCheckin: () => void;
  onResetCheckin: () => void;
  concern: Concern;
  available: boolean;
  onAvailability: (value: boolean) => void;
  hasAppointment: boolean;
  hoursRemaining: number;
  onHours: (hours: number) => void;
}) {
  const name = JOURNEYS[p.simJourney].name;
  const preName = JOURNEYS[p.preJourney].name;
  const checkName = JOURNEYS[p.checkJourney].name;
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
      text: "Chat with an expert for a quick reply, then get a thoughtful follow-up when you raise a concern.",
    },
  ];
  return (
    <aside className="explainer-panel text-sm">
      <section
        className="mb-5 rounded-lg border border-primary/40 bg-primary/5 p-3"
        aria-label="Message trigger simulators"
      >
        <p className="flex items-center gap-1.5 text-xs font-semibold">
          <ArrowDown className="h-3.5 w-3.5 shrink-0 text-primary" />
          3 message triggers are below
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          Scroll down to test them, or jump to one:
        </p>
        <div className="mt-2 grid grid-cols-1 gap-1.5">
          {[
            { href: "#sim-rebooking", label: "Smart Rebooking" },
            { href: "#sim-pre-appointment", label: "Pre-Appointment Services" },
            { href: "#sim-checkin", label: "24-Hour Check-in" },
          ].map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="flex items-center justify-between gap-2 rounded-md border bg-background px-2 py-1.5 text-[11px] font-medium hover:border-primary hover:text-primary"
            >
              {label}
              <ArrowDown className="h-3 w-3 shrink-0" />
            </a>
          ))}
        </div>
      </section>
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

      <section
        id="sim-rebooking"
        className="mt-5 scroll-mt-4"
        aria-label="Smart Rebooking Notification Simulator"
      >
        <h2 className="flex items-center gap-2 font-semibold">
          <Bell className="h-4 w-4 text-primary" /> Smart Rebooking Simulator
        </h2>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          Test any rebooking reminder from day 1 to day 90. Simulation does not change saved
          preferences or expiry dates.
        </p>
        <JourneyChoice value={p.simJourney} onChange={p.onSimJourney} />
        <p className="mt-3 text-[11px] font-medium">Notification scenario</p>
        <div className="mt-1 grid grid-cols-1 gap-1.5">
          <Choice on={p.simScenario === "smart"} onClick={() => p.onSimScenario("smart")}>
            Saved with Smart Preferences
          </Choice>
          <Choice on={p.simScenario === "pro"} onClick={() => p.onSimScenario("pro")}>
            Saved Preferred Pro only
          </Choice>
        </div>
        <p className="mt-3 text-[11px] font-medium">Day after saving: {p.simDay}</p>
        <DayField value={p.simDay} onChange={p.onSimDay} />
        <label className="mt-2 block text-[11px] text-muted-foreground">
          Custom date and time (optional)
          <input
            type="datetime-local"
            aria-label="Custom simulation date and time"
            value={p.simDate}
            onChange={(e) => p.onSimDate(e.target.value)}
            className="mt-1 h-8 w-full rounded-md border px-2 text-[11px] text-foreground outline-hidden focus:border-primary"
          />
        </label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button className="h-8 px-2 text-[11px]" onClick={p.onTriggerRebooking}>
            <Play className="mr-1" /> Trigger
          </Button>
          <Button variant="outline" className="h-8 px-2 text-[11px]" onClick={p.onResetRebooking}>
            <RotateCcw className="mr-1" /> Reset
          </Button>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          {p.simNote ||
            (p.simDay >= 90
              ? "Day 90 ends the preference period · no rebooking reminder."
              : `Preview: ${name} · ${p.simScenario === "smart" ? "with Smart Preferences" : "professional only"} · day ${p.simDay}.`)}
        </p>
        <p className="mt-1 text-[10px] text-muted-foreground">
          Demo data: {p.simJourney === "women" ? "Asha" : "Raja"} ·{" "}
          {p.simScenario === "smart" ? "with Smart Preferences" : "Preferred Pro only"} · next
          scheduled reminder day {p.next ?? "—"}.
        </p>
      </section>

      <section
        id="sim-pre-appointment"
        className="mt-5 scroll-mt-4 border-t pt-4"
        aria-label="Pre-Appointment Service Selection Simulator"
      >
        <h2 className="flex items-center gap-2 font-semibold">
          <Clock className="h-4 w-4 text-primary" /> Pre-Appointment Services
        </h2>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          Simulate a confirmed appointment with no services selected, then send the notification 3 to
          24 hours before.
        </p>
        <JourneyChoice value={p.preJourney} onChange={p.onPreJourney} />
        <p className="mt-3 text-[11px] font-medium">
          Appointment confirmed · no services selected
        </p>
        <p className="mt-2 text-[11px]">
          Notify {p.preHours} hours before the appointment
        </p>
        <div className="mt-1 flex items-center gap-2">
          <input
            type="range"
            aria-label="Hours before appointment"
            min={3}
            max={24}
            step={1}
            value={p.preHours}
            onChange={(e) => p.onPreHours(Number(e.target.value))}
            className="min-w-0 flex-1 accent-primary"
          />
          <input
            type="number"
            aria-label="Hours before appointment number"
            min={3}
            max={24}
            step={1}
            value={p.preHours}
            onChange={(e) => p.onPreHours(Number(e.target.value))}
            className="h-8 w-16 rounded-md border px-2 text-xs outline-hidden focus:border-primary"
          />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button className="h-8 px-2 text-[11px]" onClick={p.onTriggerPre}>
            <Play className="mr-1" /> Trigger
          </Button>
          <Button variant="outline" className="h-8 px-2 text-[11px]" onClick={p.onResetPre}>
            <RotateCcw className="mr-1" /> Reset
          </Button>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          {p.preNote ||
            `${preName} · ${p.preJourney === "women" ? "beauty" : "grooming"} services · 3–24 hours before the visit.`}
        </p>
      </section>

      <section
        id="sim-checkin"
        className="mt-5 scroll-mt-4 border-t pt-4"
        aria-label="24-Hour Post-Service Check-in Simulator"
      >
        <h2 className="flex items-center gap-2 font-semibold">
          <MessageCircle className="h-4 w-4 text-primary" /> 24-Hour Check-in
        </h2>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          Sent only after the customer chats with the professional about a concern. Independent of
          rebooking reminders.
        </p>
        <JourneyChoice value={p.checkJourney} onChange={p.onCheckJourney} />
        <div className="mt-2 grid grid-cols-1 gap-1.5">
          <Choice on={p.checkRaised} onClick={p.onRaiseConcern}>
            {p.checkRaised ? `Concern raised with ${checkName}` : `Simulate issue with ${checkName}`}
          </Choice>
          <Button
            className="h-8 px-2 text-[11px]"
            disabled={!p.checkRaised}
            onClick={p.onTriggerCheckin}
          >
            <Play className="mr-1" /> Send 24-hour check-in
          </Button>
          <Button variant="outline" className="h-8 px-2 text-[11px]" onClick={p.onResetCheckin}>
            <RotateCcw className="mr-1" /> Reset
          </Button>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          {p.concern === "open"
            ? `Concern open with ${checkName}.`
            : p.concern === "resolved"
              ? `Concern resolved with ${checkName} · no further follow-ups`
              : "No customer-raised concern · no check-in is sent."}
        </p>
      </section>

      <label className="mt-4 flex items-center justify-between gap-3 border-t pt-4 text-xs">
        <span>Preferred Pro available in preferred window</span>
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
