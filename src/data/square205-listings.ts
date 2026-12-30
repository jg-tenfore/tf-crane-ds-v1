/**
 * Square205 — club listing pages on the TenFore marketplace (tenfore.golf/clubs/…).
 *
 * The template comes from the Sagamore Spring listing (sagamore-package, Apr 2026): photo mosaic, a
 * sticky tab bar (Overview · Course · Events · Restaurant · Reviews · Details · FAQs) and a right rail
 * where the Square205 booking widget now sits instead of a plain "Book Now" button.
 *
 * Sagamore's content is the template's own (menus, events, details, FAQs). The three Square205 clubs
 * are filled from their club-site data (src/data/square205.ts) through `listingFromClub`, so the
 * listing and the club website never disagree. Their rating is the average of the reviews we hold,
 * and the count is how many we hold: small, but honest. Ridges and Memphis reviews are samples.
 */
import type { SiteLook } from "@/data/square205";
import { CLUB_SITES, CORAL_CANYON, MEMPHIS, RIDGES, type ClubSite, type Faq } from "@/data/square205";
import sagBunkers from "@/screens/square205/images/sagamore/bunkers.jpg";
import sagCourse from "@/screens/square205/images/sagamore/course.webp";
import sagBurger from "@/screens/square205/images/sagamore/dish-burger.avif";
import sagOysters from "@/screens/square205/images/sagamore/dish-oysters.jpg";
import sagSteak from "@/screens/square205/images/sagamore/dish-steak.avif";
import sagFairway from "@/screens/square205/images/sagamore/fairway.webp";
import sagGolfDay from "@/screens/square205/images/sagamore/golf-day.jpg";
import sagGreen from "@/screens/square205/images/sagamore/green.jpg";
import sagHeader22 from "@/screens/square205/images/sagamore/header-spring-22.webp";
import sagHeader from "@/screens/square205/images/sagamore/header-spring.webp";
import sagLogo from "@/screens/square205/images/sagamore/logo.png";
import sagNinth from "@/screens/square205/images/sagamore/ninth.jpg";
import sagSign from "@/screens/square205/images/sagamore/sign.jpg";
import sagSpring19 from "@/screens/square205/images/sagamore/spring-19.jpg";
import sagWalkers from "@/screens/square205/images/sagamore/walkers.webp";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

/** What the booking widget needs to know about a club: its brand, its course(s) and where checkout lives. */
export interface WidgetClub {
    id: string;
    name: string;
    /** Club domain (checkout opens here unless the widget is given another host). */
    host: string;
    courseIds: string[];
    /** Shown at the foot of the overlay widget. */
    address?: string;
    phone?: string;
    logo: { onDark: string };
    anchor: string;
    accent: string;
    look: SiteLook;
}

/** Icon keys the listing page maps to Untitled UI icons. */
export type ListingIcon =
    | "flag" | "trophy" | "users" | "court" | "fitness" | "heart" | "target" | "calendar" | "utensils" | "home"
    | "pin" | "phone" | "hash" | "dollar" | "globe" | "clock" | "car" | "info" | "shirt" | "route" | "building" | "star";

export interface ListingBookable {
    title: string;
    detail: string;
    icon: ListingIcon;
}

export interface ListingEvent {
    /** e.g. "Tuesday, April 28". */
    date: string;
    title: string;
    body?: string;
    when: string;
    tag: string;
    /** "26 spots available" (neutral) or "6 spots left" (warning). */
    spots?: { text: string; low?: boolean };
    price?: { from: string; per: string };
    cta: "Register" | "Join waitlist" | "Learn more";
}

export interface MenuItem {
    name: string;
    price: string;
    body: string;
}

export interface Menu {
    name: string;
    hours: string;
    sections: { title: string; items: MenuItem[] }[];
}

export interface ListingRestaurant {
    name: string;
    blurb: string;
    dishes: { name: string; body: string; image: string; note?: string }[];
    /** Dining photos without dish names (clubs with no menu photography). */
    photos?: string[];
    /** Full menus with tabs (Sagamore); clubs without one show highlights and hours instead. */
    menus?: Menu[];
    highlights?: string[];
    hours?: { label: string; value: string }[];
}

export interface ListingReview {
    name: string;
    date?: string;
    stars: number;
    text: string;
    sample?: boolean;
}

export interface ListingDetail {
    icon: ListingIcon;
    label: string;
    value: string;
    /** Shown as a link (address, holes, website). */
    link?: boolean;
}

