/**
 * Square205 — three partner clubs whose current websites come from one agency template (Dec 29 call
 * with Weston: "built by a 7th grader", no SEO / AI readiness, booking on a separate page). Content and
 * imagery were scraped Dec 30 from coralcanyongolf.com, ridgesatsandcreek.com and memphispubliclinks.com
 * (Firecrawl), then rewritten into one streamlined IA:
 *
 *   Play (the course, or Courses for multi-course) · Rates · Practice · Events · Dine · Visit
 *   + "Book a tee time" and Shop always in the header, powered by Crane Web.
 *
 * Facts (yardages, ratings, rates, hours, addresses) are the clubs' own published numbers. Phone numbers
 * are 555 stand-ins and emails are example.com. Reviews are short paraphrases of public Google reviews,
 * with first name + initial only; Ridges and Memphis reviews are marked `sample`. Calendar dates and
 * menu details are placeholders. Coral Canyon publishes no rate card, so its Rates page reads prices
 * from the live tee sheet instead.
 */
import type { WebOrg } from "@/components/web/web-org";
import coralCanyon1 from "@/screens/square205/images/coral/canyon-1s.webp";
import coralCanyon2 from "@/screens/square205/images/coral/canyon-2s.webp";
import coralCanyon3 from "@/screens/square205/images/coral/canyon-3s.jpg";
import coralCanyon4 from "@/screens/square205/images/coral/canyon-4s.webp";
import coralGolfer from "@/screens/square205/images/coral/clubhouse.jpg";
import coralIcon from "@/screens/square205/images/coral/icon.png";
import coralLogoWhite from "@/screens/square205/images/coral/logo-white.svg";
import coralLogo from "@/screens/square205/images/coral/logo.svg";
import audubon from "@/screens/square205/images/memphis/audubon.jpg";
import audubonClubhouse from "@/screens/square205/images/memphis/audubon-clubhouse.jpg";
import audubonDining from "@/screens/square205/images/memphis/audubon-dining.jpg";
import audubonSkillsLab from "@/screens/square205/images/memphis/audubon-skills-lab.jpg";
import memphisEvents from "@/screens/square205/images/memphis/events.jpg";
import foxMeadows from "@/screens/square205/images/memphis/fox-meadows.jpg";
import galloway from "@/screens/square205/images/memphis/galloway.jpg";
import memphisIcon from "@/screens/square205/images/memphis/icon.png";
import memphisLogoWhite from "@/screens/square205/images/memphis/logo-white.png";
import memphisLogo from "@/screens/square205/images/memphis/logo.webp";
import overton from "@/screens/square205/images/memphis/overton.jpg";
import pineHill from "@/screens/square205/images/memphis/pine-hill.jpg";
import riverside from "@/screens/square205/images/memphis/riverside.jpg";
import whitehaven from "@/screens/square205/images/memphis/whitehaven.jpg";
import ridgesFall1 from "@/screens/square205/images/ridges/course-1.webp";
import ridgesFall2 from "@/screens/square205/images/ridges/course-2.webp";
import ridgesTrees from "@/screens/square205/images/ridges/course-3.webp";
import ridgesSunset from "@/screens/square205/images/ridges/course-4.webp";
import ridgesFlag from "@/screens/square205/images/ridges/course-5.webp";
import ridgesDinner from "@/screens/square205/images/ridges/dinner.webp";
import ridgesIcon from "@/screens/square205/images/ridges/icon.png";
import ridgesClubhouse from "@/screens/square205/images/ridges/landscape.webp";
import ridgesLessons from "@/screens/square205/images/ridges/lessons.webp";
import ridgesLogoWhite from "@/screens/square205/images/ridges/logo-white.png";
import ridgesOuting from "@/screens/square205/images/ridges/outing.jpg";
import ridgesSalmon from "@/screens/square205/images/ridges/salmon.webp";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

/** The streamlined IA: the same six pages on every club site (labels can change, order can't). */
export type SitePage = "play" | "rates" | "practice" | "events" | "dine" | "visit";

export interface SiteNavItem {
    id: SitePage;
    label: string;
    href: string;
}

/**
 * The template's look. One template, a few switches:
 * `display` serif (editorial) or sans (uppercase, sporty); `radius` sharp, soft or pill corners;
 * `surface` the page colour; `header` light (logo on the page colour) or brand (logo on the club colour).
 */
export interface SiteLook {
    display: "serif" | "sans";
    radius: "sharp" | "soft" | "pill";
    surface: "sand" | "white" | "mist";
    header: "light" | "brand";
}

export interface Stat {
    value: string;
    label: string;
}

export interface RateRow {
    label: string;
    detail?: string;
    /** Up to three price columns, matching the group's `columns`. */
    prices: string[];
}

export interface RateGroup {
    title: string;
    note?: string;
    columns: string[];
    rows: RateRow[];
}

export interface Feature {
    title: string;
    body: string;
    image?: string;
    meta?: string;
    /** In-site path (or a Crane Web path such as /shop or /tee-times). */
    href?: string;
    cta?: string;
}

export interface Faq {
    q: string;
    a: string;
}

export interface Review {
    name: string;
    stars: number;
    text: string;
    /** Placeholder until the club connects its Google reviews (shown with a "Sample" tag). */
    sample?: boolean;
}

