import { useState, type ReactNode } from "react";
import { MessageCircle, Send, Star } from "lucide-react";
import {
  ArrowLeft,
  Check,
  ShieldCheck,
  Clock,
  CalendarDays,
  Bell,
  Home,
  CalendarCheck,
  User,
  MapPin,
  ChevronRight,
  Info,
  Heart,
  Sparkles,
  X,
  Pencil,
  Search,
  Wallet,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { JourneyPanel, ExplainerPanel } from "./Presentation";
import { FREEZE_DAYS, nextReminder, reminderTriggers, canTriggerReminder } from "@/lib/freeze";
import {
  initialJourney,
  toggleService,
  bookingTotal,
  canAmendServices,
  validSlots,
  TIME_WINDOWS,
  BOOKING_FEE,
  type JourneyId,
  type JourneyState,
  type Screen,
  type Preferences,
  canSendCheckin,
  answerCheckin,
  concernAfterMessage,
  PREFERRED_PRO_AVAILABILITY_MESSAGE,
  preferredProStatus,
  isValidSimulationDay,
  isValidPreAppointmentLeadHours,
  canConfirmAdditionalServices,
} from "@/lib/proconnect";
import {
  JOURNEYS,
  CATALOGUES,
  SUPPORT,
  PRE_APPOINTMENT,
  PRE_APPOINTMENT_SERVICES,
  type Service,
} from "@/lib/proconnect-catalogue";
import summer from "@/assets/summer.webp.asset.json";
import installHelpIcon from "@/assets/categories/installhelp.jpg";
import womensSalonIcon from "@/assets/categories/womens-salon.jpg";
import mensSalonIcon from "@/assets/categories/mens-salon.jpg";
import cleaningIcon from "@/assets/categories/cleaning.jpg";
import wallMakeoverIcon from "@/assets/categories/wall-makeover.jpg";
import paintingIcon from "@/assets/categories/painting.jpg";
import acApplianceIcon from "@/assets/categories/ac-appliance.jpg";
import electricianIcon from "@/assets/categories/electrician.jpg";
type CardAction = "book" | "edit" | "start" | "chat" | "profile" | "save" | "prefs";
const rupee = (n: number) => "₹" + n.toLocaleString("en-IN");

export function Prototype() {
  const [journey, setJourney] = useState<JourneyId | null>(null);
  const [states, setStates] = useState<Record<JourneyId, JourneyState>>(() => ({
    women: initialJourney("women"),
    men: initialJourney("men"),
  }));
  const id = journey ?? "women";
  const s = states[id];
  const j = JOURNEYS[id];
  const catalogue = CATALOGUES[id];
  const update = (patch: Partial<JourneyState>) =>
    setStates((current) => ({ ...current, [id]: { ...current[id], ...patch } }));
  const go = (screen: Screen, patch: Partial<JourneyState> = {}) =>
    update({ history: [...s.history, s.screen], screen, toast: "", ...patch });
  const back = () => {
    const previous = s.history.at(-1);
    if (previous) update({ screen: previous, history: s.history.slice(0, -1), toast: "" });
    else setJourney(null);
  };
  const home = () => update({ screen: "home", history: [], notification: null });
  const reset = (target: JourneyId) => {
    setStates((current) => ({ ...current, [target]: initialJourney(target) }));
    setJourney(target);
  };
  const prefs = s.draft;
  const draft = (patch: Partial<Preferences>) => update({ draft: { ...prefs, ...patch } });
  const next = s.saved ? nextReminder(s.lastService, 0, s.handled) : null;
  const triggers = reminderTriggers(s.lastService, 0);
  const fire = (day: number) => {
    if (s.today >= 90 || !canTriggerReminder(s.saved, day, s.lastService, 0)) return;
    update({
      today: day,
      handled: day,
      selected: day,
      notification: day,
      checkin: false,
      screen: "home",
      history: [],
      toast: "",
    });
  };
  const ignore = () => {
    const nx = nextReminder(s.lastService, 0, s.notification ?? s.handled);
    update({
      notification: null,
      toast:
        nx === null
          ? "No more notifications before day 90."
          : `We’ll notify you again on day ${nx}.`,
    });
  };
  const book = () =>
    go("booking", {
      notification: null,
      professional: j.name,
      bookingServices: s.smart ? [...s.prefs.services] : [],
      slot: s.available && s.smart ? s.prefs.window || TIME_WINDOWS[0] || "" : "",
      mode: "pro",
      exploreFor: "booking",
    });
  const [homeToast, setHomeToast] = useState("");
  const patchFor = (t: JourneyId, f: (st: JourneyState) => Partial<JourneyState>) =>
    setStates((c) => ({ ...c, [t]: { ...c[t], ...f(c[t]) } }));
  const [simJourney, setSimJourney] = useState<JourneyId>("women");
  const [simDay, setSimDay] = useState(25);
  const [simScenario, setSimScenario] = useState<"smart" | "pro">("smart");
  const [simDate, setSimDate] = useState("");
  const [simNote, setSimNote] = useState("");
  const [preJourney, setPreJourney] = useState<JourneyId>("women");
  const [preHours, setPreHours] = useState(12);
  const [preNote, setPreNote] = useState("");
  const [checkJourney, setCheckJourney] = useState<JourneyId>("women");
  const [checkRaised, setCheckRaised] = useState(false);
  const [simOverlay, setSimOverlay] = useState<
    | { kind: "rebook"; journey: JourneyId; day: number; viaPrefs: boolean }
    | { kind: "preappt"; journey: JourneyId; hours: number }
    | { kind: "checkin"; journey: JourneyId }
    | null
  >(null);
  const showHomeFor = (t: JourneyId) => {
    setJourney(t);
    patchFor(t, () => ({
      screen: "home",
      history: [],
      selected: null,
      notification: null,
      checkin: false,
      toast: "",
    }));
  };
  const triggerRebooking = () => {
    if (!isValidSimulationDay(simDay)) {
      setSimNote("Enter a whole day from 1 to 90.");
      return;
    }
    showHomeFor(simJourney);
    setSimNote(
      `Triggered: ${JOURNEYS[simJourney].name} · day ${simDay} · ${simScenario === "smart" ? "with Smart Preferences" : "Preferred Pro only"}${simDate ? ` · ${simDate.replace("T", " ")}` : ""}`,
    );
    setSimOverlay({ kind: "rebook", journey: simJourney, day: simDay, viaPrefs: simScenario === "smart" });
  };
  const resetRebooking = () => {
    setSimDay(25);
    setSimScenario("smart");
    setSimDate("");
    setSimOverlay(null);
    setSimNote("Simulator reset. Saved preferences and expiry dates are unchanged.");
  };
  const triggerPreAppointment = () => {
    if (!isValidPreAppointmentLeadHours(preHours)) {
      setPreNote("Enter whole hours from 3 to 24.");
      return;
    }
    const t = preJourney;
    setJourney(t);
    patchFor(t, () => ({
      screen: "home",
      history: [],
      toast: "",
      checkin: false,
      notification: null,
      preLeadHours: preHours,
      preSelection: [],
      preConfirmed: false,
    }));
    setPreNote(
      `Triggered: ${JOURNEYS[t].name} · appointment confirmed without services · ${preHours} hours before.`,
    );
    setSimOverlay({ kind: "preappt", journey: t, hours: preHours });
  };
  const resetPreAppointment = () => {
    setPreHours(12);
    setSimOverlay(null);
    setPreNote("Pre-appointment simulator reset.");
  };
  const triggerSimCheckin = () => {
    if (!checkRaised) {
      setSimNote("Simulate a customer-raised concern first.");
      return;
    }
    setJourney(checkJourney);
    patchFor(checkJourney, () => ({
      screen: "chat",
      history: [],
      toast: "",
      notification: null,
      checkin: false,
      concern: "open",
      supportChat: true,
    }));
    setSimOverlay({ kind: "checkin", journey: checkJourney });
  };
  const resetSimCheckin = () => {
    setCheckRaised(false);
    setSimOverlay(null);
    setSimNote("Check-in simulator reset. No follow-up scheduled.");
  };
  const answerSimCheckin = (positive: boolean) => {
    const t = simOverlay?.kind === "checkin" ? simOverlay.journey : checkJourney;
    const r = answerCheckin(positive);
    patchFor(t, (st) => ({
      concern: r.concern,
      checkin: false,
      toast: positive
        ? "Glad to hear that! Concern resolved. No further follow-ups."
        : "",
      ...(r.reopenChat
        ? {
            screen: "chat" as Screen,
            history: [...st.history, st.screen],
            chat: [
              ...st.chat,
              {
                from: "pro" as const,
                text: "I'm here to help. Tell me what's still bothering you.",
                time: "Next day, 6:15 PM",
              },
            ],
          }
        : {}),
    }));
    setCheckRaised(false);
    setSimOverlay(null);
  };
  const togglePre = (t: JourneyId, name: string) =>
    patchFor(t, (st) => ({ preSelection: toggleService(st.preSelection, name) }));
  const openPreSelection = (t: JourneyId, hours: number) => {
    setSimOverlay(null);
    setJourney(t);
    patchFor(t, () => ({ screen: "preappt", history: [], preLeadHours: hours, preConfirmed: false }));
  };
  const openPreSummary = (t: JourneyId, hours: number) => {
    setSimOverlay(null);
    setJourney(t);
    patchFor(t, () => ({ screen: "presummary", history: [], preLeadHours: hours }));
  };
  const goFor = (t: JourneyId, screen: Screen, patch: Partial<JourneyState> = {}) =>
    patchFor(t, (st) => ({
      history: [...st.history, st.screen],
      screen,
      toast: "",
      notification: null,
      checkin: false,
      ...patch,
    }));
  const openCard = (t: JourneyId, action: CardAction) => {
    const st = states[t];
    setJourney(t);
    if (action === "profile") {
      patchFor(t, () => ({ screen: "profile", history: [], toast: "" }));
      return;
    }
    if (action === "chat") {
      goFor(t, "chat", { notification: null, checkin: false });
      return;
    }
    if (action === "save") {
      // The home card opens the save choice page so the customer can pick
      // Smart Preferences setup or a plain 90-day save for that journey.
      patchFor(t, () => ({
        screen: "offer",
        history: [],
        choice: "smart",
        notification: null,
        selected: null,
        checkin: false,
        toast: "",
      }));
      setJourney(t);
      return;
    }
    if (action === "prefs") {
      goFor(t, "prefs", { editing: true, draft: { ...st.prefs, services: [...st.prefs.services] } });
      return;
    }
    if (action === "start" || !st.saved || st.today >= 90) return;
    if (action === "book")
      goFor(t, "booking", {
        professional: JOURNEYS[t].name,
        bookingServices: st.smart ? [...st.prefs.services] : [],
        slot: st.available && st.smart ? st.prefs.window || TIME_WINDOWS[0] || "" : "",
        mode: "pro",
        exploreFor: "booking",
      });
    else
      goFor(t, "prefs", {
        editing: true,
        draft: { ...st.prefs, services: [...st.prefs.services] },
      });
  };
  const sendMessage = (text: string) => {
    const n = s.chat.length;
    const time = (k: number) => `Today, 6:${String(12 + k).padStart(2, "0")} PM`;
    update({
      chat: [
        ...s.chat,
        { from: "customer", text, time: time(n) },
        {
          from: "pro",
          text: n === 0 ? SUPPORT[id].reply : SUPPORT[id].followUp,
          time: time(n + 1),
        },
      ],
      concern: concernAfterMessage(),
    });
  };
  const sendCheckin = () => {
    if (!journey || !canSendCheckin(s.concern)) return;
    update({ checkin: true, notification: null, toast: "" });
  };
  const answer = (positive: boolean) => {
    const r = answerCheckin(positive);
    if (!r.reopenChat)
      update({
        checkin: false,
        concern: r.concern,
        toast: "Glad to hear that! We're happy we could help.",
      });
    else
      (s.screen === "chat" ? update : (patch: Partial<JourneyState>) => go("chat", patch))({
        screen: "chat",
        checkin: false,
        concern: r.concern,
        chat: [
          ...s.chat,
          {
            from: "pro",
            text: "I'm here to help. Tell me what's still bothering you.",
            time: "Next day, 6:15 PM",
          },
        ],
      });
  };
  const navAction = (name: string) => {
    if (!journey) {
      setHomeToast(
        name === "Home" ? "" : "Choose Asha or Raja above to explore a ProConnect journey.",
      );
      return;
    }
    if (name === "Home") home();
    else if (name === "Bookings")
      s.appointment ? go("confirmed") : update({ toast: "No upcoming appointments yet." });
    else if (name === "ProConnect") go(!s.verified ? "otp" : s.saved ? "success" : "offer");
    else if (s.saved) edit();
    else update({ toast: "Save a Preferred Pro after verifying your completed service." });
  };
  const edit = () =>
    go("prefs", { editing: true, draft: { ...s.prefs, services: [...s.prefs.services] } });
  const explore = (forWhat: JourneyState["exploreFor"]) =>
    go("explore", {
      exploreFor: forWhat,
      category: "All",
      ...(forWhat === "amend" ? { bookingServices: [...(s.appointment?.services ?? [])] } : {}),
    });
  const selectedServices = s.exploreFor === "prefs" ? prefs.services : s.bookingServices;
  const toggle = (name: string, forPrefs = false) =>
    forPrefs
      ? draft({ services: toggleService(prefs.services, name) })
      : update({ bookingServices: toggleService(s.bookingServices, name) });
  const date = s.prefs.day === "Weekday" && s.smart ? "Tue, 12 Jan 2027" : "Sat, 9 Jan 2027";
  const slots = validSlots(
    s.available || s.professional !== j.name,
    s.prefs.window || "11 AM–1 PM",
  );
  const total = bookingTotal(s.bookingServices, catalogue);
  const preCatalogue = catalogue.filter((service) =>
    PRE_APPOINTMENT_SERVICES[id].includes(service.name),
  );
  const preTotal = bookingTotal(s.preSelection, catalogue);
  const confirmPreServices = () => {
    if (!canConfirmAdditionalServices(s.preSelection)) return;
    const names = [...s.preSelection];
    const patch: Partial<JourneyState> = {
      preConfirmed: true,
      preSelection: names,
      preLeadHours: s.preLeadHours,
    };
    if (s.appointment && s.appointment.professional === j.name)
      patch.appointment = {
        ...s.appointment,
        services: names,
        total: bookingTotal(names, catalogue),
      };
    go("preconfirmed", patch);
  };
  const confirm = () => {
    if (!s.slot || !slots.includes(s.slot)) return;
    const names = s.mode === "pro" ? [] : [...s.bookingServices];
    go("confirmed", {
      appointment: {
        professional: s.professional,
        date,
        window: s.slot,
        services: names,
        total: bookingTotal(names, catalogue),
      },
      hoursRemaining: 72,
    });
  };
  const saveAmendment = () => {
    if (!s.appointment || !canAmendServices(s.hoursRemaining)) return;
    go("confirmed", {
      appointment: { ...s.appointment, services: [...s.bookingServices], total },
      toast: "Services updated. No payment taken in this demonstration.",
    });
  };
  const active = s.checkin
    ? 8
    : s.notification !== null
      ? 4
      : {
          otp: 0,
          offer: 1,
          prefs: 2,
          explore: s.exploreFor === "prefs" ? 2 : 5,
          success: 3,
          home: 3,
          booking: 5,
          review: 5,
          confirmed: 6,
          chat: 7,
          profile: 0,
          preappt: 5,
          presummary: 5,
          preconfirmed: 6,
        }[s.screen];
  const enabled = [
    true,
    s.verified,
    s.verified && (s.choice === "smart" || s.saved),
    s.saved,
    s.saved && s.today < 90,
    s.saved,
    s.appointment !== null,
    s.verified,
    canSendCheckin(s.concern) || s.checkin,
  ];
  const step = (n: number) => {
    if (!enabled[n]) return;
    if (n === 4) {
      fire(s.selected ?? next ?? triggers[0] ?? 25);
      return;
    }
    if (n === 7) {
      go("chat", { notification: null, checkin: false });
      return;
    }
    if (n === 8) {
      sendCheckin();
      return;
    }
    if (n === 5) {
      book();
      return;
    }
    if (n === 2) {
      edit();
      return;
    }
    const target = (
      ["otp", "offer", "prefs", "success", "home", "booking", "confirmed"] as Screen[]
    )[n];
    if (target) go(target, { notification: null });
  };
  return (
    <div className="proconnect-layout">
      <JourneyPanel
        journey={journey}
        active={active}
        enabled={enabled}
        onSelect={setJourney}
        onStep={step}
        onReset={reset}
        onSelection={() => setJourney(null)}
      />
      <main className="phone-column" aria-label="Urban Company mobile app">
        <p className="phone-label">
          URBAN COMPANY <span>·</span> PROCONNECT
        </p>
        <div className="phone-frame relative shrink-0 overflow-hidden rounded-[44px] border-[10px] border-foreground bg-background shadow-xl">
          <StatusBar />
          <div className="absolute inset-x-0 bottom-0 top-11 flex flex-col">
            {!journey ? (
              <UcHome
                states={states}
                active={null}
                onCard={openCard}
                onNav={navAction}
                onSearch={() =>
                  setHomeToast("Search is not part of this prototype. Use a category below.")
                }
                onInfo={setHomeToast}
              />
            ) : (
              <>
                {s.screen === "otp" && (
                  <>
                    <Header title="Booking completion" onBack={() => setJourney(null)} />
                    <Content>
                      <div className="rounded-lg border p-4">
                        <p className="flex items-center gap-2 text-sm font-medium">
                          <Check className="h-4 w-4" /> Service completed
                        </p>
                        <h2 className="mt-2 text-lg font-semibold">{j.title}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">{j.completed}</p>
                        <div className="my-4 border-t" />
                        <ProRow id={id} saved={preferredProStatus(s.saved, s.today) === "trusted"} />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold">Verify your completed service</h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {j.name} has generated a completion OTP. Enter it to verify the service is
                          complete.
                        </p>
                        <input
                          aria-label="Completion OTP"
                          inputMode="numeric"
                          maxLength={4}
                          value={s.otp}
                          onChange={(e) =>
                            update({ otp: e.target.value.replace(/\D/g, ""), error: false })
                          }
                          className="mt-4 h-14 w-full rounded-lg border text-center font-mono text-2xl outline-hidden focus:border-primary"
                          placeholder="••••"
                        />
                        {s.error && (
                          <p className="mt-2 text-sm text-destructive">
                            Incorrect OTP. Please check with {j.name} and try again.
                          </p>
                        )}
                      </div>
                      <Note>Share the OTP only after your service is fully completed.</Note>
                    </Content>
                    <Footer>
                      <Cta
                        disabled={s.otp.length !== 4}
                        onClick={() =>
                          s.otp === j.otp
                            ? go("offer", { verified: true })
                            : update({ error: true })
                        }
                      >
                        Verify & complete
                      </Cta>
                    </Footer>
                  </>
                )}
                {s.screen === "offer" && (
                  <>
                    <Header title="ProConnect" onBack={back} />
                    <Content>
                      {s.verified ? (
                        <p className="flex gap-2 text-sm text-primary">
                          <Check className="h-4 w-4" /> OTP verified · Service completed
                        </p>
                      ) : (
                        <p className="flex gap-2 text-sm text-primary">
                          <Sparkles className="h-4 w-4" /> Preferred Pro set-up
                        </p>
                      )}
                      <ProRow id={id} saved={preferredProStatus(s.saved, s.today) === "trusted"} />
                      <div>
                        <h2 className="text-[22px] font-bold">
                          {id === "men"
                            ? "Liked your grooming professional?"
                            : "Liked your professional?"}
                        </h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                          Save {j.name} as your Preferred Pro for your next{" "}
                          {id === "women" ? "beauty booking" : "grooming session"}.
                        </p>
                      </div>
                      <div
                        role="radiogroup"
                        aria-label="Save professional options"
                        className="space-y-3"
                      >
                        {(
                          [
                            {
                              value: "smart",
                              title: `Save ${j.name} + Set up Smart Preferences`,
                              text: "Save your preferred day, time and services. Smart Preferences are optional.",
                            },
                            {
                              value: "pro",
                              title: `Save ${j.name} for 90 days`,
                              text: "Save your professional without setting time preferences.",
                            },
                            {
                              value: "later",
                              title: "I'll do it later",
                              text: "Skip this for now.",
                            },
                          ] as const
                        ).map((o) => (
                          <Button
                            key={o.value}
                            variant="ghost"
                            role="radio"
                            aria-checked={s.choice === o.value}
                            onClick={() => update({ choice: o.value })}
                            className={`h-auto w-full justify-start whitespace-normal rounded-lg border p-4 text-left ${s.choice === o.value ? "border-primary bg-primary/5" : ""}`}
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${s.choice === o.value ? "border-primary text-primary" : ""}`}
                            >
                              {s.choice === o.value && <Check className="h-3 w-3" />}
                            </span>
                            <span>
                              <span className="block text-sm font-semibold">{o.title}</span>
                              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                                {o.text}
                              </span>
                            </span>
                          </Button>
                        ))}
                      </div>
                      <Note>
                        Saving {j.name} does not confirm a booking, reserve a slot or take payment.
                        We’ll prioritise {j.name} based on availability; you can always choose
                        another professional.
                      </Note>
                    </Content>
                    <Footer>
                      <Cta
                        onClick={() => {
                          if (s.choice === "smart") go("prefs", { editing: false });
                          else if (s.choice === "pro") go("success", { saved: true, smart: false });
                          else
                            update({
                              screen: "home",
                              history: [],
                              saved: false,
                              smart: false,
                              notification: null,
                              toast: "No problem. You can set this up after a future service.",
                            });
                        }}
                      >
                        {s.choice === "later" ? "Skip for now" : "Continue"}
                      </Cta>
                    </Footer>
                  </>
                )}
                {s.screen === "prefs" && (
                  <>
                    <Header title="Smart Preferences" onBack={back} />
                    <Content>
                      <div>
                        <h2 className="text-[22px] font-bold">Set your Smart Preferences</h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                          Set this up once. We’ll use your preferences to make your next booking
                          quicker and easier.
                        </p>
                      </div>
                      <Section label="Preferred day">
                        {["Weekday", "Weekend", "No preference"].map((d) => (
                          <Chip key={d} on={prefs.day === d} onClick={() => draft({ day: d })}>
                            {d}
                          </Chip>
                        ))}
                      </Section>
                      <Section label="Preferred time">
                        {["Morning", "Afternoon", "Evening", "No preference"].map((t) => (
                          <Chip
                            key={t}
                            on={prefs.time === t}
                            onClick={() =>
                              draft({
                                time: t,
                                window:
                                  t === "Morning"
                                    ? "9 AM–11 AM"
                                    : t === "Afternoon"
                                      ? "1 PM–3 PM"
                                      : t === "Evening"
                                        ? "5 PM–7 PM"
                                        : "",
                              })
                            }
                          >
                            {t}
                          </Chip>
                        ))}
                      </Section>
                      <Section label="Preferred two-hour window">
                        {TIME_WINDOWS.map((w) => (
                          <Chip
                            key={w}
                            on={prefs.window === w}
                            onClick={() =>
                              draft({
                                window: w,
                                time:
                                  TIME_WINDOWS.indexOf(w) < 2
                                    ? "Morning"
                                    : TIME_WINDOWS.indexOf(w) < 4
                                      ? "Afternoon"
                                      : "Evening",
                              })
                            }
                          >
                            {w}
                          </Chip>
                        ))}
                      </Section>
                      <ServiceList
                        services={catalogue}
                        selected={prefs.services}
                        onToggle={(name) => toggle(name, true)}
                        compact
                      />
                      <Button
                        variant="outline"
                        className="h-12 w-full justify-between"
                        onClick={() => explore("prefs")}
                      >
                        <Search /> Explore more services <ChevronRight />
                      </Button>
                      {id === "men" && (
                        <p className="text-xs font-medium">
                          Set this up once. Edit it whenever you want.
                        </p>
                      )}
                      <Note>
                        One-time setup. You can update your Smart Preferences anytime from your
                        ProConnect settings.
                      </Note>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Your saved preferences help us prioritise matching your preferred
                        professional and suitable booking slots faster. No booking, reserved slot or
                        charge is created.
                      </p>
                    </Content>
                    <Footer>
                      <Cta
                        onClick={() =>
                          go("success", {
                            saved: true,
                            smart: true,
                            prefs: { ...prefs, services: [...prefs.services] },
                            editing: false,
                          })
                        }
                      >
                        Save Smart Preferences
                      </Cta>
                    </Footer>
                  </>
                )}
                {s.screen === "explore" && (
                  <>
                    <Header
                      title={s.exploreFor === "amend" ? "Add services" : "Explore services"}
                      onBack={back}
                    />
                    <Content>
                      <h2 className="text-xl font-bold">{j.title}</h2>
                      <div className="flex flex-wrap gap-2">
                        {["All", ...new Set(catalogue.map((service) => service.category))].map(
                          (c) => (
                            <Chip
                              key={c}
                              on={s.category === c}
                              onClick={() => update({ category: c })}
                            >
                              {c}
                            </Chip>
                          ),
                        )}
                      </div>
                      <ServiceList
                        services={catalogue.filter(
                          (service) => s.category === "All" || service.category === s.category,
                        )}
                        selected={selectedServices}
                        onToggle={(name) => toggle(name, s.exploreFor === "prefs")}
                      />
                      <p className="text-xs text-muted-foreground">
                        Sample prices and durations · prototype catalogue
                      </p>
                      {s.exploreFor === "amend" && (
                        <Note>
                          Additional services are subject to professional availability, appointment
                          duration and booking rules. Review the updated total before confirming.
                        </Note>
                      )}
                    </Content>
                    <Footer>
                      <p className="mb-2 text-xs text-muted-foreground">
                        {selectedServices.length} services selected
                        {s.exploreFor !== "prefs" && ` · ${rupee(total)} including fees`}
                      </p>
                      <Cta
                        disabled={s.exploreFor === "amend" && !canAmendServices(s.hoursRemaining)}
                        onClick={() => (s.exploreFor === "amend" ? go("review") : back())}
                      >
                        {s.exploreFor === "amend" ? "Review service update" : "Done selecting"}
                      </Cta>
                    </Footer>
                  </>
                )}
                {s.screen === "success" && (
                  <>
                    <Header title="Your Preferred Professional" onBack={back} />
                    <Content>
                      <div className="text-center">
                        <Photo
                          src={j.portrait}
                          alt={`${j.name}, ${j.expertise}`}
                          className="mx-auto h-36 w-36 rounded-lg"
                        />
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                          <Check className="h-4 w-4" /> Preferred Pro saved · 90 days
                        </span>
                        <h2 className="mt-3 text-[22px] font-bold leading-tight">
                          Hurray! {j.name} is now your Preferred Pro for{" "}
                          {id === "women" ? "all your beauty needs" : "your grooming needs"}.
                        </h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                          We’ll prioritise {j.name} for your next booking, subject to{" "}
                          {id === "women" ? "her" : "his"} availability.
                        </p>
                        <p className="mt-3 text-xs font-medium">Customer favourite</p>
                      </div>
                      {s.smart && (
                        <>
                          <PreferenceSummary prefs={s.prefs} />
                          <p className="text-sm">
                            Your Smart Preferences are saved. You can change them whenever you want.
                          </p>
                        </>
                      )}
                      <Button variant="outline" className="w-full" onClick={edit}>
                        <Pencil /> Edit Smart Preferences
                      </Button>
                      <BookingConditions name={j.name} />
                      <SupportCard id={id} onChat={() => go("chat")} />
                    </Content>
                    <Footer>
                      <Cta onClick={home}>Done</Cta>
                    </Footer>
                  </>
                )}
                {s.screen === "profile" && (
                  <ProfileScreen
                    id={id}
                    saved={preferredProStatus(s.saved, s.today) === "trusted"}
                    onBack={() => setJourney(null)}
                    onBook={() => book()}
                    onBookWithServices={() =>
                      go("booking", {
                        notification: null,
                        professional: j.name,
                        bookingServices: [],
                        slot: "",
                        mode: "services",
                        exploreFor: "booking",
                      })
                    }
                    served={s.verified || s.supportChat}
                    onChat={() => go("chat")}
                  />
                )}
                {s.screen === "home" && (
                  <UcHome
                    states={states}
                    active={id}
                    onCard={openCard}
                    onNav={navAction}
                    onSearch={() =>
                      setHomeToast("Search is not part of this prototype. Use a category below.")
                    }
                    onInfo={(message) => update({ toast: message })}
                  />
                )}
                {s.screen === "chat" && (
                  <ChatScreen
                    key={id}
                    id={id}
                    messages={s.chat}
                    served={s.verified || s.supportChat}
                    onSend={sendMessage}
                    onBack={back}
                  />
                )}
                {s.screen === "booking" && (
                  <>
                    <Header title="Smart Booking" onBack={back} />
                    <Content>
                      <h2 className="text-[22px] font-bold">Book your Preferred Pro</h2>
                      <ProRow id={id} saved={preferredProStatus(s.saved, s.today) === "trusted"} />
                      <Section label="Professional">
                        {[j.name, j.alternate].map((name) => (
                          <Chip
                            key={name}
                            on={s.professional === name}
                            onClick={() => update({ professional: name, slot: "" })}
                          >
                            {name}
                            {name === j.name ? " · Preferred" : " · Available"}
                          </Chip>
                        ))}
                      </Section>
                      <Section label="Booking options">
                        <Chip on={s.mode === "pro"} onClick={() => update({ mode: "pro" })}>
                          Professional first
                        </Chip>
                        <Chip
                          on={s.mode === "services"}
                          onClick={() => update({ mode: "services" })}
                        >
                          With services
                        </Chip>
                      </Section>
                      <div>
                        <p className="font-semibold">{date}</p>
                        {s.smart && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Your preference: {s.prefs.day} · {s.prefs.time}
                            {s.prefs.window && ` · ${s.prefs.window}`}
                          </p>
                        )}
                        {!s.available && s.professional === j.name && (
                          <p className="mt-2 text-xs text-muted-foreground">
                            {j.name} isn’t available in your preferred window. Choose a different
                            time or {j.alternate}.
                          </p>
                        )}
                      </div>
                      <Section label="Available appointment windows">
                        {TIME_WINDOWS.map((w) => (
                          <Chip
                            key={w}
                            on={s.slot === w}
                            disabled={!slots.includes(w)}
                            onClick={() => update({ slot: w })}
                          >
                            {w}
                          </Chip>
                        ))}
                      </Section>
                      {s.mode === "services" ? (
                        <>
                          <ServiceList
                            services={catalogue}
                            selected={s.bookingServices}
                            onToggle={(name) => toggle(name)}
                            compact
                          />
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => explore("booking")}
                          >
                            <Search /> Explore more services
                          </Button>
                          <PriceSummary names={s.bookingServices} catalogue={catalogue} />
                        </>
                      ) : (
                        <Note>
                          You can add or update services up to 2 hours before your appointment,
                          subject to availability and applicable booking conditions. Services are
                          not selected yet; no service payment is taken now.
                        </Note>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Sample appointment dates and prices · no real booking or payment
                      </p>
                    </Content>
                    <Footer>
                      {s.mode === "services" && (
                        <p className="mb-2 text-sm font-semibold">Final total: {rupee(total)}</p>
                      )}
                      <Cta
                        disabled={
                          !s.slot ||
                          !slots.includes(s.slot) ||
                          (s.mode === "services" && s.bookingServices.length === 0)
                        }
                        onClick={() => (s.mode === "pro" ? confirm() : go("review"))}
                      >
                        {s.mode === "pro"
                          ? `Confirm ${s.professional}`
                          : "Review & Confirm Booking"}
                      </Cta>
                    </Footer>
                  </>
                )}
                {s.screen === "review" && (
                  <>
                    <Header
                      title={s.exploreFor === "amend" ? "Review service update" : "Review booking"}
                      onBack={back}
                    />
                    <Content>
                      <h2 className="text-xl font-bold">
                        {s.exploreFor === "amend" ? "Your updated session" : "Your booking summary"}
                      </h2>
                      <SummaryRow
                        label="Professional"
                        value={
                          s.exploreFor === "amend"
                            ? (s.appointment?.professional ?? j.name)
                            : s.professional
                        }
                      />
                      <SummaryRow
                        label="Date & time"
                        value={
                          s.exploreFor === "amend"
                            ? `${s.appointment?.date} · ${s.appointment?.window}`
                            : `${date} · ${s.slot}`
                        }
                      />
                      <PriceSummary names={s.bookingServices} catalogue={catalogue} />
                      <Note>
                        Additional services are subject to professional availability, appointment
                        duration and booking rules. Confirm the final total below. This
                        demonstration takes no payment.
                      </Note>
                    </Content>
                    <Footer>
                      <Cta
                        disabled={s.exploreFor === "amend" && !canAmendServices(s.hoursRemaining)}
                        onClick={s.exploreFor === "amend" ? saveAmendment : confirm}
                      >
                        {s.exploreFor === "amend" ? "Confirm service update" : "Confirm booking"} ·{" "}
                        {rupee(total)}
                      </Cta>
                    </Footer>
                  </>
                )}
                {s.screen === "confirmed" && s.appointment && (
                  <>
                    <Header title="Appointment confirmation" onBack={back} />
                    <Content>
                      <div className="text-center">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="h-7 w-7" />
                        </span>
                        <h2 className="mt-4 text-[22px] font-bold">Booking confirmed</h2>
                        {s.appointment.professional === j.name ? (
                          <Photo
                            src={j.portrait}
                            alt={`${j.name}, ${j.expertise}`}
                            className="mx-auto mt-4 h-24 w-24 rounded-lg"
                          />
                        ) : (
                          <div className="mx-auto mt-4 flex h-24 w-24 items-center justify-center rounded-lg bg-secondary">
                            <User className="h-10 w-10 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <SummaryRow label="Professional" value={s.appointment.professional} />
                      <SummaryRow
                        label="Appointment"
                        value={`${s.appointment.date} · ${s.appointment.window}`}
                      />
                      <SummaryRow label="Status" value="Confirmed" />
                      <SummaryRow
                        label="Services"
                        value={
                          s.appointment.services.length
                            ? s.appointment.services.join(", ")
                            : "To be added / Not selected yet"
                        }
                      />
                      <SummaryRow
                        label="Final total"
                        value={
                          s.appointment.services.length
                            ? rupee(s.appointment.total)
                            : "₹0 now · services priced when added"
                        }
                      />
                      <h3 className="font-semibold">Want to add anything to your session?</h3>
                      <Button
                        variant="outline"
                        className="w-full"
                        disabled={!canAmendServices(s.hoursRemaining)}
                        onClick={() => explore("amend")}
                      >
                        Add services
                      </Button>
                      <Note>
                        {canAmendServices(s.hoursRemaining)
                          ? "Add or update services up to 2 hours before your appointment. Additional services are subject to professional availability, appointment duration and booking rules."
                          : "Service changes are closed: your appointment is less than 2 hours away."}
                      </Note>
                      <p className="text-xs text-muted-foreground">
                        Demo confirmation · no real booking or payment taken
                      </p>
                    </Content>
                    <Footer>
                      <Cta onClick={home}>Done</Cta>
                    </Footer>
                  </>
                )}
                {s.screen === "preappt" && (
                  <>
                    <Header title="Choose services" onBack={home} />
                    <Content>
                      <p className="text-xs text-muted-foreground">
                        Your appointment with {j.name} starts in {s.preLeadHours} hours.
                      </p>
                      <ProRow
                        id={id}
                        saved={preferredProStatus(s.saved, s.today) === "trusted"}
                      />
                      <h2 className="text-[22px] font-bold">Make the most of your visit</h2>
                      <p className="text-sm text-muted-foreground">
                        {PRE_APPOINTMENT[id].body}
                      </p>
                      <ServiceList
                        services={preCatalogue}
                        selected={s.preSelection}
                        onToggle={(name) => togglePre(id, name)}
                      />
                      <PriceSummary names={s.preSelection} catalogue={catalogue} />
                      <Note>
                        Choose only the services you want. Nothing is charged until you review and
                        confirm.
                      </Note>
                    </Content>
                    <Footer>
                      <p className="mb-2 text-xs text-muted-foreground">
                        {s.preSelection.length} selected · {rupee(preTotal)} including fee
                      </p>
                      <Cta
                        disabled={!canConfirmAdditionalServices(s.preSelection)}
                        onClick={() => go("presummary")}
                      >
                        Review selected services
                      </Cta>
                    </Footer>
                  </>
                )}
                {s.screen === "presummary" && (
                  <>
                    <Header title="Confirm services" onBack={back} />
                    <Content>
                      <h2 className="text-[22px] font-bold">Your selected services</h2>
                      <ProRow
                        id={id}
                        saved={preferredProStatus(s.saved, s.today) === "trusted"}
                      />
                      {s.preSelection.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No services selected.</p>
                      ) : (
                        <section className="divide-y rounded-lg border px-3">
                          {s.preSelection.map((name) => {
                            const service = catalogue.find((item) => item.name === name);
                            if (!service) return null;
                            return (
                              <div key={name} className="flex items-center gap-3 py-3">
                                <Photo
                                  src={service.image}
                                  alt={`${service.name} service`}
                                  className="h-12 w-12 shrink-0 rounded-md"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium">{service.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {service.mins} mins · {rupee(service.price)}
                                  </p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Remove ${service.name}`}
                                  className="h-8 w-8 shrink-0"
                                  onClick={() => togglePre(id, service.name)}
                                >
                                  <X />
                                </Button>
                              </div>
                            );
                          })}
                        </section>
                      )}
                      <PriceSummary names={s.preSelection} catalogue={catalogue} />
                      <Note>
                        Your appointment time does not change. Nothing is charged until you press
                        confirm. This demonstration takes no payment.
                      </Note>
                    </Content>
                    <Footer>
                      <Cta
                        disabled={!canConfirmAdditionalServices(s.preSelection)}
                        onClick={confirmPreServices}
                      >
                        Confirm services · {rupee(preTotal)}
                      </Cta>
                    </Footer>
                  </>
                )}
                {s.screen === "preconfirmed" && s.preConfirmed && (
                  <>
                    <Header title="Services confirmed" onBack={home} />
                    <Content>
                      <div className="text-center">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="h-7 w-7" />
                        </span>
                        <h2 className="mt-4 text-[22px] font-bold">Services confirmed</h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {j.name} will see your selected services before the appointment.
                        </p>
                      </div>
                      <SummaryRow label="Professional" value={j.name} />
                      <SummaryRow
                        label="Appointment"
                        value={`Starts in ${s.preLeadHours} hours`}
                      />
                      <SummaryRow
                        label="Services"
                        value={s.preSelection.join(", ") || "None selected"}
                      />
                      <SummaryRow
                        label="Final amount"
                        value={
                          s.preSelection.length
                            ? rupee(bookingTotal(s.preSelection, catalogue))
                            : "₹0"
                        }
                      />
                      <Note>
                        {PREFERRED_PRO_AVAILABILITY_MESSAGE} Demo confirmation · no payment taken.
                      </Note>
                    </Content>
                    <Footer>
                      <Cta onClick={home}>Done</Cta>
                    </Footer>
                  </>
                )}
              </>
            )}
          </div>
          {journey && s.notification !== null && (
            <PushNotification
              id={id}
              elapsed={s.notification - s.lastService}
              prefs={s.smart ? s.prefs : null}
              onBook={book}
              onIgnore={ignore}
            />
          )}
          {journey && s.checkin && <CheckinNotification id={id} onAnswer={answer} />}
          {simOverlay?.kind === "rebook" && (
            <SimRebookingNotification
              id={simOverlay.journey}
              day={simOverlay.day}
              prefs={
                simOverlay.viaPrefs && states[simOverlay.journey].smart
                  ? states[simOverlay.journey].prefs
                  : null
              }
              date={simDate}
              onBook={() => {
                const t = simOverlay.journey;
                const st = states[t];
                setSimOverlay(null);
                setJourney(t);
                goFor(t, "booking", {
                  professional: JOURNEYS[t].name,
                  bookingServices: st.smart ? [...st.prefs.services] : [],
                  slot: st.smart ? st.prefs.window || TIME_WINDOWS[0] || "" : "",
                  mode: "pro",
                  exploreFor: "booking",
                });
              }}
              onDismiss={() => setSimOverlay(null)}
            />
          )}
          {simOverlay?.kind === "preappt" && (
            <PreAppointmentNotification
              id={simOverlay.journey}
              hours={simOverlay.hours}
              selected={states[simOverlay.journey].preSelection}
              onToggle={(name) => togglePre(simOverlay.journey, name)}
              onSelect={() => openPreSelection(simOverlay.journey, simOverlay.hours)}
              onConfirm={() => openPreSummary(simOverlay.journey, simOverlay.hours)}
              onDismiss={() => setSimOverlay(null)}
            />
          )}
          {simOverlay?.kind === "checkin" && (
            <CheckinNotification id={simOverlay.journey} onAnswer={answerSimCheckin} />
          )}
          {(journey ? s.toast : homeToast) && (
            <div
              role="status"
              className="absolute inset-x-3 bottom-24 z-40 rounded-lg bg-foreground p-3 text-xs text-background shadow-lg"
            >
              <div className="flex items-start gap-2">
                <span className="flex-1">{journey ? s.toast : homeToast}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 text-background"
                  aria-label="Dismiss message"
                  onClick={() => (journey ? update({ toast: "" }) : setHomeToast(""))}
                >
                  <X />
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
      <ExplainerPanel
        journey={journey}
        saved={s.saved}
        withPrefs={s.smart}
        next={next}
        simJourney={simJourney}
        onSimJourney={(t) => {
          setSimJourney(t);
          setSimNote("");
        }}
        simDay={simDay}
        onSimDay={(day) => {
          setSimDay(day);
          setSimNote("");
        }}
        simScenario={simScenario}
        onSimScenario={(scenario) => {
          setSimScenario(scenario);
          setSimNote("");
        }}
        simDate={simDate}
        onSimDate={setSimDate}
        simNote={simNote}
        onTriggerRebooking={triggerRebooking}
        onResetRebooking={resetRebooking}
        preJourney={preJourney}
        onPreJourney={(t) => {
          setPreJourney(t);
          setPreNote("");
        }}
        preHours={preHours}
        onPreHours={(hours) => {
          setPreHours(hours);
          setPreNote("");
        }}
        preNote={preNote}
        onTriggerPre={triggerPreAppointment}
        onResetPre={resetPreAppointment}
        checkJourney={checkJourney}
        onCheckJourney={(t) => {
          setCheckJourney(t);
          setSimNote("");
        }}
        checkRaised={checkRaised}
        onRaiseConcern={() => setCheckRaised((value) => !value)}
        onTriggerCheckin={triggerSimCheckin}
        onResetCheckin={resetSimCheckin}
        concern={states[checkJourney].concern}
        available={s.available}
        onAvailability={(value) =>
          update({
            available: value,
            ...(!value && s.professional === j.name && s.slot === s.prefs.window
              ? { slot: "" }
              : {}),
          })
        }
        hasAppointment={s.appointment !== null}
        hoursRemaining={s.hoursRemaining}
        onHours={(hoursRemaining) => update({ hoursRemaining })}
      />
    </div>
  );
}