export interface ClubListing {
    /** URL slug on tenfore.golf/clubs/… */
    slug: string;
    name: string;
    /** Square logo or mark next to the name. */
    mark: string;
    rating: number;
    reviewCount: number;
    /** "closes at 7:00 PM" (open) or "Season opens in April" (closed). */
    status: { open: boolean; text: string };
    address: string;
    addressLines: [string, string];
    /** At least three: one big, two stacked. */
    photos: string[];
    tags: string[];
    about: string[];
    bookables: ListingBookable[];
    eventsIntro: string;
    events: ListingEvent[];
    restaurant?: ListingRestaurant;
    reviews: ListingReview[];
    galleryTitle: string;
    diningAreas?: string[];
    details: ListingDetail[];
    faqs: Faq[];
    /** The rail's second card: memberships, gift cards, passes. */
    extras: { title: string; body: string; cta: string }[];
    /** The booking widget in the rail. */
    widget: WidgetClub;
    /** Club website, for "Website" in Details. */
    website: string;
}

/* ------------------------------------------------------------------ */
/* Sagamore Spring — the template's own content                       */
/* ------------------------------------------------------------------ */

const SAGAMORE_MENUS: Menu[] = [
    {
        name: "Lunch",
        hours: "Mon – Fri · 11 AM – 3 PM",
        sections: [
            {
                title: "Starters",
                items: [
                    { name: "Buffalo Wings", price: "$14", body: "jumbo wings, house hot sauce, buttermilk blue cheese, celery" },
                    { name: "Loaded Potato Skins", price: "$12", body: "cheddar, bacon, scallions, sour cream" },
                    { name: "Oysters on the Half Shell", price: "$3.50 ea", body: "local Duxbury oysters, mignonette, cocktail sauce" },
                    { name: "Caesar Salad", price: "$13", body: "little gems, white anchovy, grana padano, sourdough croutons" },
                ],
            },
            {
                title: "Burgers & Sandwiches",
                items: [
                    { name: "The Sagamore Burger", price: "$18", body: "8oz Angus, aged cheddar, bacon-onion jam, brioche, fries" },
                    { name: "Smash Double", price: "$16", body: "two thin patties, American cheese, shack sauce, pickles" },
                    { name: "Fried Chicken Sandwich", price: "$15", body: "buttermilk brined, hot honey, slaw, pickles, potato bun" },
                    { name: "Clubhouse Reuben", price: "$16", body: "house pastrami, swiss, sauerkraut, russian, marble rye" },
                ],
            },
            {
                title: "Mains",
                items: [
                    { name: "Fish & Chips", price: "$19", body: "ale-battered haddock, thick-cut fries, malt vinegar, tartar" },
                    { name: "Shepherd's Pie", price: "$18", body: "braised short rib, root veg, whipped potato, rosemary" },
                ],
            },
        ],
    },
    {
        name: "Dinner",
        hours: "Mon – Sun · 5 PM – 10 PM",
        sections: [
            {
                title: "Raw Bar",
                items: [
                    { name: "Oysters", price: "$3.50 ea", body: "local Duxbury, mignonette, cocktail, lemon" },
                    { name: "Jumbo Shrimp Cocktail", price: "$18", body: "four jumbos, classic cocktail sauce, horseradish" },
                    { name: "Tuna Tartare", price: "$20", body: "yellowfin, avocado, soy-ginger, crispy wonton" },
                ],
            },
            {
                title: "Steaks & Chops",
                items: [
                    { name: "14oz NY Strip", price: "$48", body: "prime cut, rosemary butter, steak frites, charred lemon" },
                    { name: "10oz Filet Mignon", price: "$52", body: "center cut, bearnaise, whipped potato, grilled asparagus" },
                    { name: "Bone-in Pork Chop", price: "$34", body: "12oz Berkshire, apple-bourbon glaze, smoked cheddar grits" },
                    { name: "Steakhouse Burger", price: "$22", body: "dry-aged blend, gruyere, crispy shallot, truffle fries" },
                ],
            },
            {
                title: "From the Sea",
                items: [
                    { name: "Pan-Seared Scallops", price: "$36", body: "Nantucket bay scallops, sweet corn puree, pancetta" },
                    { name: "Atlantic Halibut", price: "$38", body: "roasted, brown butter, capers, fingerling potatoes" },
                ],
            },
        ],
    },
    {
        name: "Bar & Cocktails",
        hours: "Mon – Sun · 11 AM – close · Happy hour 4 – 6 PM weekdays",
        sections: [
            {
                title: "Cocktails",
                items: [
                    { name: "Clubhouse Old Fashioned", price: "$14", body: "bourbon, demerara, orange bitters, luxardo cherry" },
                    { name: "19th Hole Manhattan", price: "$15", body: "rye, sweet vermouth, angostura, brandied cherry" },
                    { name: "Sagamore Spritz", price: "$13", body: "aperol, prosecco, soda, orange" },
                    { name: "Espresso Martini", price: "$14", body: "vodka, cold brew, kahlua, vanilla" },
                ],
            },
            {
                title: "Beer on Tap",
                items: [
                    { name: "Night Shift Santilli IPA", price: "$8", body: "Everett, MA · 6.0% · American IPA" },
                    { name: "Jack's Abby House Lager", price: "$7", body: "Framingham, MA · 5.2% · Helles lager" },
                    { name: "Guinness Draught", price: "$8", body: "Ireland · 4.2% · Irish dry stout" },
                    { name: "Allagash White", price: "$8", body: "Portland, ME · 5.1% · Belgian-style wit" },
                ],
            },
        ],
    },
    {
        name: "Weekend Brunch",
        hours: "Sat & Sun · 9 AM – 2 PM",
        sections: [
            {
                title: "Mains",
                items: [
                    { name: "Buttermilk Pancakes", price: "$14", body: "three cakes, honey butter, Vermont maple" },
                    { name: "Steak & Eggs", price: "$24", body: "6oz sirloin, two eggs any style, home fries" },
                    { name: "Eggs Benedict", price: "$17", body: "canadian bacon, poached eggs, hollandaise, english muffin" },
                    { name: "Lobster Benedict", price: "$24", body: "butter-poached lobster, poached eggs, tarragon hollandaise" },
                ],
            },
            {
                title: "Brunch Cocktails",
                items: [
                    { name: "Bloody Mary", price: "$12", body: "vodka, house bloody mix, bacon, olive, celery" },
                    { name: "Mimosa", price: "$9", body: "prosecco, fresh orange juice" },
                ],
            },
        ],
    },
    {
        name: "Dessert",
        hours: "Served all day",
        sections: [
            {
                title: "Sweets",
                items: [
                    { name: "Warm Chocolate Chip Skillet", price: "$11", body: "giant cookie, vanilla bean ice cream, sea salt" },
                    { name: "New York Cheesecake", price: "$10", body: "graham crust, macerated berries, whipped cream" },
                    { name: "Key Lime Pie", price: "$9", body: "graham crust, toasted meringue, lime zest" },
                    { name: "Bourbon Bread Pudding", price: "$10", body: "brioche, bourbon caramel, vanilla ice cream" },
                ],
            },
        ],
    },
];