export interface Tee {
    name: string;
    /** Swatch colour for the tee marker. */
    color: string;
    yards: number;
    rating: string;
    slope: string;
}

export interface Hole {
    n: number;
    par: 3 | 4 | 5;
    yards: number;
    hcp: number;
}

export interface CalendarItem {
    date: string;
    title: string;
    detail: string;
}

export interface HoursRow {
    label: string;
    value: string;
}

/** One course of a multi-course club (Memphis). `courseId` is its Crane `Course` (SQUARE205_COURSES). */
export interface ClubCourse {
    courseId: string;
    name: string;
    slug: string;
    tagline: string;
    image: string;
    summary: string;
    holes: 9 | 18;
    par: number;
    yards?: string;
    features: string[];
    rates: RateGroup;
    hours: string;
    manager?: string;
    /** Lowest adult green fee, for "from $X" on cards. */
    from: number;
    tees?: Tee[];
}

export interface ClubSite {
    id: "coral-canyon" | "ridges" | "memphis";
    name: string;
    shortName: string;
    tagline: string;
    /** Address-bar host for the prototype. */
    host: string;
    /** Today's live site, for the before/after in Square205 › Summary. */
    liveUrl: string;
    location: string;
    address: string;
    phone: string;
    email: string;
    logo: { onLight: string; onDark: string; mark: string; /** Header logo height (px). */ height: number };
    /** The club's main colour: the brand ramp's 600 step (needs AA contrast with white). */
    anchor: string;
    /** Second colour for eyebrows, numbers and small marks. */
    accent: string;
    look: SiteLook;
    /** Crane courses (SQUARE205_COURSES) this site books. The first is the default. */
    courseIds: string[];
    nav: SiteNavItem[];
    /** One-line status above the header (season, closures). */
    notice?: string;
    hero: { image: string; eyebrow: string; /** `*word*` sets that word in italic (serif) or accent colour (sans). */ title: string; body: string; caption: string };
    stats: Stat[];
    intro: { eyebrow: string; title: string; body: string; image: string };
    /** Home page cards into the rest of the site. */
    explore: Feature[];
    play: { title: string; body: string; image: string; designer: string; facts: Stat[]; tees?: Tee[]; holes?: Hole[]; gallery: { src: string; caption: string }[]; notes: Feature[] };
    rates: { intro: string; /** Read prices from the tee sheet (no published rate card). */ live?: boolean; groups: RateGroup[]; passes?: Feature[] };
    practice: { intro: string; items: Feature[] };
    events: { intro: string; items: Feature[]; calendar: CalendarItem[] };
    dine?: { name: string; body: string; image: string; images: string[]; hours: HoursRow[]; highlights: string[] };
    visit: { hours: HoursRow[]; policies: string[]; directions: string; faq: Faq[] };
    reviews: Review[];
    /** Multi-course clubs only (Memphis). */
    courses?: ClubCourse[];
}

const nav = (labels: Partial<Record<SitePage, string>> = {}, drop: SitePage[] = []): SiteNavItem[] =>
    (
        [
            { id: "play", label: "Play", href: "/play" },
            { id: "rates", label: "Rates", href: "/rates" },
            { id: "practice", label: "Practice & Learn", href: "/practice" },
            { id: "events", label: "Events", href: "/events" },
            { id: "dine", label: "Dine", href: "/dine" },
            { id: "visit", label: "Visit", href: "/visit" },
        ] satisfies SiteNavItem[]
    )
        .filter((n) => !drop.includes(n.id))
        .map((n) => ({ ...n, label: labels[n.id] ?? n.label }));

/* ------------------------------------------------------------------ */
/* Coral Canyon — Washington (St. George), Utah                       */
/* ------------------------------------------------------------------ */

const CORAL_TEES: Tee[] = [
    { name: "Black", color: "#111111", yards: 7146, rating: "75.2", slope: "148" },
    { name: "Blue", color: "#2F5FAF", yards: 6580, rating: "72.6", slope: "143" },
    { name: "White", color: "#F2F2F2", yards: 5810, rating: "69.0", slope: "128" },
    { name: "Red", color: "#B4372E", yards: 4676, rating: "64.1", slope: "118" },
];

const CORAL_HOLES: Hole[] = [
    [4, 458, 9], [3, 151, 15], [4, 438, 5], [3, 251, 7], [5, 615, 13], [4, 496, 1], [5, 525, 17], [3, 214, 11], [5, 558, 3],
    [4, 520, 6], [5, 580, 10], [3, 177, 12], [4, 399, 8], [4, 386, 2], [3, 114, 16], [5, 524, 18], [4, 312, 14], [4, 428, 4],
].map(([par, yards, hcp], i) => ({ n: i + 1, par: par as 3 | 4 | 5, yards, hcp }));

