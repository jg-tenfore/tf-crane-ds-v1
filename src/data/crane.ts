/**
 * Sample data for Crane prototypes. Mirrors the shape of the references in
 * references/100926, with personal details swapped for safe stand-ins.
 */
import type { TeeTime } from "@/components/lists/tee-time-card";
import { coursePhotos } from "@/screens/chrome/course-photos";
import coralIcon from "@/screens/square205/images/coral/icon.png";
import coralPhoto from "@/screens/square205/images/coral/canyon-1s.webp";
import memphisIcon from "@/screens/square205/images/memphis/icon.png";
import audubonPhoto from "@/screens/square205/images/memphis/audubon.jpg";
import foxMeadowsPhoto from "@/screens/square205/images/memphis/fox-meadows.jpg";
import gallowayPhoto from "@/screens/square205/images/memphis/galloway.jpg";
import overtonPhoto from "@/screens/square205/images/memphis/overton.jpg";
import pineHillPhoto from "@/screens/square205/images/memphis/pine-hill.jpg";
import riversidePhoto from "@/screens/square205/images/memphis/riverside.jpg";
import whitehavenPhoto from "@/screens/square205/images/memphis/whitehaven.jpg";
import ridgesIcon from "@/screens/square205/images/ridges/icon.png";
import ridgesPhoto from "@/screens/square205/images/ridges/course-1.webp";

export const APP_VERSION = "v7.1.48 (1)";

export const USER = {
    firstName: "Justin",
    lastName: "Girard",
    email: "justin.girard@tenfore.golf",
    phone: "(617) 555-0142",
    rewardsPoints: 0,
};

export interface Course {
    id: string;
    name: string;
    shortName: string;
    city: string;
    state: string;
    distanceMi?: number;
    phone?: string;
    email?: string;
    address?: string;
    /** Saved to "My Courses". */
    saved?: boolean;
    /**
     * Logo image URL. Optional: Sagamore, MCG, FloGolf, Kettle Hills and Memorial Park courses get theirs from
     * `courseBrandFor()` (src/screens/chrome/course-brands.ts); others show initials.
     */
    logo?: string;
    /** Hero photo (Vite asset URL) for the course info sheet. Optional: courses without one keep the gradient placeholder. */
    photo?: string;
    /** Indoor-only simulator venue (no outdoor course), e.g. FloGolf. */
    indoor?: boolean;
    /** Holes and par of the main course, when known (shown on organization home pages, e.g. MCG). */
    holes?: number;
    par?: number;
    /**
     * The course's cancellation window in hours (a course setting in Buck). Cancel before it and punches
     * come back and payments are refunded; later, or a no-show, uses them. TenFore just follows it.
     * Unset = DEFAULT_CANCEL_WINDOW_HOURS.
     */
    cancelWindowHours?: number;
}

/** The cancellation window the prototype's courses use when they don't set their own. */
export const DEFAULT_CANCEL_WINDOW_HOURS = 24;
export const cancelWindowHours = (course?: Pick<Course, "cancelWindowHours">) => course?.cancelWindowHours ?? DEFAULT_CANCEL_WINDOW_HOURS;