export const SAGAMORE_LISTING: ClubListing = {
    slug: "sagamore-spring",
    name: "Sagamore Spring Golf Club",
    mark: sagLogo,
    rating: 4.8,
    reviewCount: 2184,
    status: { open: true, text: "closes at 7:00 PM" },
    address: "1287 Main Street, Lynnfield, MA",
    addressLines: ["1287 Main Street, Suite 1", "Lynnfield, Massachusetts"],
    photos: [sagWalkers, sagFairway, sagSign, sagNinth, sagSpring19, sagGreen, sagHeader, sagHeader22, sagBunkers, sagCourse, sagGolfDay],
    tags: ["Public course", "Est. 1929", "North Shore favorite", "Walking-friendly"],
    about: [
        "A true pioneer of public golf in New England, Sagamore Spring has been welcoming players to the North Shore since 1929. The 18-hole layout winds through mature pines, glacial outcroppings, and a handful of quiet ponds — a characterful course that rewards thoughtful play without punishing the casual golfer.",
        "Owned and operated by the same family for four generations, the club stays true to what made it a local institution: great golf, honest value, and the kind of welcome that keeps regulars coming back week after week.",
    ],
    bookables: [
        { title: "Tee Times", detail: "18 holes · walk or ride", icon: "flag" },
        { title: "Club Events", detail: "Tournaments & leagues", icon: "trophy" },
        { title: "Golf Clinics", detail: "Group & junior lessons", icon: "users" },
        { title: "Pickleball", detail: "Court reservations", icon: "court" },
        { title: "Fitness", detail: "Swing & strength sessions", icon: "fitness" },
        { title: "Physical Therapy", detail: "Golf-specific recovery", icon: "heart" },
    ],
    eventsIntro: "Tournaments, leagues, and socials at Sagamore Spring. Open to members, guests, and the public unless noted.",
    events: [
        {
            date: "Tuesday, April 28",
            title: "Women's Morning League",
            body: "A welcoming weekly women's league playing 9 holes. All skill levels welcome — a great way to meet regular playing partners.",
            when: "Tuesdays 9:00 AM · 20 weeks",
            tag: "League",
            spots: { text: "26 spots available" },
            price: { from: "From $280", per: "per player" },
            cta: "Register",
        },
        {
            date: "Wednesday, April 29",
            title: "Men's Evening League",
            body: "A casual, competitive weekly 9-hole league with handicap-adjusted scoring. Teams of 2 play each week with prizes for weekly and season winners.",
            when: "Wednesdays 4:30 PM · 20 weeks (Apr 29 – Sep 9)",
            tag: "League",
            spots: { text: "6 spots left", low: true },
            price: { from: "From $320", per: "per team / per player" },
            cta: "Register",
        },
        {
            date: "Friday, May 8",
            title: "Couples League",
            body: "A relaxed weekly couples league with social hour after each round. Mixed skill levels and a light competitive format. Dinner and drinks included in the social hour.",
            when: "Friday evenings 5:00 PM · 12 weeks",
            tag: "League",
            spots: { text: "Waitlist only", low: true },
            price: { from: "From $240", per: "per team / per player" },
            cta: "Join waitlist",
        },
    ],
    restaurant: {
        name: "The Caddyshack Grill",
        blurb: "Burgers, steaks, and cold beers from our clubhouse kitchen.",
        dishes: [
            { name: "The Sagamore Burger", body: "8oz Angus beef, aged cheddar, bacon-onion jam, brioche bun", image: sagBurger, note: "12 reviews" },
            { name: "14oz NY Strip", body: "Prime cut, rosemary butter, steak frites, charred lemon", image: sagSteak, note: "9 reviews" },
            { name: "Oysters on the Half Shell", body: "Local Duxbury oysters, mignonette, cocktail sauce, lemon", image: sagOysters, note: "7 reviews" },
        ],
        menus: SAGAMORE_MENUS,
    },
    reviews: [
        { name: "Michael D.", date: "Wed, Apr 22, 2026", stars: 5, text: "A North Shore gem. Played here with my father three generations ago and still bringing friends. The 9th is a classic." },
        { name: "Jennifer R.", date: "Mon, Apr 20, 2026", stars: 5, text: "Best-kept secret north of Boston!" },
        { name: "Tom B.", date: "Sat, Apr 18, 2026", stars: 5, text: "Course conditions have been outstanding this season. Greens are rolling true, fairways are tight." },
        { name: "Lisa V.", date: "Sat, Apr 18, 2026", stars: 5, text: "Took my daughter for her first round here. The staff couldn't have been kinder." },
        { name: "Ed K.", date: "Fri, Apr 17, 2026", stars: 5, text: "Great value for 18 holes. Fair prices, walkable layout, and the Rewards Club is a nice touch." },
        { name: "Sarah P.", date: "Tue, Apr 14, 2026", stars: 5, text: "Rich is the BEST — thanks so much for a great morning!!!" },
    ],
    galleryTitle: "Explore Sagamore Spring Golf Club photos",
    diningAreas: ["Clubhouse Snack Bar", "Outdoor Deck", "Turn Refreshments", "Event Space"],
    details: [
        { icon: "pin", label: "Location", value: "1287 Main Street, Lynnfield, MA 01940", link: true },
        { icon: "flag", label: "Holes", value: "18 Championship Holes", link: true },
        { icon: "phone", label: "Phone number", value: "(781) 555-0151" },
        { icon: "hash", label: "Par", value: "70" },
        { icon: "flag", label: "Course type", value: "Public Golf Course" },
        { icon: "route", label: "Course style", value: "Parkland, Tree-Lined" },
        { icon: "dollar", label: "Price range", value: "$$" },
        { icon: "globe", label: "Website", value: "sagamoregolf.com", link: true },
        { icon: "route", label: "Yardage", value: "Approximately 5,970 yards" },
        { icon: "calendar", label: "Year opened", value: "1929" },
        { icon: "clock", label: "Hours of operation", value: "Daily 5:00 AM – sunset, weather permitting" },
        { icon: "car", label: "Cart policy", value: "Walking-friendly, Yamaha carts available" },
        { icon: "target", label: "Practice facilities", value: "Putting & chipping green next to the 9th" },
        { icon: "shirt", label: "Dress code", value: "Collared shirt recommended" },
    ],
    faqs: [
        { q: "How far in advance can I book a tee time?", a: "Up to 7 days ahead for the public, and up to 10 days for Rewards Club members. Weekend prime times fill quickly, so book early." },
        { q: "What's your cancellation policy?", a: "Cancel up to 24 hours before your round at no charge. Inside 24 hours the full green fee is charged unless the course closes for weather." },
        { q: "Are there twilight or off-peak rates?", a: "Yes: twilight pricing after 3 PM daily, weekday 10-round packs, junior rates for 17 and under, and military rates with ID." },
        { q: "Is walking allowed?", a: "Absolutely. Sagamore is walker-friendly and push carts rent at the clubhouse. The course walks at about 5,970 yards." },
        { q: "Is there a dress code?", a: "Collared shirts or golf-appropriate athletic tops. No denim, cutoffs or tank tops, and soft spikes only." },
        { q: "What happens if it rains?", a: "We play through light rain but close for lightning or unsafe conditions. If we close, your round is refunded or rescheduled." },
        { q: "Do I need a reservation to eat at the restaurant?", a: "Walk-ins are welcome, but reservations are recommended for dinner, weekend brunch and parties of 6 or more." },
        { q: "Do you sell gift cards?", a: "Yes, digital and physical, in any amount, good for green fees, lessons, the pro shop and dining." },
    ],
    extras: [
        { title: "Memberships", body: "Buy a bundle of rounds or unlimited play.", cta: "Buy" },
        { title: "Gift Cards", body: "Treat yourself or a friend to future rounds.", cta: "Buy" },
    ],
    widget: {
        id: "sagamore-spring",
        name: "Sagamore Spring Golf Club",
        host: "sagamoregolf.com",
        courseIds: ["sagamore-spring"],
        logo: { onDark: sagLogo },
        anchor: "#13703B",
        accent: "#3A9B5C",
        look: { display: "sans", radius: "soft", surface: "white", header: "light" },
    },
    website: "sagamoregolf.com",
};