function StatusBar() {
  return (
    <div className="absolute inset-x-0 top-0 z-20 flex h-11 items-center justify-between bg-background px-7 text-[13px] font-semibold">
      <span>9:41</span>
      <span className="absolute left-1/2 top-2 h-6 w-28 -translate-x-1/2 rounded-full bg-foreground" />
      <span>5G ▮▮▮</span>
    </div>
  );
}
function Header({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <div className="flex min-h-14 shrink-0 items-center gap-2 border-b px-3 py-2">
      {onBack && (
        <Button variant="ghost" size="icon" aria-label="Back" onClick={onBack} className="shrink-0">
          <ArrowLeft />
        </Button>
      )}
      <h1 className="min-w-0 text-[16px] font-semibold">{title}</h1>
    </div>
  );
}
function Content({ children }: { children: ReactNode }) {
  return <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5">{children}</div>;
}
function Footer({ children }: { children: ReactNode }) {
  return <div className="shrink-0 border-t bg-background px-4 pb-5 pt-3">{children}</div>;
}
function Cta({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      disabled={disabled}
      onClick={onClick}
      className="h-auto min-h-12 w-full whitespace-normal rounded-lg px-3 py-3 text-sm font-semibold"
    >
      {children}
    </Button>
  );
}
function Photo({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [failed, setFailed] = useState(!src);
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div
        aria-hidden={!failed}
        role={failed ? "img" : undefined}
        aria-label={failed ? alt : undefined}
        className={`flex h-full w-full items-center justify-center ${/bg-/.test(className) ? "" : "bg-secondary"}`}
      >
        <Sparkles className="h-6 w-6 text-muted-foreground" />
      </div>
      {!failed && src && (
        <img
          src={src}
          alt={alt}
          ref={(el) => {
            if (el && el.complete && el.naturalWidth === 0) setFailed(true);
          }}
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}
function ProRow({ id, saved = false }: { id: JourneyId; saved?: boolean }) {
  const j = JOURNEYS[id];
  return (
    <div className="flex items-center gap-3">
      <Photo
        src={j.portrait}
        alt={`${j.name}, ${j.expertise}`}
        className="h-14 w-14 shrink-0 rounded-lg"
      />
      <div className="min-w-0">
        <p className="font-semibold">{j.name}</p>
        <p className="text-xs text-muted-foreground">{j.expertise}</p>
        {saved ? (
          <p className="mt-1 flex items-center gap-1 text-xs text-primary">
            <ShieldCheck className="h-3 w-3" /> Your trusted professional
          </p>
        ) : (
          <p className="mt-1 text-xs text-muted-foreground">{j.preferredBy}</p>
        )}
      </div>
    </div>
  );
}
function Note({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-2.5 rounded-lg bg-secondary p-3 text-xs leading-relaxed text-muted-foreground">
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
function Chip({
  on,
  onClick,
  children,
  disabled = false,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <Button
      variant="outline"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={`h-auto min-h-9 whitespace-normal rounded-md px-3 py-2 text-xs ${on ? "border-foreground bg-foreground text-background hover:bg-foreground hover:text-background" : ""}`}
    >
      {children}
    </Button>
  );
}
function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2.5 text-sm font-semibold">{label}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  );
}
function ServiceList({
  services,
  selected,
  onToggle,
  compact = false,
}: {
  services: Service[];
  selected: string[];
  onToggle: (name: string) => void;
  compact?: boolean;
}) {
  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold">{compact ? "Preferred services" : "Services"}</h3>
      <div className="divide-y">
        {services.map((service) => (
          <div key={service.name} className="flex items-center gap-3 py-3">
            <Photo
              src={service.image}
              alt={`${service.name} service`}
              className={`${compact ? "h-12 w-12" : "h-20 w-20"} shrink-0 rounded-md`}
            />
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-medium">{service.name}</h4>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{service.desc}</p>
              <p className="mt-1 text-xs font-medium">
                {service.mins} mins · {rupee(service.price)}
              </p>
            </div>
            <Button
              variant="outline"
              aria-label={`${selected.includes(service.name) ? "Remove" : "Add"} ${service.name}`}
              aria-pressed={selected.includes(service.name)}
              size="icon"
              className={`h-8 w-8 shrink-0 ${selected.includes(service.name) ? "border-primary bg-primary/10 text-primary" : "text-primary"}`}
              onClick={() => onToggle(service.name)}
            >
              {selected.includes(service.name) ? <Check /> : <span className="text-lg">+</span>}
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b pb-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium">{value}</p>
    </div>
  );
}
function PreferenceSummary({ prefs }: { prefs: Preferences }) {
  return (
    <div className="space-y-3">
      <SummaryRow label="Preferred day" value={prefs.day} />
      <SummaryRow
        label="Preferred time"
        value={`${prefs.time}${prefs.window ? ` · ${prefs.window}` : ""}`}
      />
      <SummaryRow
        label="Preferred services"
        value={prefs.services.join(", ") || "Choose when booking"}
      />
    </div>
  );
}
function BookingConditions({ name }: { name: string }) {
  return (
    <Note>
      We’ll prioritise {name} when matching your next booking, based on availability. If {name}{" "}
      isn’t available, you can choose another professional or a different time. Saving {name} does
      not confirm a booking or reserve a slot. You only confirm when you review and place your
      booking.
    </Note>
  );
}
function PriceSummary({ names, catalogue }: { names: string[]; catalogue: Service[] }) {
  return (
    <section className="space-y-2 border-y py-3">
      <h3 className="text-sm font-semibold">Price breakdown</h3>
      {names.map((name) => (
        <div key={name} className="flex justify-between gap-3 text-xs">
          <span>{name}</span>
          <span>{rupee(catalogue.find((service) => service.name === name)?.price ?? 0)}</span>
        </div>
      ))}
      {names.length > 0 && (
        <div className="flex justify-between text-xs">
          <span>Taxes and fee</span>
          <span>{rupee(BOOKING_FEE)}</span>
        </div>
      )}
      <div className="flex justify-between gap-3 border-t pt-2 text-sm font-semibold">
        <span>Final total</span>
        <span>{rupee(bookingTotal(names, catalogue))}</span>
      </div>
    </section>
  );
}
function PushNotification({
  id,
  elapsed,
  prefs,
  onBook,
  onIgnore,
}: {
  id: JourneyId;
  elapsed: number;
  prefs: Preferences | null;
  onBook: () => void;
  onIgnore: () => void;
}) {
  const j = JOURNEYS[id];
  return (
    <div
      role="dialog"
      aria-label="ProConnect notification"
      className="absolute inset-0 z-30 overflow-y-auto bg-foreground/30 p-3 pt-14"
    >
      <div className="rounded-lg border bg-background p-4 shadow-xl">
        <div className="flex items-center gap-2">
          <span className="rounded bg-foreground p-1 text-xs font-semibold text-background">
            UC
          </span>
          <span className="text-xs font-semibold">Urban Company</span>
          <span className="text-xs text-muted-foreground">· now</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss notification"
            className="ml-auto h-6 w-6"
            onClick={onIgnore}
          >
            <X />
          </Button>
        </div>
        <div className="mt-4 flex gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">
              {id === "women" ? "Hey Vandana! Summer is here ☀️" : "Hey! Time for a fresh look? ✂️"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {id === "women"
                ? "Time for a little self-care refresh?"
                : "Ready for your next grooming session?"}
            </p>
          </div>
          <Photo
            src={j.portrait}
            alt={`${j.name}, ${j.expertise}`}
            className="h-16 w-16 shrink-0 rounded-lg"
          />
        </div>
        <p className="mt-4 text-sm leading-relaxed">
          Your Preferred Pro, {j.name}, may be available
          {prefs && prefs.day !== "No preference" ? ` this ${prefs.day.toLowerCase()}` : ""}.
          {prefs && (prefs.time !== "No preference" || prefs.window)
            ? ` Your saved time: ${prefs.time}${prefs.window ? ` · ${prefs.window}` : ""}.`
            : " Check available slots for your next session."}
        </p>
        <p className="mt-3 text-sm font-medium">Would you like to book {j.name}?</p>
        <p className="mt-2 text-xs text-muted-foreground">
          It’s been {elapsed} days since your last completed service.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={onIgnore}>
            Ignore
          </Button>
          <Button onClick={onBook}>Book {j.name}</Button>
        </div>
      </div>
    </div>
  );
}

const CATEGORY_TILES: {
  label: string;
  icon: string;
  mins?: number;
  id?: JourneyId;
}[] = [
  { label: "InstallHelp by UC", icon: installHelpIcon },
  { label: "Women's Salon & Spa", icon: womensSalonIcon, mins: 44, id: "women" },
  { label: "Men's Salon & Massage", icon: mensSalonIcon, mins: 44, id: "men" },
  { label: "Cleaning & Pest Control", icon: cleaningIcon, mins: 46 },
  { label: "Wall Makeover", icon: wallMakeoverIcon },
  { label: "Painting & Upgrade", icon: paintingIcon },
  { label: "AC & Appliance Repair", icon: acApplianceIcon, mins: 25 },
  { label: "Electrician, Plumber & Carpenter", icon: electricianIcon, mins: 25 },
];

function ProfileScreen({
  id,
  saved,
  served,
  onBack,
  onBook,
  onBookWithServices,
  onChat,
}: {
  id: JourneyId;
  saved: boolean;
  served: boolean;
  onBack: () => void;
  onBook: () => void;
  onBookWithServices: () => void;
  onChat: () => void;
}) {
  const professional = JOURNEYS[id];
  const services = CATALOGUES[id];
  return (
    <>
      <Header title={`${professional.name}'s profile`} onBack={onBack} />
      <Content>
        <div className="flex items-center gap-3">
          <Photo
            src={professional.portrait}
            alt={`${professional.name}, ${professional.expertise}`}
            className="h-24 w-24 shrink-0 rounded-xl"
          />
          <div className="min-w-0">
            <h2 className="text-xl font-bold">{professional.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{professional.expertise}</p>
            <p className="mt-2 flex items-center gap-1 text-sm font-semibold">
              <Star className="h-4 w-4 fill-current text-primary" /> {professional.rating} · {professional.reviewCount}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-primary">
              <ShieldCheck className="h-3 w-3" />
              {saved ? "Your trusted professional" : professional.preferredBy}
            </p>
          </div>
        </div>
        <Note>{professional.bio}</Note>
        <section>
          <h3 className="text-sm font-semibold">Specialties</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {professional.specialties.map((specialty) => (
              <span key={specialty} className="rounded-full bg-secondary px-3 py-1.5 text-xs">
                {specialty}
              </span>
            ))}
          </div>
        </section>
        <section>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Services</h3>
            <span className="text-xs text-muted-foreground">Sample prices</span>
          </div>
          <div className="mt-2 divide-y rounded-lg border px-3">
            {services.map((service) => (
              <div key={service.name} className="flex items-center gap-3 py-3">
                <Photo src={service.image} alt={service.name} className="h-12 w-12 shrink-0 rounded-md" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{service.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {service.mins} mins · {rupee(service.price)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <Note>{PREFERRED_PRO_AVAILABILITY_MESSAGE} Saving {professional.name} does not reserve a slot.</Note>
        <section className="rounded-lg border p-3">
          <h3 className="text-sm font-semibold">Post-service support</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {served
              ? `Have a question after your session? Chat with ${professional.name}.`
              : `Ask ${professional.name} a pre-service question. Post-service support starts after a completed service.`}
          </p>
          <Button variant="outline" className="mt-3 w-full" onClick={onChat}>
            <MessageCircle /> Chat with {professional.name}
          </Button>
        </section>
      </Content>
      <Footer>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="h-auto min-h-11 whitespace-normal py-2 text-xs" onClick={onBookWithServices}>
            Choose services
          </Button>
          <Cta onClick={onBook}>Book with {professional.name}</Cta>
        </div>
      </Footer>
    </>
  );
}

function UcHome({
  states,
  active,
  onCard,
  onNav,
  onSearch,
  onInfo,
}: {
  states: Record<JourneyId, JourneyState>;
  active: JourneyId | null;
  onCard: (id: JourneyId, action: CardAction) => void;
  onNav: (name: string) => void;
  onSearch: () => void;
  onInfo: (message: string) => void;
}) {
  const popular = [
    ...CATALOGUES.women.slice(0, 2).map((x) => ({ ...x, id: "women" as JourneyId })),
    ...CATALOGUES.men.slice(0, 2).map((x) => ({ ...x, id: "men" as JourneyId })),
  ];
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="bg-[#3f9fdc] px-4 pb-3 pt-3 text-white">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-2xl font-bold leading-tight">In 25 mins</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-white/95">
                <span className="truncate">Home · 17th A Cross Rd, 5th Phase, J P Nagar</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0" />
              </p>
            </div>
            <div className="flex shrink-0 items-start gap-2">
              <div className="flex w-9 flex-col items-center rounded-lg bg-white px-1 py-1 text-[10px] font-semibold leading-tight text-foreground shadow-sm">
                <Wallet className="h-4 w-4 text-[#3f9fdc]" />₹0
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm">
                <User className="h-5 w-5 text-[#3f9fdc]" />
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onSearch}
            className="mt-3 flex w-full items-center gap-2 rounded-full bg-white px-4 py-2.5 text-left text-sm text-muted-foreground shadow-sm"
          >
            <Search className="h-4 w-4 shrink-0" /> Search for a service
          </button>
        </div>
        <div className="relative">
          <Photo
            src={summer.url}
            alt="All-new massage therapies"
            className="h-40 w-full bg-[#bfe2f7]"
          />
          <div className="absolute inset-0 bg-black/15" aria-hidden />
          <p className="absolute right-4 top-8 w-36 text-right text-xl font-bold leading-tight text-white">
            All-new massage therapies
          </p>
          <div className="absolute bottom-2.5 right-4 flex gap-1" aria-hidden>
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className={`h-1.5 w-1.5 rounded-full ${dot === 0 ? "bg-white" : "bg-white/50"}`}
              />
            ))}
          </div>
        </div>
        <section aria-label="Your Preferred Pros" className="space-y-3 px-4 pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[17px] font-semibold">Your Preferred Pros</p>
            <span className="text-[10px] text-muted-foreground">Sample data</span>
          </div>
          {(["women", "men"] as JourneyId[]).map((key) => (
            <PreferredCard key={key} id={key} st={states[key]} onCard={onCard} />
          ))}
        </section>
        {active && states[active].verified && (
          <div className="px-4 pt-3">
            <SupportCard id={active} onChat={() => onCard(active, "chat")} />
          </div>
        )}
        <div className="px-4 pt-5">
          <p className="text-[15px] font-semibold">What are you looking for?</p>
          <div className="mt-3 grid grid-cols-4 gap-x-2 gap-y-4">
            {CATEGORY_TILES.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() =>
                  c.id
                    ? onCard(c.id, "start")
                    : onInfo(`${c.label} is not part of this beauty and grooming prototype.`)
                }
                className="min-w-0 text-center"
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-[#f4f4f5]">
                  <img
                    src={c.icon}
                    alt={c.label}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  {c.mins !== undefined && (
                    <span className="absolute bottom-1 left-1 rounded bg-white/95 px-1 py-[1px] text-[9px] font-semibold text-emerald-600 shadow-sm">
                      {c.mins} mins
                    </span>
                  )}
                </div>
                <span className="mt-1 block text-[10px] leading-tight">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="px-4 pt-5">
          <p className="text-[15px] font-semibold">Most booked services</p>
          <div className="mt-2 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {popular.map((x) => (
              <div key={x.name} className="w-28 shrink-0">
                <Photo src={x.image} alt={x.name} className="h-24 w-28 rounded-lg" />
                <p className="mt-1.5 text-xs font-medium leading-tight">{x.name}</p>
                <p className="text-[11px] text-muted-foreground">{rupee(x.price)} · sample</p>
              </div>
            ))}
          </div>
        </div>
        <div className="px-4 pt-5">
          <p className="text-[15px] font-semibold">In the spotlight</p>
          <div className="mt-2 divide-y rounded-lg border px-3">
            {[...CATALOGUES.women.slice(1, 3), ...CATALOGUES.men.slice(2, 4)].map((service) => (
              <div key={service.name} className="flex items-center gap-3 py-2.5">
                <Photo
                  src={service.image}
                  alt={service.name}
                  className="h-10 w-10 shrink-0 rounded-md"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium">{service.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {service.mins} mins · {rupee(service.price)}
                  </p>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>
        <div className="mx-4 mt-5 rounded-lg bg-secondary p-3">
          <p className="text-xs text-muted-foreground">UC Plus</p>
          <p className="text-sm font-semibold">Save on salon and grooming bookings</p>
        </div>
      </div>
      <nav className="grid shrink-0 grid-cols-4 border-t pb-5 pt-2">
        {[
          { Icon: Home, name: "Home" },
          { Icon: CalendarCheck, name: "Bookings" },
          { Icon: Heart, name: "ProConnect" },
          { Icon: User, name: "Account" },
        ].map(({ Icon, name }) => (
          <Button
            key={name}
            variant="ghost"
            className="h-auto flex-col gap-1 px-1 text-[10px]"
            onClick={() => onNav(name)}
          >
            <Icon className="h-5 w-5" />
            {name}
          </Button>
        ))}
      </nav>
    </>
  );
}
function PreferredCard({
  id,
  st,
  onCard,
}: {
  id: JourneyId;
  st: JourneyState;
  onCard: (id: JourneyId, action: CardAction) => void;
}) {
  const j = JOURNEYS[id];
  const saved = preferredProStatus(st.saved, st.today) === "trusted";
  return (
    <div className="rounded-xl border p-3 shadow-sm">
      <div className="flex items-start gap-3">
        <button type="button" onClick={() => onCard(id, "profile")} className="shrink-0">
          <Photo
            src={j.portrait}
            alt={`${j.name}, ${j.expertise}`}
            className="h-14 w-14 rounded-lg"
          />
        </button>
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onCard(id, "profile")}
            className="block text-left"
          >
            <p className="text-base font-semibold leading-tight">{j.name}</p>
          </button>
          <p className="mt-0.5 text-xs text-muted-foreground">{j.expertise}</p>
          {saved ? (
            <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-primary">
              <ShieldCheck className="h-3 w-3" /> Your trusted professional
            </p>
          ) : (
            <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
              <Star className="h-3 w-3" /> {j.rating} · {j.preferredBy} · sample data
            </p>
          )}
        </div>
      </div>
      {saved && (
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          {PREFERRED_PRO_AVAILABILITY_MESSAGE}
        </p>
      )}
      {saved ? (
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <Button className="h-auto min-h-9 py-2 text-xs" onClick={() => onCard(id, "book")}>
            Book {j.name}
          </Button>
          <Button
            variant="outline"
            className="h-auto min-h-9 py-2 text-xs"
            onClick={() => onCard(id, st.smart ? "edit" : "prefs")}
          >
            {st.smart ? "Edit Smart Preferences" : "Set Smart Preferences"}
          </Button>
        </div>
      ) : (
        <Button
          className="mt-2.5 h-auto min-h-10 w-full whitespace-normal py-2.5 text-xs"
          onClick={() => onCard(id, "save")}
        >
          Save {j.name} as your Preferred Pro for 90 days
        </Button>
      )}
      <Button
        variant="outline"
        className="mt-2 h-auto min-h-10 w-full whitespace-normal py-2.5 text-xs"
        onClick={() => onCard(id, "chat")}
      >
        <MessageCircle /> Need help after your service? Chat with {j.name}
      </Button>
    </div>
  );
}
function SupportCard({ id, onChat }: { id: JourneyId; onChat: () => void }) {
  const j = JOURNEYS[id];
  return (
    <section className="rounded-lg border p-3" aria-label="Need help after your service?">
      <p className="text-sm font-semibold">Need help after your service?</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Have a question or need guidance after your session? Connect with your professional.
      </p>
      <Button
        variant="outline"
        className="mt-3 h-auto min-h-9 w-full py-2 text-xs"
        onClick={onChat}
      >
        <MessageCircle /> Chat with {j.name}
      </Button>
    </section>
  );
}
function ChatScreen({
  id,
  messages,
  served,
  onSend,
  onBack,
}: {
  id: JourneyId;
  messages: { from: "customer" | "pro"; text: string; time: string }[];
  served: boolean;
  onSend: (text: string) => void;
  onBack: () => void;
}) {
  const j = JOURNEYS[id];
  const sup = SUPPORT[id];
  const [text, setText] = useState(
    messages.length ? "" : served ? sup.opener : sup.preServiceOpener,
  );
  return (
    <>
      <div className="flex min-h-14 shrink-0 items-center gap-2 border-b px-3 py-2">
        <Button variant="ghost" size="icon" aria-label="Back" onClick={onBack} className="shrink-0">
          <ArrowLeft />
        </Button>
        <Photo
          src={j.portrait}
          alt={`${j.name}, ${j.expertise}`}
          className="h-9 w-9 shrink-0 rounded-full"
        />
        <div className="min-w-0">
          <h1 className="text-sm font-semibold">{j.name}</h1>
          <p className="text-[11px] text-muted-foreground">
            {j.expertise} · {served ? "Service support" : "Pre-service questions"}
          </p>
        </div>
      </div>
      <div
        className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-secondary px-4 py-4"
        aria-label={`Conversation with ${j.name}`}
      >
        {served ? (
          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            Service guidance only, not medical advice. For severe, worsening or persistent symptoms,
            please see a qualified healthcare professional.
          </p>
        ) : (
          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            Pre-service questions only. {j.name} has not completed a service with you yet, so there
            is no post-service support conversation.
          </p>
        )}
        {messages.length === 0 && (
          <p className="text-center text-xs text-muted-foreground">
            {served
              ? `Ask ${j.name} about your recent ${id === "women" ? "beauty" : "grooming"} session.`
              : `Ask ${j.name} a question before your appointment.`}
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.from === "customer" ? "justify-end" : ""}`}>
            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${m.from === "customer" ? "bg-primary text-primary-foreground" : "border bg-background"}`}
            >
              <p>{m.text}</p>
              <p className="mt-1 text-[10px] opacity-70">{m.time}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="shrink-0 border-t bg-background px-3 pb-5 pt-2">
        <div className="flex gap-1.5 overflow-x-auto pb-2">
          {sup.topics.map((t) => (
            <Button
              key={t}
              variant="outline"
              size="sm"
              className="h-7 shrink-0 rounded-full px-3 text-[11px]"
              style={{ whiteSpace: "nowrap" }}
              onClick={() => setText(`I have a question about ${t.toLowerCase()}.`)}
            >
              {t}
            </Button>
          ))}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            onSend(text.trim());
            setText("");
          }}
        >
          <input
            aria-label={`Message ${j.name}`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message"
            className="h-10 min-w-0 flex-1 rounded-lg border px-3 text-sm outline-hidden focus:border-primary"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Send message"
            className="h-10 w-10 shrink-0"
          >
            <Send />
          </Button>
        </form>
      </div>
    </>
  );
}
function CheckinNotification({
  id,
  onAnswer,
}: {
  id: JourneyId;
  onAnswer: (positive: boolean) => void;
}) {
  const j = JOURNEYS[id];
  const sup = SUPPORT[id];
  return (
    <div
      role="dialog"
      aria-label="24-hour check-in"
      className="absolute inset-0 z-30 bg-foreground/30 p-3 pt-14"
    >
      <div className="rounded-lg border bg-background p-4 shadow-xl">
        <div className="flex items-center gap-2">
          <span className="rounded bg-foreground p-1 text-xs font-semibold text-background">
            UC
          </span>
          <span className="text-xs font-semibold">Urban Company</span>
          <span className="text-xs text-muted-foreground">· 24 hours later</span>
        </div>
        <div className="mt-4 flex gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">{sup.checkinTitle}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{sup.checkinBody}</p>
          </div>
          <Photo
            src={j.portrait}
            alt={`${j.name}, ${j.expertise}`}
            className="h-14 w-14 shrink-0 rounded-lg"
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="outline" className="h-auto min-h-9 py-2" onClick={() => onAnswer(false)}>
            I still need help
          </Button>
          <Button className="h-auto min-h-9 py-2" onClick={() => onAnswer(true)}>
            {sup.positive}
          </Button>
        </div>
      </div>
    </div>
  );
}

function SimRebookingNotification({
  id,
  day,
  prefs,
  date,
  onBook,
  onDismiss,
}: {
  id: JourneyId;
  day: number;
  prefs: Preferences | null;
  date: string;
  onBook: () => void;
  onDismiss: () => void;
}) {
  const j = JOURNEYS[id];
  const expired = day >= 90;
  return (
    <div
      role="dialog"
      aria-label="Smart rebooking notification preview"
      className="absolute inset-0 z-30 overflow-y-auto bg-foreground/30 p-3 pt-14"
    >
      <div className="rounded-lg border bg-background p-4 shadow-xl">
        <div className="flex items-center gap-2">
          <span className="rounded bg-foreground p-1 text-xs font-semibold text-background">UC</span>
          <span className="text-xs font-semibold">Urban Company</span>
          <span className="text-xs text-muted-foreground">
            · {date ? date.replace("T", " ") : `day ${day}`}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss notification"
            className="ml-auto h-6 w-6"
            onClick={onDismiss}
          >
            <X />
          </Button>
        </div>
        {expired ? (
          <>
            <h2 className="mt-4 text-base font-semibold">
              Preference expired · notifications stopped
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {j.name}'s 90-day Preferred Pro period has ended. No rebooking reminder is sent on day
              90. Save {j.name} again to restart the 90-day period.
            </p>
            <Button className="mt-4 w-full" onClick={onDismiss}>
              Close
            </Button>
          </>
        ) : (
          <>
            <div className="mt-4 flex gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold">
                  {id === "women"
                    ? "Hey Vandana! Time for a little self-care?"
                    : "Hey! Ready for your next grooming session?"}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {id === "women"
                    ? "Your preferred beauty professional may be free soon."
                    : "Your preferred grooming professional may be free soon."}
                </p>
              </div>
              <Photo
                src={j.portrait}
                alt={`${j.name}, ${j.expertise}`}
                className="h-16 w-16 shrink-0 rounded-lg"
              />
            </div>
            <p className="mt-4 text-sm leading-relaxed">
              Your Preferred Pro, {j.name}, may be available for your next booking.
            </p>
            {prefs && (
              <p className="mt-2 text-xs text-muted-foreground">
                Saved preference: {prefs.day} · {prefs.time}
                {prefs.window ? ` · ${prefs.window}` : ""}.
              </p>
            )}
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {PREFERRED_PRO_AVAILABILITY_MESSAGE}
            </p>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Test preview · day {day} since saving. Ignoring this reminder changes nothing.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={onDismiss}>
                Not now
              </Button>
              <Button onClick={onBook}>Book {j.name}</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function PreAppointmentNotification({
  id,
  hours,
  selected,
  onToggle,
  onSelect,
  onConfirm,
  onDismiss,
}: {
  id: JourneyId;
  hours: number;
  selected: string[];
  onToggle: (name: string) => void;
  onSelect: () => void;
  onConfirm: () => void;
  onDismiss: () => void;
}) {
  const j = JOURNEYS[id];
  const copy = PRE_APPOINTMENT[id];
  const catalogue = CATALOGUES[id];
  const offered = catalogue.filter((service) =>
    PRE_APPOINTMENT_SERVICES[id].includes(service.name),
  );
  const total = bookingTotal(selected, catalogue);
  return (
    <div
      role="dialog"
      aria-label="Pre-appointment service selection"
      className="absolute inset-0 z-30 overflow-y-auto bg-foreground/30 p-3 pt-14"
    >
      <div className="rounded-lg border bg-background p-4 shadow-xl">
        <div className="flex items-center gap-2">
          <span className="rounded bg-foreground p-1 text-xs font-semibold text-background">UC</span>
          <span className="text-xs font-semibold">Urban Company</span>
          <span className="text-xs text-muted-foreground">· {hours} hours before</span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss notification"
            className="ml-auto h-6 w-6"
            onClick={onDismiss}
          >
            <X />
          </Button>
        </div>
        <div className="mt-3 flex gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold leading-snug">{copy.title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{copy.body}</p>
          </div>
          <Photo
            src={j.portrait}
            alt={`${j.name}, ${j.expertise}`}
            className="h-14 w-14 shrink-0 rounded-lg"
          />
        </div>
        <p className="mt-3 text-[11px] font-semibold">Selectable services</p>
        <div className="mt-2 space-y-2">
          {offered.map((service) => {
            const on = selected.includes(service.name);
            return (
              <button
                key={service.name}
                type="button"
                aria-pressed={on}
                onClick={() => onToggle(service.name)}
                className={`flex w-full items-center gap-2 rounded-lg border p-2 text-left ${on ? "border-primary bg-primary/5" : ""}`}
              >
                <Photo
                  src={service.image}
                  alt={`${service.name} service`}
                  className="h-10 w-10 shrink-0 rounded-md"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium">{service.name}</span>
                  <span className="block text-[10px] text-muted-foreground">
                    {service.mins} mins · {rupee(service.price)}
                  </span>
                </span>
                {on ? (
                  <Check className="h-4 w-4 shrink-0 text-primary" />
                ) : (
                  <span className="shrink-0 text-base text-primary">+</span>
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground">
          {selected.length} selected · {rupee(total)} including fee
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button variant="outline" className="h-auto min-h-9 whitespace-normal py-2 text-xs" onClick={onSelect}>
            Select services
          </Button>
          <Button
            className="h-auto min-h-9 whitespace-normal py-2 text-xs"
            disabled={!canConfirmAdditionalServices(selected)}
            onClick={onConfirm}
          >
            Confirm services
          </Button>
        </div>
        <Button variant="ghost" className="mt-1 w-full text-[11px]" onClick={onDismiss}>
          Not now
        </Button>
      </div>
    </div>
  );
}