export const COURSES: Course[] = [
    {
        id: "sagamore-spring",
        name: "Sagamore Spring Golf Club",
        shortName: "SSGC",
        city: "Lynnfield",
        state: "MA",
        distanceMi: 9.5,
        saved: true,
        phone: "(781) 555-0151",
        email: "proshop@tenfore.golf",
        address: "1287 Main Street, Lynnfield, MA 01940",
    },
    { id: "mount-hood", name: "Mount Hood Golf Course", shortName: "Mount Hood", city: "Melrose", state: "MA", distanceMi: 2.3, saved: true },
    { id: "grand-view", name: "Grand View Lodge - The Pines", shortName: "The Pines", city: "Nisswa", state: "MN", saved: true },
    { id: "bushwood", name: "Bushwood Country Club", shortName: "Bushwood", city: "Spring Branch", state: "TX", saved: true },
    { id: "melody-hill", name: "Melody Hill Golf Club", shortName: "Melody Hill", city: "Harmony", state: "RI", distanceMi: 47, saved: true },
    { id: "wentworth", name: "Wentworth Golf Club", shortName: "Wentworth", city: "Jackson Village", state: "NH", saved: true },
    {
        id: "sagamore-hampton",
        name: "Sagamore Hampton Golf Club",
        shortName: "SHGC",
        city: "North Hampton",
        state: "NH",
        distanceMi: 41,
        phone: "(603) 555-0134",
        email: "info@sagamoregolf.com",
        address: "101 North Road, North Hampton, NH, 03862",
    },
    { id: "sagamore-center", name: "Sagamore Golf Center", shortName: "SGC", city: "North Hampton", state: "NH", distanceMi: 41 },
    { id: "raceway", name: "Raceway Golf Club", shortName: "Raceway", city: "Thompson", state: "CT", distanceMi: 50 },
    { id: "farmington", name: "Farmington Country Club", shortName: "Farmington", city: "Farmington", state: "NH", distanceMi: 67 },
    { id: "woodstock", name: "Woodstock Inn & Resort", shortName: "Woodstock", city: "Woodstock", state: "VT", distanceMi: 111 },
    /* Courses we have real logos (and photos) for. Not saved, so they show up in Add a Location, course search and the
       web course picker without making My Locations long. Appended so stories that rely on the order above are unaffected. */
    {
        id: "laytonsville",
        name: "Laytonsville Golf Course",
        shortName: "Laytonsville",
        city: "Laytonsville",
        state: "MD",
        distanceMi: 412,
        phone: "(301) 555-0182",
        email: "info@laytonsvillegolf.com",
        address: "7130 Dorsey Road, Laytonsville, MD 20882",
        photo: coursePhotos.laytonsville,
        holes: 18,
        par: 70,
    },
    {
        id: "northwest",
        name: "Northwest Golf Course",
        shortName: "Northwest",
        city: "Silver Spring",
        state: "MD",
        distanceMi: 405,
        phone: "(301) 555-0147",
        email: "info@northwestgolf.com",
        address: "15711 Layhill Road, Silver Spring, MD 20906",
        photo: coursePhotos.northwest,
        holes: 18,
        par: 72,
    },
    {
        id: "falls-road",
        name: "Falls Road Golf Course",
        shortName: "Falls Road",
        city: "Potomac",
        state: "MD",
        distanceMi: 418,
        phone: "(301) 555-0119",
        email: "info@fallsroadgolf.com",
        address: "10800 Falls Road, Potomac, MD 20854",
        photo: coursePhotos.fallsRoad,
        holes: 18,
        par: 71,
    },
    {
        id: "flogolf",
        name: "FloGolf Lounge",
        shortName: "FloGolf",
        city: "Saugus",
        state: "MA",
        distanceMi: 4.8,
        indoor: true,
        phone: "(781) 555-0166",
        email: "info@flogolflounge.com",
        address: "880 Broadway, Saugus, MA 01906",
        photo: coursePhotos.flogolf,
    },
    {
        id: "kettle-hills",
        name: "Kettle Hills Golf Course",
        shortName: "Kettle Hills",
        city: "Richfield",
        state: "WI",
        distanceMi: 1080,
        phone: "(262) 555-0128",
        email: "info@kettlehillsgolf.com",
        address: "3375 State Highway 167, Richfield, WI 53076",
        photo: coursePhotos.kettleHills,
    },
    {
        id: "memorial-park",
        name: "Memorial Park Golf Course",
        shortName: "Memorial Park",
        city: "Houston",
        state: "TX",
        distanceMi: 1850,
        phone: "(713) 555-0193",
        email: "info@memorialparkgolf.com",
        address: "1001 East Memorial Loop Drive, Houston, TX 77007",
        photo: coursePhotos.memorialPark,
    },
];

/**
 * The rest of Montgomery County Golf (MCG_ORG in src/data/orgs.ts): nine county courses with Laytonsville,
 * Northwest and Falls Road in COURSES. Kept out of COURSES so they only appear where the MCG organization
 * is active (decided Nov 17); `courseById` and `orgCourses` still find them. 555 numbers only.
 */