/* ------------------------------------------------------------------ */
/* Square205 clubs — filled from their club-site data                 */
/* ------------------------------------------------------------------ */

/** Per-club bits the club site doesn't carry: listing tags, open status and what can be booked. */
const EXTRA: Record<ClubSite["id"], Pick<ClubListing, "tags" | "status" | "bookables" | "extras"> & { details: ListingDetail[]; diningAreas?: string[] }> = {
    "coral-canyon": {
        tags: ["Public course", "Keith Foster design", "Open all year", "Red rock views"],
        status: { open: true, text: "golf shop closes at dusk" },
        bookables: [
            { title: "Tee Times", detail: "18 holes · cart included", icon: "flag" },
            { title: "Tournaments", detail: "Shotgun starts for 144", icon: "trophy" },
            { title: "Lessons & fittings", detail: "PGA staff · demo days", icon: "users" },
            { title: "Stay & play", detail: "Rounds + a night in St. George", icon: "home" },
        ],
        extras: [
            { title: "Gift Cards", body: "Good for green fees, lessons and the golf shop.", cta: "Buy" },
            { title: "Golf shop", body: "Apparel, balls and gear, picked up at the course.", cta: "Shop" },
        ],
        details: [
            { icon: "car", label: "Cart policy", value: "Carts required" },
            { icon: "route", label: "Course style", value: "Desert, lava rock and red sandstone" },
        ],
        diningAreas: ["Clubhouse grill", "Patio", "Beverage cart"],
    },
    ridges: {
        tags: ["Public course", "Opened 2000", "170 acres", "Players Pass"],
        status: { open: false, text: "season opens in April" },
        bookables: [
            { title: "Tee Times", detail: "18 holes · walk or ride", icon: "flag" },
            { title: "Golf outings", detail: "Up to 144 players", icon: "trophy" },
            { title: "Lessons & camps", detail: "Junior camp each June", icon: "users" },
            { title: "Weddings & banquets", detail: "Rooms for 20 to 200", icon: "building" },
        ],
        extras: [
            { title: "2027 Players Pass", body: "50% off every green fee all season.", cta: "Buy" },
            { title: "Gift Cards", body: "Treat yourself or a friend to future rounds.", cta: "Buy" },
        ],
        details: [
            { icon: "car", label: "Cart policy", value: "Two riders per cart" },
            { icon: "route", label: "Course style", value: "Ridges, hardwoods and creek crossings" },
        ],
        diningAreas: ["Restaurant", "Patio over the 18th green", "Private dining"],
    },
    memphis: {
        tags: ["City of Memphis", "7 courses", "99 holes", "Juniors free on weekdays"],
        status: { open: true, text: "most courses open dawn to dusk" },
        bookables: [
            { title: "Tee Times", detail: "Seven courses, one account", icon: "flag" },
            { title: "City tournaments", detail: "Stroke play & team events", icon: "trophy" },
            { title: "Clinics & camps", detail: "Audubon PGA staff", icon: "users" },
            { title: "Banquets", detail: "Whitehaven & Overton Park", icon: "building" },
        ],
        extras: [
            { title: "Junior golf", body: "Juniors play free on weekdays at four courses.", cta: "Learn" },
            { title: "Gift Cards", body: "Good at all seven city courses.", cta: "Buy" },
        ],
        details: [
            { icon: "car", label: "Cart policy", value: "Walk or ride at every course" },
            { icon: "route", label: "Courses", value: "Audubon, Pine Hill, Fox Meadows, Galloway, Overton Park, Whitehaven, Riverside" },
        ],
    },
};

