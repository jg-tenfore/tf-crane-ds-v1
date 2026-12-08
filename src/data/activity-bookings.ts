/**
 * iPhone app: simulator bay reservations and the small Store used to show punch cards in use
 * (Reviews › Nov 30 – Checkout punch cards › iPhone app).
 *
 * Bay reservations are Bookings with an `activity`. They're kept out of BOOKINGS (Crane Web's account
 * pages read that list); the iPhone app starts from APP_BOOKINGS instead.
 */
import { BOOKINGS, PAYMENT_CARDS, courseById, type Booking } from "./crane";

/* ---------- Simulator bays ---------- */

export const BAYS = ["Bay 1", "Bay 2", "Bay 3"] as const;
export const BAY_DURATIONS = [30, 60, 90, 120] as const;
/** Bay price per hour (the whole bay, any number of players). */
export const BAY_RATE_PER_HOUR = 45;
export const BAY_MAX_PLAYERS = 4;
export const bayPrice = (minutes: number) => (minutes / 60) * BAY_RATE_PER_HOUR;

/** Start times offered every evening, every 30 minutes. */
export const BAY_TIMES = ["3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM", "8:30 PM"];

/** A few times are taken, varying by day and bay so the grid looks lived-in. */
export const bayTimeTaken = (dayId: string, bay: string, time: string) => {
    const seed = [...`${dayId}${bay === "Any bay" ? "" : bay}${time}`].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7);
    return seed % (bay === "Any bay" ? 9 : 4) === 0;
};

type BayName = (typeof BAYS)[number];

/**
 * Dec 2 search inventory (Reviews › Dec 2 › Activity search): Dec 8–21, one character per BAY_TIMES
 * slot, "." open and "x" booked. Fri Dec 11 and Sat Dec 19 are fully booked; Sat Dec 12, Thu Dec 17 and
 * Sun Dec 20 have no 90 minute gap; on Sun Dec 13 (the scenario) Bay 2 has no 90 minute gap.
 * Days outside this list fall back to bayTimeTaken.
 */
export const BAY_INVENTORY: Record<string, Record<BayName, string>> = {
    "2026-12-08": { "Bay 1": "............", "Bay 2": "..xx........", "Bay 3": "xx......xx.." },
    "2026-12-09": { "Bay 1": "....xx......", "Bay 2": "..xx....xx..", "Bay 3": "xx....xx...." },
    "2026-12-10": { "Bay 1": "xxxx..xx....", "Bay 2": "....xx....xx", "Bay 3": "...x....xx.." },
    "2026-12-11": { "Bay 1": "xxxxxxxxxxxx", "Bay 2": "xxxxxxxxxxxx", "Bay 3": "xxxxxxxxxxxx" },
    "2026-12-12": { "Bay 1": "xxxx..xxxxxx", "Bay 2": "xxxxxxxx..xx", "Bay 3": "xxxxxxxxxxxx" },
    "2026-12-13": { "Bay 1": "..xx........", "Bay 2": "xx..x.x.x.xx", "Bay 3": "xxxxxx....xx" },
    "2026-12-14": { "Bay 1": "............", "Bay 2": ".x.x.x.x.x.x", "Bay 3": "xx....xx...." },
    "2026-12-15": { "Bay 1": "..x.......xx", "Bay 2": "xx......xx..", "Bay 3": "x.x.x.x.x.x." },
    "2026-12-16": { "Bay 1": "..xx....x...", "Bay 2": "xx....xx....", "Bay 3": "....xx......" },
    "2026-12-17": { "Bay 1": "xx..xx..xx..", "Bay 2": "..xx..xx..xx", "Bay 3": "x..x..x..x.." },
    "2026-12-18": { "Bay 1": "......xxxxxx", "Bay 2": "......xxxxxx", "Bay 3": ".....xxxxxxx" },
    "2026-12-19": { "Bay 1": "xxxxxxxxxxxx", "Bay 2": "xxxxxxxxxxxx", "Bay 3": "xxxxxxxxxxxx" },
    "2026-12-20": { "Bay 1": "xx..xx..xx..", "Bay 2": "..xx..xx..xx", "Bay 3": "x..x..x..x.." },
    "2026-12-21": { "Bay 1": "............", "Bay 2": "....xx......", "Bay 3": "xx.........." },
};

/** Each BAY_TIMES slot is 30 minutes; the last booking ends by 9:00 PM. */
export const BAY_SLOT_MINUTES = 30;

