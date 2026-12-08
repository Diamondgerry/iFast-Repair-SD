import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarCheck, Clock, Zap, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const DEVICE_CATALOG = {
  "Apple": {
    "Phones": [
      "iPhone 18 Pro Max (2026)",
      "iPhone 18 Pro (2026)",
      "iPhone 18 (2026)",
      "iPhone 17 Pro Max (2025)",
      "iPhone 17 Pro (2025)",
      "iPhone 17 (2025)",
      "iPhone 16 Pro Max (2024)",
      "iPhone 16 Pro (2024)",
      "iPhone 16 Plus (2024)",
      "iPhone 16 (2024)",
      "iPhone 15 Pro Max (2023)",
      "iPhone 15 Pro (2023)",
      "iPhone 15 Plus (2023)",
      "iPhone 15 (2023)",
      "iPhone 14 Pro Max (2022)",
      "iPhone 14 Pro (2022)",
      "iPhone 14 Plus (2022)",
      "iPhone 14 (2022)",
      "iPhone 13 Pro Max (2021)",
      "iPhone 13 Pro (2021)",
      "iPhone 13 mini (2021)",
      "iPhone 13 (2021)",
      "iPhone 12 Pro Max (2020)",
      "iPhone 12 Pro (2020)",
      "iPhone 12 mini (2020)",
      "iPhone 12 (2020)",
      "iPhone 11 Pro Max (2019)",
      "iPhone 11 Pro (2019)",
      "iPhone 11 (2019)",
      "iPhone XS Max (2018)",
      "iPhone XS (2018)",
      "iPhone XR (2018)",
      "iPhone X (2017)",
      "iPhone 8 Plus (2017)",
      "iPhone 8 (2017)",
      "iPhone 7 Plus (2016)",
      "iPhone 7 (2016)",
      "iPhone SE (1st gen, 2016)",
      "iPhone 6s Plus (2015)",
      "iPhone 6s (2015)",
      "iPhone 6 Plus (2014)",
      "iPhone 6 (2014)"
    ],
    "Tablets": [
      "iPad Pro (M5, 2025/26)",
      "iPad Air (M4, 2026)",
      "iPad (A-series, 2026)",
      "iPad mini (A17 Pro, 2024)",
      "iPad Pro 13-inch (M4, 2024)",
      "iPad Pro 11-inch (M4, 2024)",
      "iPad Air 13-inch (M2/M3, 2024–25)",
      "iPad Air 11-inch (M2/M3, 2024–25)",
      "iPad (10th gen, 2022)",
      "iPad mini (6th gen, 2021)",
      "iPad Pro (5th gen, 2021)",
      "iPad Air (4th gen, 2020)",
      "iPad (7th–9th gen, 2019–21)",
      "iPad mini (5th gen, 2019)",
      "iPad Pro (2018)",
      "iPad (6th gen, 2018)",
      "iPad (5th gen, 2017)",
      "iPad Pro (2017)",
      "iPad mini 4 (2015)",
      "iPad Air 2 (2014)"
    ],
    "Laptops": [
      "MacBook Pro (M5 series, 2025/26)",
      "MacBook Air (M5, 2026)",
      "MacBook Pro (M4 series, 2024/25)",
      "MacBook Air (M4, 2025)",
      "MacBook Pro (M3 series, 2023/24)",
      "MacBook Air (M3, 2024)",
      "MacBook Pro (M2 series, 2022/23)",
      "MacBook Air (M2, 2022)",
      "MacBook Pro (M1 series, 2020/21)",
      "MacBook Air (M1, 2020)",
      "MacBook Pro 16-inch (2019)",
      "MacBook Pro 13-inch (2019)",
      "MacBook Air Retina (2018/19)",
      "MacBook Pro (2016–18)",
      "MacBook (12-inch, 2015–17)",
      "MacBook Air (2015–17)",
      "MacBook Pro (2014–15)"
    ],
    "Desktops": [
      "iMac (M-series, 2024–26)",
      "Mac mini (M-series, 2023–26)",
      "Mac Studio (M-series, 2022–26)",
      "Mac Pro (Apple silicon, 2023)",
      "iMac (Intel, 2014–2020)",
      "Mac mini (Intel, 2014–2018)",
      "Mac Pro (Intel, 2014–2019)"
    ],
    "Smartwatches": [
      "Apple Watch Series 12 (2026)",
      "Apple Watch Ultra 4 (2026)",
      "Apple Watch Series 11 (2025)",
      "Apple Watch SE (3rd gen, 2025)",
      "Apple Watch Ultra 3 (2025)",
      "Apple Watch Series 10 (2024)",
      "Apple Watch Ultra 2 (2023)",
      "Apple Watch Series 9 (2023)",
      "Apple Watch Series 8 (2022)",
      "Apple Watch Ultra (2022)",
      "Apple Watch Series 7 (2021)",
      "Apple Watch Series 6 (2020)",
      "Apple Watch SE (2020)",
      "Apple Watch Series 5 (2019)",
      "Apple Watch Series 4 (2018)",
      "Apple Watch Series 3 (2017)",
      "Apple Watch Series 2 (2016)",
      "Apple Watch Series 1 (2016)"
    ]
  },
  "Samsung": {
    "Phones": [
      "Galaxy S26 Ultra (2026)",
      "Galaxy S26+ (2026)",
      "Galaxy S26 (2026)",
      "Galaxy Z Fold8 (2026)",
      "Galaxy Z Flip8 (2026)",
      "Galaxy S25 Ultra (2025)",
      "Galaxy S25+ (2025)",
      "Galaxy S25 (2025)",
      "Galaxy Z Fold7 (2025)",
      "Galaxy Z Flip7 (2025)",
      "Galaxy S24 Ultra (2024)",
      "Galaxy S24+ (2024)",
      "Galaxy S24 (2024)",
      "Galaxy Z Fold6 (2024)",
      "Galaxy Z Flip6 (2024)",
      "Galaxy S23 Ultra (2023)",
      "Galaxy S23+ (2023)",
      "Galaxy S23 (2023)",
      "Galaxy Z Fold5 (2023)",
      "Galaxy Z Flip5 (2023)",
      "Galaxy S22 Ultra (2022)",
      "Galaxy S22+ (2022)",
      "Galaxy S22 (2022)",
      "Galaxy Z Fold4 (2022)",
      "Galaxy Z Flip4 (2022)",
      "Galaxy S21 series (2021)",
      "Galaxy Z Fold3 / Z Flip3 (2021)",
      "Galaxy S20 series (2020)",
      "Galaxy Z Fold2 (2020)",
      "Galaxy Note20 series (2020)",
      "Galaxy S10 series (2019)",
      "Galaxy Note10 series (2019)",
      "Galaxy S9 series (2018)",
      "Galaxy Note9 (2018)",
      "Galaxy S8 series (2017)",
      "Galaxy Note8 (2017)",
      "Galaxy S7 series (2016)",
      "Galaxy Note7 (2016)",
      "Galaxy S6 series (2015)",
      "Galaxy Note5 (2015)",
      "Galaxy S5 (2014)",
      "Galaxy Note4 (2014)"
    ],
    "Tablets": [
      "Galaxy Tab S11 series (2026)",
      "Galaxy Tab S10 series (2024/25)",
      "Galaxy Tab S9 series (2023)",
      "Galaxy Tab S8 series (2022)",
      "Galaxy Tab S7 series (2020)",
      "Galaxy Tab S6 (2019)",
      "Galaxy Tab S5e (2019)",
      "Galaxy Tab S4 (2018)",
      "Galaxy Tab S3 (2017)",
      "Galaxy Tab S2 (2015)",
      "Galaxy Tab 4 (2014)"
    ],
    "Laptops": [
      "Galaxy Book6 series (2026)",
      "Galaxy Book5 series (2025)",
      "Galaxy Book4 series (2024)",
      "Galaxy Book3 series (2023)",
      "Galaxy Book2 series (2022)",
      "Galaxy Book Pro (2021)",
      "Galaxy Book Flex / Ion (2020)",
      "Samsung Notebook 9 (2016–18)"
    ],
    "Smartwatches": [
      "Galaxy Watch (2026 family)",
      "Galaxy Watch8 series (2025)",
      "Galaxy Watch7 series (2024)",
      "Galaxy Watch6 series (2023)",
      "Galaxy Watch5 series (2022)",
      "Galaxy Watch4 series (2021)",
      "Galaxy Watch3 (2020)",
      "Galaxy Watch Active2 (2019)",
      "Galaxy Watch (2018)",
      "Gear S3 (2016)",
      "Gear S2 (2015)"
    ]
  },
  "Google": {
    "Phones": [
      "Pixel 11 Pro / Pro XL (2026)",
      "Pixel 11 (2026)",
      "Pixel 10 Pro Fold (2025)",
      "Pixel 10 Pro XL (2025)",
      "Pixel 10 Pro (2025)",
      "Pixel 10 (2025)",
      "Pixel 9 Pro Fold (2024)",
      "Pixel 9 Pro XL (2024)",
      "Pixel 9 Pro (2024)",
      "Pixel 9 (2024)",
      "Pixel 8 Pro (2023)",
      "Pixel 8 (2023)",
      "Pixel Fold (2023)",
      "Pixel 7 Pro (2022)",
      "Pixel 7 (2022)",
      "Pixel 6 Pro (2021)",
      "Pixel 6 (2021)",
      "Pixel 5 (2020)",
      "Pixel 4 XL (2019)",
      "Pixel 4 (2019)",
      "Pixel 3 series (2018)",
      "Pixel 2 series (2017)",
      "Pixel (2016)"
    ],
    "Tablets": [
      "Pixel Tablet (2023)"
    ]
  },
  "Motorola": {
    "Phones": [
      "Razr 70 Ultra / Razr Ultra (2026)",
      "Edge 70 series (2026)",
      "Moto G (2026 family)",
      "Razr 60 Ultra (2025)",
      "Razr 60 (2025)",
      "Edge 60 series (2025)",
      "Moto G (2025 family)",
      "Razr 50 Ultra (2024)",
      "Razr 50 (2024)",
      "Edge 50 series (2024)",
      "Moto G (2024 family)",
      "Razr 40 Ultra (2023)",
      "Razr 40 (2023)",
      "Edge 40 series (2023)",
      "Moto G (2023 family)",
      "Edge 30 series (2022)",
      "Razr 5G (2020)",
      "Moto G (2020–22 families)",
      "Moto Z4 (2019)",
      "Moto G7 (2019)",
      "Moto Z3 (2018)",
      "Moto G6 (2018)",
      "Moto Z2 (2017)",
      "Moto G5 (2017)",
      "Moto Z (2016)",
      "Moto G4 (2016)",
      "Moto X (2015)",
      "Moto G (2014)"
    ]
  },
  "OnePlus": {
    "Phones": [
      "OnePlus 15 / 15 Pro (2026)",
      "OnePlus 13 / 13R (2025)",
      "OnePlus 12 / 12R (2024)",
      "OnePlus Open (2023)",
      "OnePlus 11 (2023)",
      "OnePlus 10 Pro / 10T (2022)",
      "OnePlus 9 / 9 Pro (2021)",
      "OnePlus 8 / 8 Pro / 8T (2020)",
      "OnePlus 7 / 7 Pro / 7T (2019)",
      "OnePlus 6 / 6T (2018)",
      "OnePlus 5 / 5T (2017)",
      "OnePlus 3 / 3T (2016)",
      "OnePlus 2 (2015)",
      "OnePlus One (2014)"
    ],
    "Tablets": [
      "OnePlus Pad 3 (2025/26)",
      "OnePlus Pad 2 (2024)",
      "OnePlus Pad (2023)"
    ]
  },
  "Xiaomi": {
    "Phones": [
      "Xiaomi 18 / 18 Pro / 18 Ultra (2026)",
      "Xiaomi 17 series (2025)",
      "Xiaomi 15 series (2025)",
      "Xiaomi 14 series (2024)",
      "Xiaomi 13 series (2023)",
      "Xiaomi 12 series (2022)",
      "Xiaomi 11 series (2021)",
      "Mi 10 series (2020)",
      "Mi 9 series (2019)",
      "Mi 8 series (2018)",
      "Mi 6 (2017)",
      "Mi 5 (2016)",
      "Mi 4 (2014)",
      "Redmi Note series (2014–26)",
      "POCO F / X / M series (2018–26)"
    ],
    "Tablets": [
      "Xiaomi Pad series (2021–26)",
      "Redmi Pad series (2022–26)",
      "POCO Pad series (2024–26)"
    ]
  },
  "Sony": {
    "Phones": [
      "Xperia 1 series (2019–26)",
      "Xperia 5 series (2019–24)",
      "Xperia 10 series (2019–26)",
      "Xperia XZ series (2016–18)",
      "Xperia X series (2016)",
      "Xperia Z series (2014–15)"
    ]
  },
  "LG": {
    "Phones": [
      "LG V series (2015–20)",
      "LG G series (2014–20)",
      "LG Velvet (2020)",
      "LG Wing (2020)",
      "LG Stylo series (2015–21)",
      "LG K series (2016–21)"
    ]
  },
  "Microsoft": {
    "Laptops": [
      "Surface Laptop (2026–14)",
      "Surface Laptop Studio series (2021–23)",
      "Surface Book series (2015–20)"
    ],
    "Tablets": [
      "Surface Pro 13-inch (2026)",
      "Surface Pro 12-inch (2026)",
      "Surface Pro 11 (2024)",
      "Surface Pro 10 (2024)",
      "Surface Pro 9 (2022)",
      "Surface Pro 8 (2021)",
      "Surface Pro 7 / 7+ (2019–20)",
      "Surface Pro 6 (2018)",
      "Surface Pro 5 (2017)",
      "Surface Pro 4 (2015)",
      "Surface Pro 3 (2014)"
    ]
  },
  "Lenovo": {
    "Laptops": [
      "ThinkPad X1 / T / E / L series (2014–26)",
      "Yoga series (2014–26)",
      "IdeaPad series (2014–26)",
      "Legion gaming laptops (2017–26)",
      "LOQ series (2023–26)"
    ],
    "Tablets": [
      "Lenovo Tab series (2014–26)",
      "Yoga Tab series (2014–26)"
    ]
  },
  "Dell": {
    "Laptops": [
      "XPS 13 / 14 / 15 / 16 (2014–26)",
      "Inspiron series (2014–26)",
      "Latitude series (2014–26)",
      "Precision mobile workstations (2014–26)",
      "Alienware gaming laptops (2014–26)",
      "Dell G series (2018–26)"
    ],
    "Desktops": [
      "OptiPlex (2014–26)",
      "Precision Tower (2014–26)",
      "Alienware Aurora (2014–26)"
    ]
  },
  "HP": {
    "Laptops": [
      "Spectre x360 series (2014–26)",
      "Envy series (2014–26)",
      "Pavilion series (2014–26)",
      "EliteBook series (2014–26)",
      "ProBook series (2014–26)",
      "ZBook series (2014–26)",
      "OMEN gaming laptops (2014–26)",
      "Victus series (2021–26)"
    ],
    "Desktops": [
      "Pavilion Desktop (2014–26)",
      "EliteDesk (2014–26)",
      "ProDesk (2014–26)",
      "OMEN Desktop (2014–26)"
    ]
  },
  "Acer": {
    "Laptops": [
      "Swift series (2014–26)",
      "Aspire series (2014–26)",
      "Spin series (2014–26)",
      "Predator Helios / Triton (2014–26)",
      "Nitro series (2017–26)",
      "TravelMate series (2014–26)"
    ],
    "Tablets": [
      "Iconia Tab series (2014–26)"
    ]
  },
  "ASUS": {
    "Laptops": [
      "Zenbook series (2014–26)",
      "Vivobook series (2014–26)",
      "ROG Zephyrus / Strix (2014–26)",
      "TUF Gaming series (2018–26)",
      "ProArt series (2019–26)",
      "ExpertBook series (2020–26)"
    ],
    "Tablets": [
      "ROG Flow Z13 (2022–26)",
      "ZenPad series (2014–18)"
    ]
  },
  "Other": {
    "Phones": [
      "Other phone / model not listed"
    ],
    "Tablets": [
      "Other tablet / model not listed"
    ],
    "Laptops": [
      "Other laptop / model not listed"
    ],
    "Desktops": [
      "Other desktop / model not listed"
    ],
    "Smartwatch": [
      "Other smartwatch / model not listed"
    ],
    "Game Consoles": [
      "PlayStation / Xbox / Nintendo / Other console"
    ]
  }
};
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
  const [brand, setBrand] = useState("");
  const [deviceType, setDeviceType] = useState("");
  const [deviceModel, setDeviceModel] = useState("");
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
  const brandOptions = Object.keys(DEVICE_CATALOG).filter((name) => name !== "Other").sort();
  const deviceTypeOptions = brand ? Object.keys(DEVICE_CATALOG[brand] || {}) : [];
  const modelOptions = brand && deviceType
    ? (DEVICE_CATALOG[brand]?.[deviceType] || (brand === "Other" ? [`Other ${deviceType.toLowerCase()} — enter details in notes`] : []))
    : [];

  const changeBrand = (value) => {
    setBrand(value);
    setDeviceType("");
    setDeviceModel("");
    setForm((f) => ({ ...f, device: "" }));
  };
  const changeDeviceType = (value) => {
    setDeviceType(value);
    setDeviceModel("");
    setForm((f) => ({ ...f, device: "" }));
  };
  const changeDeviceModel = (value) => {
    setDeviceModel(value);
    setForm((f) => ({ ...f, device: value ? `${brand} — ${deviceType} — ${value}` : "" }));
  };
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
      setBrand("");
      setDeviceType("");
      setDeviceModel("");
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
            <div>
              <label htmlFor="ap-brand" className={labelClass}>Device Brand *</label>
              <select id="ap-brand" data-testid="appointment-form-brand" className={inputClass} value={brand} onChange={(e) => changeBrand(e.target.value)} required>
                <option value="">Select a brand…</option>
                {brandOptions.map((name) => <option key={name} value={name}>{name}</option>)}
                <option value="Other">Other / Not listed</option>
              </select>
            </div>
            <div>
              <label htmlFor="ap-device-type" className={labelClass}>Device Type *</label>
              <select id="ap-device-type" data-testid="appointment-form-device-type" className={inputClass} value={deviceType} onChange={(e) => changeDeviceType(e.target.value)} disabled={!brand} required>
                <option value="">Select device type…</option>
                {deviceTypeOptions.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="ap-device-model" className={labelClass}>Device Model *</label>
              <select id="ap-device-model" data-testid="appointment-form-device" className={inputClass} value={deviceModel} onChange={(e) => changeDeviceModel(e.target.value)} disabled={!brand || !deviceType} required>
                <option value="">Select exact model…</option>
                {modelOptions.map((model) => <option key={model} value={model}>{model}</option>)}
                <option value="Other / Model not listed">Other / Model not listed</option>
              </select>
            </div>
            <div>
              <label htmlFor="ap-service" className={labelClass}>Service *</label>
              <select id="ap-service" data-testid="appointment-form-service" className={inputClass} value={form.service} onChange={set("service")} required><option value="" disabled>What do you need?</option>{SERVICES.map((service) => <option key={service} value={service}>{service}</option>)}</select>
            </div>
          </div>
          <div className="mt-5"><label htmlFor="ap-notes" className={labelClass}>Anything we should know?</label><textarea id="ap-notes" data-testid="appointment-form-notes" className={`${inputClass} min-h-[90px] resize-y`} value={form.notes} onChange={set("notes")} placeholder="e.g. screen + battery, or 'not turning on'" /></div>
          <button type="submit" data-testid="appointment-form-submit-button" disabled={sending || !form.date || !form.time || loadingAvailability || availabilityError} className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFD60A] px-5 py-4 font-extrabold uppercase tracking-wide text-[#07111F] transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50">{sending ? "Booking…" : <><CheckCircle2 size={18} /> Request this time</>}</button>
          <p className="mt-4 text-center font-mono text-[11px] uppercase tracking-[0.15em] text-white/45">No payment needed — we confirm every booking first.</p>
        </motion.form>
      </div>
    </section>
  );
}