export const ORG_ONLY_COURSES: Course[] = [
    { id: "hampshire-greens", name: "Hampshire Greens Golf Course", shortName: "Hampshire Greens", city: "Silver Spring", state: "MD", distanceMi: 404, phone: "(301) 555-0161", holes: 18, par: 71, photo: coursePhotos.hampshireGreens },
    { id: "little-bennett", name: "Little Bennett Golf Course", shortName: "Little Bennett", city: "Clarksburg", state: "MD", distanceMi: 420, phone: "(301) 555-0173", holes: 18, par: 71, photo: coursePhotos.littleBennett },
    { id: "needwood", name: "Needwood Golf Course", shortName: "Needwood", city: "Derwood", state: "MD", distanceMi: 410, phone: "(301) 555-0156", holes: 18, par: 70 },
    { id: "crossvines", name: "Golf at The Crossvines", shortName: "The Crossvines", city: "Poolesville", state: "MD", distanceMi: 426, phone: "(301) 555-0138", holes: 18, par: 72 },
    { id: "rattlewood", name: "Rattlewood Golf Course", shortName: "Rattlewood", city: "Mount Airy", state: "MD", distanceMi: 415, phone: "(301) 555-0127", holes: 18, par: 72 },
    { id: "sligo-creek", name: "Sligo Creek Golf Course", shortName: "Sligo Creek", city: "Silver Spring", state: "MD", distanceMi: 401, phone: "(301) 555-0194", holes: 9, par: 34 },
];

/**
 * Square205 club sites (Dec 30 exploration, src/screens/square205): Coral Canyon, The Ridges at Sand Creek and
 * the seven City of Memphis courses. Real towns and addresses from the clubs' public sites; 555 phone numbers.
 * Lookup-only like the MCG courses, so they never show up in Crane's own pickers.
 */
export const SQUARE205_COURSES: Course[] = [
    { id: "coral-canyon", name: "Coral Canyon Golf Course", shortName: "Coral Canyon", city: "Washington", state: "UT", phone: "(435) 555-0170", address: "1925 Canyon Greens Dr, Washington, UT 84780", holes: 18, par: 72, logo: coralIcon, photo: coralPhoto, cancelWindowHours: 24 },
    { id: "ridges-sand-creek", name: "The Ridges at Sand Creek", shortName: "The Ridges", city: "Jordan", state: "MN", phone: "(952) 555-0144", address: "21775 Ridges Dr, Jordan, MN 55352", holes: 18, par: 72, logo: ridgesIcon, photo: ridgesPhoto, cancelWindowHours: 24 },
    { id: "memphis-audubon", name: "Audubon Park Golf Course", shortName: "Audubon", city: "Memphis", state: "TN", phone: "(901) 555-0117", address: "663 Cherry Rd, Memphis, TN 38117", holes: 18, par: 70, logo: memphisIcon, photo: audubonPhoto },
    { id: "memphis-pine-hill", name: "Pine Hill Golf Course", shortName: "Pine Hill", city: "Memphis", state: "TN", phone: "(901) 555-0107", address: "930 E Mallory Ave, Memphis, TN 38106", holes: 18, par: 70, logo: memphisIcon, photo: pineHillPhoto },
    { id: "memphis-fox-meadows", name: "Fox Meadows Golf Course", shortName: "Fox Meadows", city: "Memphis", state: "TN", phone: "(901) 555-0132", address: "3064 Clarke Rd, Memphis, TN 38115", holes: 18, par: 71, logo: memphisIcon, photo: foxMeadowsPhoto },
    { id: "memphis-galloway", name: "Galloway Golf Course", shortName: "Galloway", city: "Memphis", state: "TN", phone: "(901) 555-0105", address: "3815 Walnut Grove Rd, Memphis, TN 38111", holes: 18, par: 71, logo: memphisIcon, photo: gallowayPhoto },
    { id: "memphis-overton-park", name: "Overton Park 9", shortName: "Overton Park", city: "Memphis", state: "TN", phone: "(901) 555-0104", address: "2080 Poplar Ave, Memphis, TN 38104", holes: 9, par: 34, logo: memphisIcon, photo: overtonPhoto },
    { id: "memphis-whitehaven", name: "Whitehaven Golf Course", shortName: "Whitehaven", city: "Memphis", state: "TN", phone: "(901) 555-0108", address: "750 E Holmes Rd, Memphis, TN 38109", holes: 9, par: 36, logo: memphisIcon, photo: whitehavenPhoto },
    { id: "memphis-riverside", name: "Riverside Golf Course", shortName: "Riverside", city: "Memphis", state: "TN", phone: "(901) 555-0196", address: "465 South Parkway W, Memphis, TN 38109", holes: 9, par: 36, logo: memphisIcon, photo: riversidePhoto },
];

/** Every course, including organization-only ones — for lookups, never for pickers. */
export const ALL_COURSES: Course[] = [...COURSES, ...ORG_ONLY_COURSES, ...SQUARE205_COURSES];