export const CORAL_CANYON: ClubSite = {
    id: "coral-canyon",
    name: "Coral Canyon Golf Course",
    shortName: "Coral Canyon",
    tagline: "Golf in red rock country",
    host: "coralcanyongolf.com",
    liveUrl: "https://coralcanyongolf.com",
    location: "Washington, Utah",
    address: "1925 Canyon Greens Dr, Washington, UT 84780",
    phone: "(435) 555-0170",
    email: "proshop@coralcanyon.example.com",
    logo: { onLight: coralLogo, onDark: coralLogoWhite, mark: coralIcon, height: 44 },
    anchor: "#6F4825",
    accent: "#C9773A",
    look: { display: "serif", radius: "sharp", surface: "sand", header: "light" },
    courseIds: ["coral-canyon"],
    nav: nav({ play: "The Course" }),
    hero: {
        image: coralCanyon1,
        eyebrow: "Washington · St. George, Utah",
        title: "Golf in *red rock* country",
        body: "Keith Foster's 18 holes run through lava rock and red sandstone, with views out to Zion and Bryce. Open all year.",
        caption: "Holes 9 & 18 from above · morning",
    },
    stats: [
        { value: "18", label: "Holes, par 72" },
        { value: "7,146", label: "Yards from the black tees" },
        { value: "75.2 / 148", label: "Rating / slope" },
        { value: "64", label: "Course record" },
    ],
    intro: {
        eyebrow: "01 — The course",
        title: "A desert course that *asks* for every club",
        body: "Wide landing areas, then greens tucked against red rock. New bunkers, cart paths and irrigation since Z Golf Management took over in 2020. Southern Utah's favourite tournament host.",
        image: coralCanyon4,
    },
    explore: [
        { title: "Practice & Learn", body: "Range, lessons, rental clubs and fitting days with the big brands.", image: coralGolfer, href: "/practice", cta: "Practice" },
        { title: "Tournaments & outings", body: "From 12-player scrambles to the Coral Canyon Amateur.", image: coralCanyon2, href: "/events", cta: "Plan an event" },
        { title: "Stay & play", body: "Packages with St. George hotels, tee times included.", image: coralCanyon3, href: "/events#inquire", cta: "See packages" },
    ],
    play: {
        title: "The course",
        body: "Designed by Keith Foster, Coral Canyon plays 7,146 yards from the tips through black lava rock and red sandstone outside St. George. Elevation changes and fast, true greens make it a real test; four sets of tees make it fun for everyone.",
        image: coralCanyon4,
        designer: "Keith Foster",
        facts: [
            { value: "18", label: "Holes" },
            { value: "72", label: "Par" },
            { value: "4", label: "Sets of tees" },
            { value: "Year-round", label: "Season" },
        ],
        tees: CORAL_TEES,
        holes: CORAL_HOLES,
        gallery: [
            { src: coralCanyon1, caption: "Holes 9 & 18 from above" },
            { src: coralCanyon4, caption: "Greens against the red rock" },
            { src: coralCanyon2, caption: "Bunkers rebuilt in 2021" },
            { src: coralCanyon3, caption: "Late light over the back nine" },
        ],
        notes: [
            { title: "Soft spikes, collared shirts", body: "No denim. Golf shoes with soft spikes or spikeless only." },
            { title: "Carts", body: "Carts are required. One rider per seat, no extra carts or riders." },
            { title: "Singles", body: "Singles are paired so every group goes out full." },
        ],
    },
    rates: {
        intro: "Prices change with the day and the time. These come straight from the tee sheet, so they're always what you'll pay.",
        live: true,
        groups: [],
        passes: [
            { title: "Rental clubs", body: "Current-model sets, right and left handed.", meta: "Ask the golf shop", href: "/practice" },
            { title: "Ship Sticks", body: "Send your clubs ahead to the golf shop and travel light.", meta: "Door to door", href: "/visit" },
        ],
    },
    practice: {
        intro: "Warm up, sharpen up, or find the right set before your round.",
        items: [
            { title: "Driving range", body: "Grass tees, target greens and a short-game area by the clubhouse. Range balls are sold in the golf shop.", image: coralCanyon2, cta: "Buy range balls", href: "/shop" },
            { title: "Golf lessons", body: "Private lessons and playing lessons with our PGA staff, for every level.", image: coralGolfer, cta: "Ask about lessons", href: "/visit#contact" },
            { title: "Club fitting events", body: "Fitting days with TaylorMade, Callaway and Titleist through the season. Book a slot in the golf shop.", image: coralCanyon3, meta: "See the calendar", href: "/events" },
            { title: "Rental clubs", body: "Flying in? Current-model rental sets are ready at the golf shop.", image: coralCanyon4, cta: "Call the golf shop", href: "/visit#contact" },
        ],
    },
    events: {
        intro: "One of the best tournament hosts in Southern Utah: a shotgun start for 144, or a foursome with your company's name on the cart signs.",
        items: [
            { title: "Tournaments & outings", body: "Shotgun or tee-time starts, scoring, carts, range and food, planned with one person from the first call to the awards.", image: coralCanyon1, cta: "Start planning", href: "/events#inquire" },
            { title: "Coral Canyon Amateur", body: "Our two-day stroke-play championship, with a Senior Amateur the same season.", image: coralCanyon4, meta: "Championships" },
            { title: "Stay & play packages", body: "Rounds at Coral Canyon with a night in St. George. Pick your dates and we'll hold the tee times.", image: coralCanyon3, meta: "Packages", href: "/events#inquire" },
        ],
        calendar: [
            { date: "Jan 17", title: "TaylorMade fitting day", detail: "Range · 9 AM – 3 PM" },
            { date: "Feb 21", title: "Callaway fitting day", detail: "Range · 9 AM – 3 PM" },
            { date: "Mar 14–15", title: "Coral Canyon Amateur", detail: "36 holes stroke play" },
            { date: "Apr 11", title: "Senior Amateur", detail: "55 and over · 18 holes" },
        ],
    },
    dine: {
        name: "The clubhouse grill",
        body: "Breakfast before the round, lunch at the turn and a cold drink on the patio after. Order ahead from your phone and pick up at the window.",
        image: coralGolfer,
        images: [coralCanyon3, coralCanyon2],
        hours: [
            { label: "Every day", value: "7:00 AM – 3:00 PM" },
            { label: "Beverage cart", value: "On course from 9:00 AM" },
        ],
        highlights: ["Breakfast burritos", "Grab-and-go at the turn", "Patio with course views", "Tournament catering"],
    },
    visit: {
        hours: [
            { label: "Golf shop", value: "Every day · 6:30 AM – dusk" },
            { label: "First tee time", value: "7:00 AM (seasonal)" },
            { label: "Range", value: "Opens 30 min before first tee" },
        ],
        policies: ["Soft spikes or spikeless shoes", "Collared shirts, no denim", "Carts required on the course", "Singles are paired", "Cancel up to 24 hours before your tee time"],
        directions: "15 minutes east of St. George off SR-9, on the way to Zion National Park.",
        faq: [
            { q: "Do I need a tee time?", a: "Yes. Book online up to 7 days ahead, or call the golf shop for groups of 12 or more." },
            { q: "What's the dress code?", a: "Collared shirts and golf shoes with soft spikes or no spikes. No denim." },
            { q: "Can I walk?", a: "Carts are required at Coral Canyon. The holes are spread out across the canyon." },
            { q: "What if the weather turns?", a: "We watch lightning with an on-site weather system. If we close the course, unplayed holes are credited back to your account." },
            { q: "Do you rent clubs?", a: "Yes, current-model sets for men and women, right and left handed." },
        ],
    },
    reviews: [
        { name: "Benerito F.", stars: 4, text: "Great course to enjoy 9 or a full 18." },
        { name: "Boro", stars: 5, text: "Challenging for a 4 handicap: fast greens and real elevation changes." },
        { name: "Kenneth W.", stars: 4, text: "Staff were friendly from the golf shop to the starter." },
    ],
};

