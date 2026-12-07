import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarCheck, Clock, Zap, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const DEVICES = ["iPhone", "Samsung Galaxy", "iPad / Tablet", "MacBook / Laptop", "Game Console", "Not sure — needs a diagnostic"];
const SERVICES = ["Diagnostic", "Screen Repair", "Battery Replacement", "Charging Port", "Water Damage", "Other"];
const empty = { name: "", phone: "", email: "", device: "", service: "", date: "", time: "", notes: "" };
const EASE = [0.16, 1, 0.3, 1];

const localDateString = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};
const sanDiegoNow = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type)?.value || "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
};
const todayStr = () => sanDiegoNow().date;
const timeToMinutes = (time) => {
  const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(time);
  if (!match) return Number.POSITIVE_INFINITY;
  let hour = Number(match[1]) % 12;
  if (match[3] === "PM") hour += 12;
  return hour * 60 + Number(match[2]);
};
const formatTime = (minutes) => {
  const h24 = Math.floor(minutes / 60);
  const mm = String(minutes % 60).padStart(2, "0");
  const h12 = ((h24 + 11) % 12) + 1;
  return `${h12}:${mm} ${h24 < 12 ? "AM" : "PM"}`;
};
const slotsFor = (dateStr) => {
  if (!dateStr) return [];
  const day = new Date(`${dateStr}T12:00:00`).getDay();
  if (day === 0) return [];
  const open = day === 6 ? 9 : 8;
  const close = day === 6 ? 15 : 17;
  const slots = [];
  for (let minutes = open * 60; minutes <= close * 60 - 30; minutes += 15) slots.push(formatTime(minutes));
  return slots;
};