export const courseById = (id: string) => ALL_COURSES.find((c) => c.id === id) ?? COURSES[0];

/** Course sections shown as tabs under the course header. */
export const COURSE_SECTIONS = [
    { id: "tee", label: "Tee" },
    { id: "store", label: "Store" },
    { id: "activities", label: "Activities" },
    { id: "clinics", label: "Clinics" },
    { id: "restaurant", label: "Restaurant" },
];

const times = ["8:54 AM", "9:03 AM", "9:12 AM", "9:21 AM", "9:30 AM", "9:39 AM", "9:48 AM", "9:57 AM", "10:06 AM", "10:15 AM", "10:24 AM", "10:33 AM"];

/** A morning tee sheet. Mostly full with a few open times, like a busy Saturday. */
export const teeSheet = (course: Course, price = 53, holes: 9 | 18 = 18): TeeTime[] =>
    times.map((time, i) => ({
        id: `${course.id}-${i}`,
        time,
        price,
        holes,
        course: course.shortName,
        spots: [0, 1, 0, 0, 3, 0, 4, 0, 2, 4, 4, 1][i],
        reserved: [0, 3, 0, 0, 1, 0, 0, 0, 2, 0, 0, 3][i] || undefined,
    }));

/** An activity reservation (simulator bay) in the iPhone app's Bookings. See src/data/activity-bookings.ts. */
export interface BookingActivity {
    /** "Simulator Bay". */
    name: string;
    /** "Bay 2". */
    bay: string;
    minutes: number;
    /** Punches held by this reservation (0 when it was paid for). */
    punches: number;
    /** The punch card holding them. */
    cardName?: string;
    /** Amount paid by card instead of a punch. */
    paid?: number;
}

export interface Booking {
    id: string;
    course: Course;
    date: Date;
    time: string;
    players: number;
    /** Tee times only (activity reservations carry 18 and never show it). */
    holes: 9 | 18;
    status: "upcoming" | "past";
    /** Set on activity reservations (simulator bays); tee times leave it out. */
    activity?: BookingActivity;
}

export const BOOKINGS: Booking[] = [
    { id: "b-1", course: courseById("sagamore-hampton"), date: new Date(2026, 9, 11), time: "9:03 AM", players: 1, holes: 18, status: "upcoming" },
    { id: "b-2", course: courseById("mount-hood"), date: new Date(2026, 3, 27), time: "2:36 PM", players: 2, holes: 9, status: "past" },
];

export interface Purchase {
    id: string;
    orderNumber: string;
    date: Date;
    time: string;
    total: number;
    items: { name: string; detail: string; qty: number; price: number }[];
    card: { brand: string; last4: string };
}

export const PURCHASES: Purchase[] = [
    {
        id: "p-1",
        orderNumber: "4243305",
        date: new Date(2026, 3, 27),
        time: "2:18 PM",
        total: 68,
        items: [
            { name: "Weekday Non Resident", detail: "Weekday Non Resident", qty: 1, price: 34 },
            { name: "Walking", detail: "Walking", qty: 1, price: 0 },
            { name: "Weekday Non Resident", detail: "Weekday Non Resident", qty: 1, price: 34 },
            { name: "Walking", detail: "Walking", qty: 1, price: 0 },
        ],
        card: { brand: "Mastercard", last4: "1883" },
    },
];

export interface PaymentCard {
    id: string;
    brand: "Visa" | "Mastercard" | "Amex";
    last4: string;
    exp: string;
    name: string;
    zip: string;
}

export const PAYMENT_CARDS: PaymentCard[] = [{ id: "card-1", brand: "Visa", last4: "2521", exp: "03/28", name: "Justin C Girard", zip: "02149" }];

export interface Buddy {
    id: string;
    /** Can be empty: invited people who haven't finished setting up show only an email. */
    name: string;
    email: string;
    handicap?: number;
}

/** Accepted golf buddies (refs IMG_8581). */
export const BUDDIES: Buddy[] = [
    { id: "u-1", name: "", email: "charlie@tenfore.golf" },
    { id: "u-2", name: "Austin Wride", email: "austin.wride@tenfore.golf", handicap: 12.4 },
    { id: "u-3", name: "Cody Sanders", email: "cody.sanders@tenfore.golf", handicap: 8.1 },
    { id: "u-4", name: "Chris Duffy", email: "chris.duffy@tenfore.golf", handicap: 18.7 },
    { id: "u-5", name: "Jarrette Schule", email: "jarrette.schule@tenfore.golf", handicap: 6.3 },
    { id: "u-6", name: "Mike Callahan", email: "mike.callahan@tenfore.golf", handicap: 14.2 },
];