/* ------------------------------------------------------------------ */
/* The Ridges at Sand Creek — Jordan, Minnesota                       */
/* ------------------------------------------------------------------ */

export const RIDGES: ClubSite = {
    id: "ridges",
    name: "The Ridges at Sand Creek",
    shortName: "The Ridges",
    tagline: "Minnesota's premier public golf course",
    host: "ridgesatsandcreek.com",
    liveUrl: "https://www.ridgesatsandcreek.com",
    location: "Jordan, Minnesota",
    address: "21775 Ridges Dr, Jordan, MN 55352",
    phone: "(952) 555-0144",
    email: "golf@ridges.example.com",
    logo: { onLight: ridgesLogoWhite, onDark: ridgesLogoWhite, mark: ridgesIcon, height: 46 },
    anchor: "#00543B",
    accent: "#C27A2C",
    look: { display: "sans", radius: "pill", surface: "white", header: "brand" },
    courseIds: ["ridges-sand-creek"],
    nav: nav({ play: "The Course" }),
    notice: "The 2026 season is over. 2027 Players Passes are on sale now.",
    hero: {
        image: ridgesFall2,
        eyebrow: "Jordan, Minnesota · Since 2000",
        title: "Minnesota's premier *public* course",
        body: "Joel Goldstrand's 18 holes roll across 170 acres of ridges, creeks and hardwoods, southwest of Minneapolis.",
        caption: "The back nine in October",
    },
    stats: [
        { value: "18", label: "Holes" },
        { value: "170", label: "Acres of ridges and hardwoods" },
        { value: "2000", label: "Year we opened" },
        { value: "50%", label: "Off green fees with a Players Pass" },
    ],
    intro: {
        eyebrow: "The course",
        title: "Big ridges. *Bigger* views.",
        body: "Elevated tees, rolling fairways and Sand Creek winding through the middle. Every hole looks different, and in fall the whole place lights up.",
        image: ridgesFall1,
    },
    explore: [
        { title: "Practice & Learn", body: "Range token cards, lessons, leagues and juniors.", image: ridgesLessons, href: "/practice", cta: "Practice" },
        { title: "Outings & weddings", body: "Shotgun starts for 144 and a clubhouse that seats your guests.", image: ridgesOuting, href: "/events", cta: "Plan an event" },
        { title: "The restaurant", body: "Lunch, dinner and Sunday breakfast overlooking the 18th.", image: ridgesDinner, href: "/dine", cta: "See the menu" },
    ],
    play: {
        title: "The course",
        body: "Opened in 2000 and designed by Joel Goldstrand, The Ridges plays across 170 acres of ridges and hardwoods along Sand Creek. Elevated tees, rolling fairways and big greens make it one of the most scenic public rounds in the Twin Cities.",
        image: ridgesFall1,
        designer: "Joel Goldstrand",
        facts: [
            { value: "18", label: "Holes" },
            { value: "170", label: "Acres" },
            { value: "2000", label: "Opened" },
            { value: "Apr – Oct", label: "Season" },
        ],
        gallery: [
            { src: ridgesFall2, caption: "Fall on the back nine" },
            { src: ridgesFall1, caption: "From above the ridges" },
            { src: ridgesSunset, caption: "Last group out" },
            { src: ridgesTrees, caption: "Hardwoods along Sand Creek" },
            { src: ridgesFlag, caption: "Big, fair greens" },
            { src: ridgesClubhouse, caption: "The clubhouse" },
        ],
        notes: [
            { title: "Leagues & juniors", body: "Weeknight leagues for men, women and couples, plus a junior program all summer.", href: "/practice" },
            { title: "Course policies", body: "Collared shirts, soft spikes, and one cart per two players.", href: "/visit" },
        ],
    },
    rates: {
        intro: "2026 public rates. Players Pass holders save 50% on every green fee.",
        groups: [
            {
                title: "Green fees",
                note: "Weekend and holiday 18-hole rate until 2 PM.",
                columns: ["9 holes", "18 holes"],
                rows: [
                    { label: "Weekday", prices: ["$28", "$48"] },
                    { label: "Weekend & holiday", prices: ["—", "$53"] },
                    { label: "Senior (62+), junior (10–17), young adult (18–24)", prices: ["$21", "$34"] },
                    { label: "Twilight (after 4 PM)", detail: "Walking / with cart", prices: ["—", "$40 / $49"] },
                    { label: "GHIN / MGA member", prices: ["—", "$45"] },
                ],
            },
            {
                title: "Carts",
                columns: ["9 holes", "18 holes"],
                rows: [
                    { label: "Per person", prices: ["$10.50", "$18"] },
                    { label: "Senior, per person", prices: ["$9", "$15"] },
                ],
            },
            {
                title: "Range token cards",
                columns: ["Price"],
                rows: [
                    { label: "24 tokens", prices: ["$72"] },
                    { label: "48 tokens", prices: ["$135"] },
                    { label: "72 tokens", prices: ["$195"] },
                ],
            },
        ],
        passes: [
            { title: "Players Pass", body: "50% off every green fee and earlier booking all season.", meta: "$375 single · $625 couple · $200 junior", href: "/shop", cta: "Buy a pass" },
            { title: "Patron Card", body: "$5 off 18 holes and $2.50 off 9 holes, every round.", meta: "$70", href: "/shop", cta: "Buy a card" },
        ],
    },
    practice: {
        intro: "A full practice facility, PGA lessons and a league for every night of the week.",
        items: [
            { title: "Practice facility", body: "Grass tees and target greens. Load a token card and hit as many buckets as you like.", image: ridgesFlag, meta: "Token cards from $72", href: "/rates", cta: "See token cards" },
            { title: "Lessons", body: "Private and group lessons with our teaching pros, from first swing to single digits.", image: ridgesLessons, cta: "Ask about lessons", href: "/visit#contact" },
            { title: "Leagues & juniors", body: "Weeknight leagues for men, women and couples, and a junior program all summer.", image: ridgesSunset, cta: "Join a league", href: "/events#inquire" },
        ],
    },
    events: {
        intro: "Outings, weddings and banquets on 170 acres, with one coordinator from the first call to the last toast.",
        items: [
            { title: "Golf outings", body: "Shotgun starts for up to 144 players, with scoring, carts, range and food packages.", image: ridgesOuting, cta: "Plan an outing", href: "/events#inquire" },
            { title: "Weddings", body: "Ceremony on the lawn, reception in the clubhouse, photos on the ridges at golden hour.", image: ridgesClubhouse, cta: "Plan a wedding", href: "/events#inquire" },
            { title: "Banquets & meetings", body: "Rooms for 20 to 200 with catering from our kitchen.", image: ridgesDinner, meta: "Private events" },
        ],
        calendar: [
            { date: "Apr 4", title: "Opening day", detail: "Tee sheet opens Mar 15" },
            { date: "Apr 14", title: "Leagues start", detail: "Mon – Thu evenings" },
            { date: "May 10", title: "Mother's Day brunch", detail: "Restaurant · 9 AM – 1 PM" },
            { date: "Jun 15", title: "Junior camp", detail: "Ages 8–15 · 4 mornings" },
        ],
    },
    dine: {
        name: "The Ridges restaurant",
        body: "Lunch and dinner every day but Sunday, Sunday breakfast, and a patio over the 18th green. Open to everyone, golfer or not.",
        image: ridgesDinner,
        images: [ridgesSalmon, ridgesClubhouse],
        hours: [
            { label: "Mon – Sat", value: "11:00 AM – 8:00 PM" },
            { label: "Sunday breakfast", value: "8:30 AM – 12:30 PM" },
            { label: "Sunday menu", value: "12:30 – 8:00 PM" },
        ],
        highlights: ["Patio over the 18th green", "Sunday breakfast", "Full bar", "Private dining for 20–200"],
    },
    visit: {
        hours: [
            { label: "Golf shop", value: "Every day · 7:00 AM – 7:00 PM" },
            { label: "Restaurant", value: "Mon – Sat 11 – 8 · Sun 8:30 – 8" },
            { label: "Season", value: "April – October" },
        ],
        policies: ["Collared shirts, soft spikes", "Two riders per cart", "Twilight rates start at 4 PM", "Cancel up to 24 hours before your tee time"],
        directions: "Off US-169 in Jordan, about 35 minutes southwest of downtown Minneapolis.",
        faq: [
            { q: "When does the season start?", a: "We open in April, weather permitting. The tee sheet for opening week goes live in mid-March." },
            { q: "What does a Players Pass include?", a: "50% off every green fee all season and earlier booking than the public. Singles, couples and juniors." },
            { q: "Is there a twilight rate?", a: "Yes. After 4 PM, 18 holes is $40 walking or $49 with a cart." },
            { q: "Can non-golfers eat at the restaurant?", a: "Of course. The restaurant and patio are open to everyone." },
        ],
    },
    reviews: [
        { name: "Mike R.", stars: 5, text: "Best public course in the south metro, and gorgeous in fall.", sample: true },
        { name: "Jen T.", stars: 5, text: "Greens were in great shape and the pace was good on a Saturday.", sample: true },
        { name: "Dave K.", stars: 4, text: "Hilly but worth it. Take a cart.", sample: true },
    ],
};