const slotOpen = (dayId: string, bay: BayName, i: number) => {
    const row = BAY_INVENTORY[dayId]?.[bay];
    return row ? row[i] === "." : !bayTimeTaken(dayId, bay, BAY_TIMES[i]);
};

/** True when `bay` is free from `time` for `minutes`: every slot open, and it ends by close. "Any bay" = any one bay. */
export const bayFits = (dayId: string, bay: string, time: string, minutes: number) => {
    const start = BAY_TIMES.indexOf(time);
    const slots = Math.ceil(minutes / BAY_SLOT_MINUTES);
    if (start < 0 || start + slots > BAY_TIMES.length) return false;
    const bays = bay === "Any bay" ? BAYS : BAYS.filter((b) => b === bay);
    return bays.some((b) => Array.from({ length: slots }, (_, k) => start + k).every((i) => slotOpen(dayId, b, i)));
};

/** True when `bay` has at least one start time for `minutes` that day. */
export const bayHasTime = (dayId: string, bay: string, minutes: number) => BAY_TIMES.some((t) => bayFits(dayId, bay, t, minutes));

/** The upcoming bay reservation holding the Simulator Membership's 1 held punch. */
export const BAY_BOOKINGS: Booking[] = [
    {
        id: "b-3",
        course: courseById("sagamore-hampton"),
        date: new Date(2026, 9, 12),
        time: "6:00 PM",
        players: 2,
        holes: 18,
        status: "upcoming",
        activity: { name: "Simulator Bay", bay: "Bay 2", minutes: 60, punches: 1, cardName: "Simulator Membership" },
    },
];

/** Everything the iPhone app's Bookings tab starts with: tee times plus bay reservations. */
export const APP_BOOKINGS: Booking[] = [...BOOKINGS.slice(0, 1), ...BAY_BOOKINGS, ...BOOKINGS.slice(1)];

/* ---------- Times ---------- */

/** When a booking starts: its date with its "6:00 PM" time. */
export const startsAt = (b: Pick<Booking, "date" | "time">) => {
    const m = /(\d+):(\d+)\s*(AM|PM)/i.exec(b.time);
    const h = m ? (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0) : 12;
    return new Date(b.date.getFullYear(), b.date.getMonth(), b.date.getDate(), h, m ? Number(m[2]) : 0);
};

export const timeLabel = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
export const dayLabel = (d: Date) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
export const longDayLabel = (d: Date) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

/** "6:00 – 7:30 PM". */
export const timeRange = (start: Date, minutes: number) => {
    const end = new Date(start.getTime() + minutes * 60_000);
    const a = timeLabel(start);
    const b = timeLabel(end);
    return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)} – ${b}` : `${a} – ${b}`;
};

/** "90 min", "2 hr". */
export const durationLabel = (minutes: number) => (minutes % 60 === 0 ? `${minutes / 60} hr` : `${minutes} min`);

/* ---------- Store (Home › Store) ---------- */

export interface StoreItem {
    id: string;
    title: string;
    detail: string;
    price: number;
    /** Image under /shop-images; punch card products show an icon instead. */
    src?: string;
    group: "Range" | "Golf balls" | "Punch cards";
}

export const STORE_ITEMS: StoreItem[] = [
    { id: "ball-range-bucket-large", title: "Large Range Bucket", detail: "100–110 balls", price: 14, src: "shop-images/balls/range-bucket-large.jpg", group: "Range" },
    { id: "ball-range-bucket-small", title: "Small Range Bucket", detail: "40–50 balls", price: 8, src: "shop-images/balls/range-bucket-small.jpg", group: "Range" },
    { id: "ball-titleist-pro-v1-sleeve", title: "Titleist Pro V1 Sleeve", detail: "3 balls", price: 17.99, src: "shop-images/balls/titleist-pro-v1-sleeve.jpg", group: "Golf balls" },
    { id: "ball-taylormade-tp5-sleeve", title: "TaylorMade TP5 Sleeve", detail: "3 balls", price: 15.99, src: "shop-images/balls/taylormade-tp5-sleeve.jpg", group: "Golf balls" },
    { id: "punch-sim-8", title: "Simulator Membership", detail: "8 punches · 1 per bay", price: 300, group: "Punch cards" },
];

export const storeItem = (id: string) => STORE_ITEMS.find((i) => i.id === id) ?? STORE_ITEMS[0];

export interface CartLine {
    id: string;
    qty: number;
}

/** Sales tax on what's charged (punch-covered lines aren't taxed). */
export const STORE_TAX_RATE = 0.0625;

/** The saved card the app pays with. */
export const APP_PAY_CARD = PAYMENT_CARDS[0];