/** "1925 Canyon Greens Dr, Washington, UT 84780" → ["1925 Canyon Greens Dr", "Washington, UT 84780"]. */
const splitAddress = (address: string): [string, string] => {
    const i = address.indexOf(", ");
    return i < 0 ? [address, ""] : [address.slice(0, i), address.slice(i + 2)];
};

/** A club's listing, built from its club-site data so the two can't drift apart. */
export const listingFromClub = (club: ClubSite): ClubListing => {
    const x = EXTRA[club.id];
    const stars = club.reviews.map((r) => r.stars);
    const rating = stars.length ? Math.round((stars.reduce((a, b) => a + b, 0) / stars.length) * 10) / 10 : 0;
    const photos = [club.hero.image, ...club.play.gallery.map((g) => g.src), club.intro.image, club.play.image].filter((src, i, all) => all.indexOf(src) === i);
    return {
        slug: club.id,
        name: club.name,
        mark: club.logo.mark,
        rating,
        reviewCount: club.reviews.length,
        status: x.status,
        address: club.address.replace(/ \d{5}$/, ""),
        addressLines: splitAddress(club.address),
        photos,
        tags: x.tags,
        about: [club.intro.body, club.play.body],
        bookables: x.bookables,
        eventsIntro: club.events.intro,
        // Calendar entries carry only a date, a title and one detail line; no description is invented.
        events: club.events.calendar.map((c) => ({ date: c.date, title: c.title, when: c.detail, tag: "Club calendar", cta: "Learn more" as const })),
        restaurant: club.dine && {
            name: club.dine.name,
            blurb: club.dine.body,
            // No food photos on file for these clubs, so no dish cards: their dining photos go in a plain strip.
            dishes: [],
            photos: [club.dine.image, ...club.dine.images],
            highlights: club.dine.highlights,
            hours: club.dine.hours,
        },
        reviews: club.reviews.map((r) => ({ name: r.name, stars: r.stars, text: r.text, sample: r.sample })),
        galleryTitle: `Explore ${club.name} photos`,
        diningAreas: x.diningAreas,
        details: (
            [
                { icon: "pin", label: "Location", value: club.address, link: true },
            ...club.play.facts.slice(0, 4).map((f) => ({ icon: "flag" as const, label: f.label, value: f.value })),
            { icon: "phone", label: "Phone number", value: club.phone },
            { icon: "globe", label: "Website", value: club.host, link: true },
            ...club.visit.hours.map((h) => ({ icon: "clock" as const, label: h.label, value: h.value })),
                ...x.details,
            ] satisfies ListingDetail[]
        ).filter((d, i, all) => all.findIndex((o) => o.label === d.label) === i),
        faqs: club.visit.faq,
        extras: x.extras,
        widget: { id: club.id, name: club.name, host: club.host, courseIds: club.courseIds, logo: club.logo, anchor: club.anchor, accent: club.accent, look: club.look },
        website: club.host,
    };
};

export const CORAL_LISTING = listingFromClub(CORAL_CANYON);
export const RIDGES_LISTING = listingFromClub(RIDGES);
export const MEMPHIS_LISTING = listingFromClub(MEMPHIS);
export const LISTINGS: ClubListing[] = [SAGAMORE_LISTING, ...CLUB_SITES.map(listingFromClub)];