/* ------------------------------------------------------------------ */
/* Memphis Public Links — City of Memphis Golf (7 courses)            */
/* ------------------------------------------------------------------ */

const memphisRates = (rows: RateRow[], note?: string): RateGroup => ({ title: "Green fees", note, columns: ["9 holes", "18 holes"], rows });

export const MEMPHIS_COURSES: ClubCourse[] = [
    {
        courseId: "memphis-audubon",
        slug: "audubon",
        name: "Audubon Park",
        tagline: "The flagship, renovated by Bill Bergin",
        image: audubon,
        summary: "Memphis's flagship public course, renovated by Bill Bergin, with a full range, the 6-hole Little Course at Cherry Road and a new clubhouse with a skills lab, swing suite and dining.",
        holes: 18,
        par: 70,
        features: ["Bill Bergin renovation", "Driving range", "Little Course (6 holes)", "New clubhouse & skills lab"],
        rates: memphisRates(
            [
                { label: "Mon – Thu", prices: ["$18", "$35"] },
                { label: "Fri – Sun", prices: ["$23", "$45"] },
                { label: "Junior / senior", prices: ["$13", "$25"] },
                { label: "Cart, per person", prices: ["$10", "$20"] },
            ],
            "Little Course: $5 a round, $20 for 3 hours, juniors free.",
        ),
        hours: "Mon 1 – 9 PM · Tue – Sat 7 AM – 9 PM · Sun 7 AM – 7 PM",
        manager: "Bruno Strzalka, PGA",
        from: 35,
    },
    {
        courseId: "memphis-pine-hill",
        slug: "pine-hill",
        name: "Pine Hill",
        tagline: "Rolling hills, small greens, minutes from downtown",
        image: pineHill,
        summary: "A classic just south of downtown: rolling terrain, tree-lined fairways and small greens that reward a sharp short game.",
        holes: 18,
        par: 70,
        features: ["Near downtown", "Rolling terrain", "Small greens"],
        rates: memphisRates([
            { label: "Weekday", prices: ["$10", "$18"] },
            { label: "Weekend", prices: ["$14", "$27"] },
            { label: "Junior / senior (weekday)", prices: ["—", "$11"] },
            { label: "Cart, per person", prices: ["$10", "$20"] },
        ]),
        hours: "Tue – Sun · Closed Mondays",
        from: 18,
    },
    {
        courseId: "memphis-fox-meadows",
        slug: "fox-meadows",
        name: "Fox Meadows",
        tagline: "Tree-lined fairways and a chipping course",
        image: foxMeadows,
        summary: "Tree-lined fairways in East Memphis with a chipping course for the short game. Juniors play free on weekdays.",
        holes: 18,
        par: 71,
        features: ["Tree-lined fairways", "Chipping course", "Juniors free on weekdays"],
        rates: memphisRates([
            { label: "Weekday", prices: ["$10", "$18"] },
            { label: "Weekend", prices: ["$14", "$27"] },
            { label: "Junior (weekday)", prices: ["Free", "Free"] },
            { label: "Senior", prices: ["—", "$11"] },
        ]),
        hours: "Every day · Dawn to dusk",
        from: 18,
    },
    {
        courseId: "memphis-galloway",
        slug: "galloway",
        name: "Galloway",
        tagline: "Midtown classic with a patio to match",
        image: galloway,
        summary: "A Midtown favourite with a patio for the 19th hole. Saturday afternoons, a parent playing with a junior pays half and the junior plays free.",
        holes: 18,
        par: 71,
        features: ["Patio", "Family Saturdays", "PGA staff"],
        rates: memphisRates(
            [
                { label: "Mon – Thu", prices: ["$14", "$27"] },
                { label: "Fri – Sun", prices: ["$18", "$35"] },
                { label: "Junior / senior", prices: ["$10", "$18"] },
            ],
            "Saturdays after 12 PM: a parent with a junior pays half, the junior plays free.",
        ),
        hours: "Every day · Dawn to dusk",
        manager: "Sean McFetridge, PGA",
        from: 27,
    },
    {
        courseId: "memphis-overton-park",
        slug: "overton-park",
        name: "Overton Park 9",
        tagline: "Nine historic holes in the city's oldest park",
        image: overton,
        summary: "A par-34 nine inside Overton Park, with three sets of tees and a historic clubhouse you can book for parties.",
        holes: 9,
        par: 34,
        yards: "2,125",
        features: ["Historic clubhouse", "Three sets of tees", "Juniors free on weekdays"],
        rates: memphisRates([
            { label: "Weekday", prices: ["$14", "—"] },
            { label: "Weekend", prices: ["$18", "—"] },
            { label: "Junior (weekday)", prices: ["Free", "—"] },
            { label: "Senior", prices: ["$12", "—"] },
        ]),
        hours: "Every day · Dawn to dusk",
        from: 14,
        tees: [
            { name: "Sky", color: "#3B82C4", yards: 2125, rating: "—", slope: "—" },
            { name: "Forest", color: "#2F6B3A", yards: 1940, rating: "—", slope: "—" },
            { name: "Wildflower", color: "#C2569B", yards: 1755, rating: "—", slope: "—" },
        ],
    },
    {
        courseId: "memphis-whitehaven",
        slug: "whitehaven",
        name: "Whitehaven",
        tagline: "Nine holes, a range and room for a reception",
        image: whitehaven,
        summary: "A friendly nine with a driving range, clinics, and banquet space that hosts outdoor weddings.",
        holes: 9,
        par: 36,
        features: ["Driving range", "Banquet & weddings", "Clinics"],
        rates: memphisRates([
            { label: "Every day", prices: ["$10", "—"] },
            { label: "Junior", prices: ["Free", "—"] },
            { label: "Senior", prices: ["$7", "—"] },
            { label: "Cart / range bucket", prices: ["$5 / $5", "—"] },
        ]),
        hours: "Tue – Sun · Closed Mondays",
        from: 10,
    },
    {
        courseId: "memphis-riverside",
        slug: "riverside",
        name: "Riverside",
        tagline: "Nine holes over McKellar Lake",
        image: riverside,
        summary: "A par-36 nine with views over McKellar Lake. 2,918 yards, open Monday, Saturday and Sunday.",
        holes: 9,
        par: 36,
        yards: "2,918",
        features: ["McKellar Lake views", "Juniors free"],
        rates: memphisRates([
            { label: "Every day", prices: ["$10", "$20"] },
            { label: "Junior", prices: ["Free", "Free"] },
            { label: "Senior", prices: ["$7", "—"] },
        ]),
        hours: "Mon, Sat & Sun",
        from: 10,
    },
];