/** Invites sent that haven't been accepted yet. */
export const BUDDY_REQUESTS: Buddy[] = [{ id: "r-1", name: "Ryan Denner", email: "ryan.denner@tenfore.golf" }];

export const BOOKING_NOTICE = [
    "Golf Car Notice! Please know that golf cars are suspended each day two hours before sunset (we transition to walking only at that time)",
    "Weekends & Holidays: 18-hole play is required before 1 pm on weekends & holidays",
    "All greenfees are paid at the course upon check-in (we require a credit card only to cover 'No-Show Fees' should they apply)",
    "No-Show Fees (per absent player): Weekdays $15 pp / Weekends & Holidays $20 pp",
    "We require at least 24-hours notice for all tee time changes & cancellations (the easiest way to manage/cancel tee-times is via your online booking profile)",
];

/** "Today" for every prototype screen — fixed so statuses and the tee sheet never drift. */
export const TODAY = new Date(2026, 9, 9);

const daysUntil = (d: Date) => Math.round((d.getTime() - TODAY.getTime()) / 86_400_000);

export type WalletStatus = "active" | "available" | "used-up" | "expired" | "expiring-soon";

/** Expired beats everything; then fully used; then "expiring soon" inside 30 days. */
export const walletStatus = ({ expires, used = 0, total }: { expires: Date; used?: number; total?: number }): WalletStatus => {
    if (daysUntil(expires) < 0) return "expired";
    if (total != null && used >= total) return "used-up";
    if (daysUntil(expires) <= 30) return "expiring-soon";
    return "active";
};

/* ---------- Profile wallet items (refs IMG_8575–8578) ---------- */

export interface PunchCard {
    id: string;
    number: string;
    expires: Date;
    /** Each punchable product on the card. */
    items: { name: string; used: number; total: number }[];
}

export const PUNCH_CARDS: PunchCard[] = [{ id: "pc-1", number: "19581", expires: new Date(2027, 7, 19), items: [{ name: "Green Fees", used: 3, total: 20 }] }];

export interface RainCheck {
    id: string;
    number: string;
    expires: Date;
    amount: number;
    used: number;
}

export const RAIN_CHECKS: RainCheck[] = [
    { id: "rc-1", number: "36903", expires: new Date(2027, 3, 28), amount: 91.63, used: 91.63 },
    { id: "rc-2", number: "55209", expires: new Date(2027, 8, 16), amount: 31.85, used: 31.85 },
    { id: "rc-3", number: "55220", expires: new Date(2027, 8, 17), amount: 31.85, used: 0 },
    { id: "rc-4", number: "56272", expires: new Date(2027, 8, 23), amount: 48.4, used: 12.1 },
];

export interface GiftCard {
    id: string;
    code: string;
    expires: Date;
    amount: number;
    used: number;
    /** What the balance can be spent on. */
    categories: string[];
}

export const GIFT_CARDS: GiftCard[] = [
    { id: "gc-1", code: "6584", expires: new Date(2027, 11, 31), amount: 7, used: 0, categories: ["Tee Fees", "Merchandise", "Food & Beverage", "Alcohol"] },
    { id: "gc-2", code: "808080808080", expires: new Date(2026, 5, 30), amount: 100, used: 100, categories: ["Tee Fees", "Merchandise", "Food & Beverage"] },
    { id: "gc-3", code: "553911404251", expires: new Date(2026, 3, 1), amount: 123, used: 123, categories: ["Tee Fees", "Merchandise", "Food & Beverage", "Alcohol"] },
    { id: "gc-4", code: "4633122401251", expires: new Date(2026, 0, 15), amount: 1000, used: 1000, categories: ["Tee Fees", "Merchandise"] },
];

export interface Membership {
    id: string;
    name: string;
    memberId: string;
    expires: Date;
}

export const MEMBERSHIPS: Membership[] = [
    { id: "m-1", name: "Gold Punch Membership", memberId: "40471", expires: new Date(2027, 11, 1) },
    { id: "m-2", name: "30 Day booking window", memberId: "67892", expires: new Date(2026, 9, 12) },
];

export const formatDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export const currency = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