export default function Appointment() {
  const reduce = useReducedMotion();
  const [form, setForm] = useState(empty);
  const [sending, setSending] = useState(false);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [bookedTimes, setBookedTimes] = useState([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState(false);
  const [clock, setClock] = useState(() => sanDiegoNow());

  // Refresh the San Diego clock periodically so slots expire while the page remains open.
  useEffect(() => {
    const timer = window.setInterval(() => setClock(sanDiegoNow()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const slots = useMemo(() => slotsFor(form.date), [form.date]);
  const availableDays = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const offset = first.getDay();
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);

  useEffect(() => {
    let active = true;
    if (!form.date) {
      setBookedTimes([]);
      setAvailabilityError(false);
      return () => { active = false; };
    }
    setLoadingAvailability(true);
    setAvailabilityError(false);
    axios.get(`${API}/appointment/availability`, { params: { date: form.date } })
      .then(({ data }) => { if (active) setBookedTimes(data.booked_times || []); })
      .catch(() => { if (active) { setBookedTimes([]); setAvailabilityError(true); } })
      .finally(() => { if (active) setLoadingAvailability(false); });
    return () => { active = false; };
  }, [form.date]);

  const chooseDate = (date) => {
    if (!date) return;
    const value = localDateString(date);
    if (value < todayStr() || date.getDay() === 0) return;
    setForm((f) => ({ ...f, date: value, time: "" }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    if (!form.date || !form.time) return toast.error("Please choose an available date and time.");
    if (form.date === clock.date && timeToMinutes(form.time) <= clock.minutes) {
      return toast.error("That appointment time has already passed. Please choose a later time.");
    }
    if (bookedTimes.includes(form.time)) return toast.error("That time is no longer available. Please choose another.");
    setSending(true);
    try {
      await axios.post(`${API}/appointment`, form);
      toast.success("Appointment requested!", { description: `${form.date} at ${form.time} — we'll text or call to confirm.` });
      setForm(empty);
      setBookedTimes([]);
    } catch (err) {
      if (err.response?.status === 409) {
        setBookedTimes((times) => [...new Set([...times, form.time])]);
        setForm((f) => ({ ...f, time: "" }));
      }
      toast.error(err.response?.data?.detail || "Couldn't book that slot. Please call the shop.");
    } finally {
      setSending(false);
    }
  };

  const fade = (delay) => ({
    initial: reduce ? { opacity: 1 } : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.7, delay, ease: EASE },
  });
  const labelClass = "mb-2 block text-xs font-extrabold uppercase tracking-[0.14em] text-[#FFD60A]";
  const inputClass = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#FFD60A] focus:ring-2 focus:ring-[#FFD60A]/40 placeholder:text-slate-400";

  return (
    <section id="book" className="scroll-mt-24 border-t border-white/10 bg-[#060D18] py-24 md:py-32" data-testid="appointment-section">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-14 px-5 md:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <motion.p {...fade(0)} className="eyebrow" data-testid="appointment-eyebrow">Book an appointment</motion.p>
          <motion.h2 {...fade(0.08)} className="mt-6 font-display text-3xl font-black uppercase leading-[1.02] tracking-tight text-white md:text-5xl">
            Pick a day. <span className="text-brand-yellow">We'll be ready.</span>
          </motion.h2>
          <motion.p {...fade(0.14)} className="mt-6 max-w-md text-sm leading-relaxed text-white/55 md:text-base">
            Reserve a time that works for you and skip the wait. We confirm every booking by text or call before your visit.
          </motion.p>
          <motion.div {...fade(0.2)} className="mt-10 space-y-5 border-t border-white/10 pt-8" data-testid="appointment-info">
            <p className="flex items-start gap-4 text-sm text-white/70"><CalendarCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-yellow" />Confirmed by text or call before your visit</p>
            <p className="flex items-start gap-4 text-sm text-white/70"><Zap className="mt-0.5 h-5 w-5 shrink-0 text-brand-yellow" />Walk-ins still welcome — booking just skips the wait</p>
            <p className="flex items-start gap-4 text-sm text-white/70"><Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-yellow" />Mon – Fri: 8:00 AM – 5:00 PM • Sat: 9:00 AM – 3:00 PM • Sun: Closed</p>
          </motion.div>
        </div>

        <motion.form {...fade(0.1)} onSubmit={onSubmit} data-testid="appointment-form" className="h-fit rounded-2xl border border-slate-800 bg-[#0B1526] p-5 shadow-xl md:p-8">
          <div className="mb-7">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFD60A]">Choose your date</p><p className="mt-1 text-sm text-white/50">Sundays are closed</p></div>
              <div className="flex items-center gap-3">
                <button type="button" aria-label="Previous month" onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))} disabled={month.getFullYear() === new Date().getFullYear() && month.getMonth() <= new Date().getMonth()} className="rounded-lg border border-white/15 p-2 text-white transition hover:border-[#FFD60A] disabled:opacity-30"><ChevronLeft size={18} /></button>
                <span className="min-w-32 text-center font-bold text-white">{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
                <button type="button" aria-label="Next month" onClick={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))} className="rounded-lg border border-white/15 p-2 text-white transition hover:border-[#FFD60A]"><ChevronRight size={18} /></button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <div key={day} className="py-2 text-[10px] font-bold uppercase tracking-wider text-white/40">{day}</div>)}
              {availableDays.map((date, i) => {
                if (!date) return <div key={`blank-${i}`} />;
                const value = localDateString(date);
                const sunday = date.getDay() === 0;
                const past = value < todayStr();
                const selected = form.date === value;
                return <button key={value} type="button" disabled={sunday || past} onClick={() => chooseDate(date)} aria-pressed={selected} className={`relative aspect-square rounded-xl text-sm font-semibold transition ${selected ? "bg-[#FFD60A] text-[#07111F] shadow-lg shadow-yellow-500/20" : sunday ? "cursor-not-allowed bg-white/[0.025] text-white/15 line-through decoration-red-400/70" : past ? "cursor-not-allowed text-white/20" : "bg-white/[0.045] text-white hover:bg-white/10 hover:text-[#FFD60A]"}`}>{date.getDate()}{sunday && <span className="absolute inset-0 flex items-center justify-center text-red-400/70">×</span>}</button>;
              })}
            </div>
            <p className="mt-3 text-xs text-white/40">Selected date: <span className="font-semibold text-[#FFD60A]">{form.date ? new Date(`${form.date}T12:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "Choose a day"}</span></p>
          </div>

          <div className="mb-7 border-t border-white/10 pt-6">
            <div className="mb-3 flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFD60A]">Choose a time</p><span className="text-xs text-white/40">15-minute intervals</span></div>
            {!form.date ? <p className="rounded-xl border border-dashed border-white/15 px-4 py-5 text-center text-sm text-white/40">Select a date to see available times.</p> : loadingAvailability ? <p className="rounded-xl px-4 py-5 text-center text-sm text-white/50">Checking availability…</p> : availabilityError ? <p className="rounded-xl border border-red-400/30 bg-red-400/5 px-4 py-4 text-sm text-red-200">Couldn't load live availability. Please refresh or try again.</p> : (
              <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                {slots.map((time) => {
                  const pastTime = form.date === clock.date && timeToMinutes(time) <= clock.minutes;
                  const booked = bookedTimes.includes(time);
                  const unavailable = booked || pastTime;
                  const selected = form.time === time;
                  const reason = booked ? "Booked" : "Passed";
                  return <button key={time} type="button" disabled={unavailable} onClick={() => setForm((f) => ({ ...f, time }))} aria-label={`${time}${unavailable ? `, ${reason.toLowerCase()}` : ", available"}`} className={`rounded-lg border px-3 py-3 text-sm font-semibold transition ${unavailable ? "cursor-not-allowed border-white/5 bg-white/[0.02] text-white/20 line-through" : selected ? "border-[#FFD60A] bg-[#FFD60A] text-[#07111F]" : "border-white/10 bg-white/[0.04] text-white hover:border-[#FFD60A]/70"}`}>{time}{unavailable && <span className="ml-1 text-[10px] no-underline">{reason}</span>}</button>;
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div><label htmlFor="ap-name" className={labelClass}>Name *</label><input id="ap-name" data-testid="appointment-form-name" className={inputClass} value={form.name} onChange={set("name")} placeholder="Jane Doe" required /></div>
            <div><label htmlFor="ap-phone" className={labelClass}>Phone *</label><input id="ap-phone" data-testid="appointment-form-phone" className={inputClass} type="tel" value={form.phone} onChange={set("phone")} placeholder="(619) 555-0000" required /></div>
          </div>
          <div className="mt-5"><label htmlFor="ap-email" className={labelClass}>Email</label><input id="ap-email" data-testid="appointment-form-email" className={inputClass} type="email" value={form.email} onChange={set("email")} placeholder="you@email.com" /></div>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div><label htmlFor="ap-device" className={labelClass}>Device *</label><select id="ap-device" data-testid="appointment-form-device" className={inputClass} value={form.device} onChange={set("device")} required><option value="" disabled>Select your device…</option>{DEVICES.map((d) => <option key={d} value={d}>{d}</option>)}</select></div>
            <div><label htmlFor="ap-service" className={labelClass}>Service *</label><select id="ap-service" data-testid="appointment-form-service" className={inputClass} value={form.service} onChange={set("service")} required><option value="" disabled>What do you need?</option>{SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
          </div>
          <div className="mt-5"><label htmlFor="ap-notes" className={labelClass}>Anything we should know?</label><textarea id="ap-notes" data-testid="appointment-form-notes" className={`${inputClass} min-h-[90px] resize-y`} value={form.notes} onChange={set("notes")} placeholder="e.g. screen + battery, or 'not turning on'" /></div>
          <button type="submit" data-testid="appointment-form-submit-button" disabled={sending || !form.date || !form.time || loadingAvailability || availabilityError} className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFD60A] px-5 py-4 font-extrabold uppercase tracking-wide text-[#07111F] transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50">{sending ? "Booking…" : <><CheckCircle2 size={18} /> Request this time</>}</button>
          <p className="mt-4 text-center font-mono text-[11px] uppercase tracking-[0.15em] text-white/45">No payment needed — we confirm every booking first.</p>
        </motion.form>
      </div>
    </section>
  );
}