export const MEMPHIS: ClubSite = {
    id: "memphis",
    name: "Memphis Public Links",
    shortName: "Memphis Public Links",
    tagline: "Better play. Every day.",
    host: "memphispubliclinks.com",
    liveUrl: "https://memphispubliclinks.com",
    location: "Memphis, Tennessee",
    address: "City of Memphis Golf · 663 Cherry Rd, Memphis, TN 38117",
    phone: "(901) 555-0100",
    email: "golf@memphis.example.com",
    logo: { onLight: memphisLogo, onDark: memphisLogoWhite, mark: memphisIcon, height: 40 },
    anchor: "#0F3D25",
    accent: "#88792C",
    look: { display: "sans", radius: "sharp", surface: "mist", header: "light" },
    courseIds: MEMPHIS_COURSES.map((c) => c.courseId),
    nav: nav({ play: "Courses" }, ["dine"]).map((n) => (n.id === "play" ? { ...n, href: "/courses" } : n)),
    hero: {
        image: audubon,
        eyebrow: "City of Memphis Golf",
        title: "Seven courses. *One city.*",
        body: "From the new Audubon clubhouse to the nine holes in Overton Park, every city course books in one place, from $10.",
        caption: "Audubon Park · after the Bergin renovation",
    },
    stats: [
        { value: "7", label: "City courses" },
        { value: "99", label: "Holes of public golf" },
        { value: "$10", label: "Nine holes, from" },
        { value: "Free", label: "Junior golf on weekdays at most courses" },
    ],
    intro: {
        eyebrow: "Coming to Audubon",
        title: "A new home for *Memphis golf*",
        body: "Audubon's new clubhouse adds a skills lab, a swing suite and a restaurant overlooking the course, right next to the 6-hole Little Course at Cherry Road.",
        image: audubonClubhouse,
    },
    explore: [
        { title: "Learn & practice", body: "Ranges, the Little Course, clinics and junior camps.", image: audubonSkillsLab, href: "/practice", cta: "Get better" },
        { title: "Events & tournaments", body: "The city series, junior camps and clinics at Audubon.", image: memphisEvents, href: "/events", cta: "See events" },
        { title: "Rules & visiting", body: "Hours, rules, rain checks and handicaps in one place.", image: galloway, href: "/visit", cta: "Plan a visit" },
    ],
    play: {
        title: "Seven city courses",
        body: "Four eighteens and three nines, from Audubon's championship layout to a lakeside nine at Riverside. One account books them all.",
        image: audubon,
        designer: "City of Memphis",
        facts: [
            { value: "4", label: "18-hole courses" },
            { value: "3", label: "9-hole courses" },
            { value: "2", label: "Practice ranges" },
            { value: "1", label: "Account for all of them" },
        ],
        gallery: [
            { src: audubon, caption: "Audubon Park" },
            { src: pineHill, caption: "Pine Hill" },
            { src: galloway, caption: "Galloway" },
            { src: overton, caption: "Overton Park" },
        ],
        notes: [],
    },
    rates: {
        intro: "Every city course, side by side. Juniors play free on weekdays at most courses.",
        groups: [],
    },
    practice: {
        intro: "Ranges, a six-hole course for beginners, clinics every week and junior camps all summer.",
        items: [
            { title: "Audubon range", body: "Small, medium and large buckets. Mon 1 – 9 PM, Tue – Sat 7 AM – 9 PM, Sun 7 AM – 7 PM.", image: audubon, meta: "$8 · $14 · $20 buckets", cta: "Buy a bucket", href: "/shop" },
            { title: "The Little Course at Cherry Road", body: "Six short holes at Audubon. Perfect for first-timers, kids and a quick evening loop.", image: audubonSkillsLab, meta: "$5 a round · $20 for 3 hours · juniors free" },
            { title: "Skills lab & swing suite", body: "Coming with Audubon's new clubhouse: launch monitors, fitting and lessons all year.", image: audubonClubhouse, meta: "Coming soon" },
            { title: "Clinics & junior camps", body: "Weekly clinics at Audubon and Whitehaven, and junior camps through the summer.", image: memphisEvents, cta: "See events", href: "/events" },
        ],
    },
    events: {
        intro: "City tournaments, clinics and camps across all seven courses.",
        items: [
            { title: "City tournament series", body: "Stroke play and team events across the city courses, all season.", image: galloway, meta: "Tournaments", href: "/events#inquire", cta: "Get the schedule" },
            { title: "Junior golf camp", body: "A week of instruction and on-course play for ages 7 to 17.", image: memphisEvents, meta: "Summer camps", href: "/events#inquire", cta: "Reserve a spot" },
            { title: "Audubon clinics", body: "Short-game, full-swing and ladies' clinics with the Audubon PGA staff.", image: audubonSkillsLab, meta: "Weekly" },
            { title: "Banquets & weddings", body: "Whitehaven's banquet room and the historic Overton Park clubhouse host parties and receptions.", image: whitehaven, meta: "Private events", href: "/events#inquire", cta: "Ask about dates" },
        ],
        calendar: [
            { date: "Jan 10", title: "Winter short-game clinic", detail: "Audubon · Sat 10 AM" },
            { date: "Feb 7", title: "Ladies' full-swing clinic", detail: "Audubon · Sat 10 AM" },
            { date: "Mar 21", title: "City Four-Ball", detail: "Galloway · 18 holes" },
            { date: "Jun 9–12", title: "Junior golf camp", detail: "Audubon · ages 7–17" },
        ],
    },
    visit: {
        hours: [
            { label: "Most courses", value: "Every day · Dawn to dusk" },
            { label: "Pine Hill & Whitehaven", value: "Closed Mondays" },
            { label: "Riverside", value: "Mon, Sat & Sun" },
        ],
        policies: ["Tee times at every course, book up to 7 days ahead", "Golf attire; no tank tops or cutoffs", "Rain checks for unplayed holes", "Juniors play free on weekdays at most courses", "Cancel up to 24 hours before your tee time"],
        directions: "Seven courses across the city. Pick one under Courses for address and hours.",
        faq: [
            { q: "Can I book every city course in one place?", a: "Yes. One account books all seven courses, and your rounds, receipts and rain checks stay together." },
            { q: "Do juniors really play free?", a: "On weekdays at Fox Meadows, Overton Park, Whitehaven and Riverside. Audubon, Pine Hill and Galloway have junior rates." },
            { q: "How do I get a handicap?", a: "Sign up through the Golf Association of Memphis. We'll add your GHIN number to your account so scores post from any city course." },
            { q: "Which course is best for beginners?", a: "Start at the Little Course at Cherry Road (six short holes at Audubon) or the nine at Overton Park." },
        ],
    },
    reviews: [
        { name: "Andre M.", stars: 5, text: "Audubon is in the best shape I've seen it in years.", sample: true },
        { name: "Keisha L.", stars: 5, text: "Took my son to Overton Park on a weekday. He played free and loved it.", sample: true },
        { name: "Tom H.", stars: 4, text: "Pine Hill is a great quick round close to downtown.", sample: true },
    ],
    courses: MEMPHIS_COURSES,
};

export const CLUB_SITES: ClubSite[] = [CORAL_CANYON, RIDGES, MEMPHIS];

/** A Crane Web organization for the club, so booking pages offer only the club's course(s). */
export const clubOrg = (club: ClubSite): WebOrg => ({
    id: `s205-${club.id}`,
    name: club.name,
    shortName: club.shortName,
    logo: club.logo.mark,
    location: club.location,
    phone: club.phone,
    email: club.email,
    courses: club.courseIds,
    sections: [
        { id: "tee-times", label: "Tee Times", short: "Tee", href: "/tee-times" },
        { id: "shop", label: "Shop", short: "Shop", href: "/shop" },
    ],
    anyCourseLabel: club.courses ? "Any city course" : club.shortName,
    // The club site owns "/", so Crane Web must not redirect it to /tee-times.
    hasHome: true,
    host: club.host,
});

export const memphisCourseBySlug = (slug: string) => MEMPHIS_COURSES.find((c) => c.slug === slug);
