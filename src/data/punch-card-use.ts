/**
 * Using punch cards in Crane and Crane Web (Reviews › Nov 30 – Checkout punch cards).
 *
 * Punch cards are built in Buck (Products › Punch Cards, the 3A builder): one card holds several items,
 * each with its own punches: Any round (green fees), Any transportation, Any activity (with minutes), a
 * specific product (e.g. Large Range Bucket), clinics and lessons. This file is the golfer side: which
 * card covers what, how many punches a thing takes, and what's left.
 *
 * The three flows (Justin, Nov 30):
 * 1. **Paying at checkout** (shop items like range buckets): a covered line is zeroed out with "Punch
 *    card · 1 punch", automatically, with a toggle to save the punch and pay instead. A $0 total
 *    completes without a card.
 * 2. **Booking golf:** nothing is redeemed online. Booking just says the golfer has rounds on a card to
 *    use; the pro shop redeems the punch at check-in.
 * 3. **Booking an activity (simulator bays):** a punch is held when the reservation is made, so a member
 *    can't book more than their punches. With none left, the booking is paid for instead. Cancelling
 *    before the cutoff returns the punch; later, or a no-show, spends it.
 *
 * Activity punches round up by length (WEB-1577; Justin, Dec 8, replacing the Nov 30 "1 per reservation"):
 * on a "60 min each" line a 90-minute booking uses 2 punches. A line with no length is still 1 punch per
 * booking, so the Simulator Membership below (no length) keeps its Nov 30 behaviour.
 */
import { DEFAULT_CANCEL_WINDOW_HOURS, TODAY } from "./crane";

export type PunchKind = "round" | "transport" | "activity" | "product" | "clinic" | "lesson";

export interface PunchItem {
    id: string;
    kind: PunchKind;
    /** As Buck words it: "Any round", "Any activity", or a product name. */
    label: string;
    /** For kind "product": the shop product ids a punch covers. */
    productIds?: string[];
    /** For kind "activity": minutes per punch ("60 min each"); a longer booking rounds up (WEB-1577). None: 1 per booking. */
    minutes?: number;
    total: number;
    used: number;
    /** Punches held by upcoming activity reservations (not spent yet). */
    held?: number;
}

export interface GolferPunchCard {
    id: string;
    name: string;
    number: string;
    expires: Date;
    items: PunchItem[];
}

/**
 * The course's cancellation window (Justin, Dec 8: "the cancel rule is set by the course"). Cancel an
 * activity reservation before it and its punches come back; later, or a no-show, uses them. The number is
 * the course's setting, never ours; the prototype's courses use 24.
 */
export const COURSE_CANCEL_WINDOW_HOURS = DEFAULT_CANCEL_WINDOW_HOURS;

/** The sample golfer's cards: a golf & range card, and a simulator membership with 2 punches left. */
export const GOLFER_PUNCH_CARDS: GolferPunchCard[] = [
    {
        id: "pc-golf-range",
        name: "Golf & Range Card",
        number: "19581",
        expires: new Date(2027, 7, 19),
        items: [
            { id: "pi-rounds", kind: "round", label: "Any round", total: 20, used: 3 },
            { id: "pi-bucket", kind: "product", label: "Large Range Bucket", productIds: ["ball-range-bucket-large"], total: 10, used: 2 },
        ],
    },
    {
        id: "pc-sim",
        name: "Simulator Membership",
        number: "20417",
        expires: new Date(2027, 2, 31),
        items: [{ id: "pi-sim", kind: "activity", label: "Any activity", total: 8, used: 5, held: 1 }],
    },
];

/** The same cards with the simulator punches all used: the "no punches left" state. */
export const GOLFER_PUNCH_CARDS_SIM_EMPTY: GolferPunchCard[] = GOLFER_PUNCH_CARDS.map((c) =>
    c.id === "pc-sim" ? { ...c, items: c.items.map((i) => ({ ...i, used: 7, held: 1 })) } : c,
);

/** Punches still available: not used and not held by an upcoming reservation. */
export const punchesLeft = (i: PunchItem) => Math.max(0, i.total - i.used - (i.held ?? 0));

/** What one punch on a card item is doing, in the order the dots draw them. */
export type PunchSlotState = "used" | "held" | "pending" | "left";

/**
 * One state per punch on an item, in order: used, held by an upcoming reservation, this booking (not
 * made yet), then left. Every punch visual (PunchDots, the branded card designs) draws from this, so
 * they can't disagree. `pending` is capped at what's left.
 */
export const punchSlots = (item: PunchItem, pending = 0): PunchSlotState[] => {
    const held = item.held ?? 0;
    const left = punchesLeft(item);
    const pend = Math.min(pending, left);
    return [
        ...Array<PunchSlotState>(item.used).fill("used"),
        ...Array<PunchSlotState>(held).fill("held"),
        ...Array<PunchSlotState>(pend).fill("pending"),
        ...Array<PunchSlotState>(left - pend).fill("left"),
    ].slice(0, item.total);
};

/** "17 of 20 left". */
export const punchesLeftLabel = (i: PunchItem) => `${punchesLeft(i)} of ${i.total} left`;

/** The first card item with punches that covers a shop product. */
export const punchForProduct = (cards: GolferPunchCard[], productId: string) => {
    for (const card of cards) {
        const item = card.items.find((i) => i.kind === "product" && i.productIds?.includes(productId) && punchesLeft(i) > 0);
        if (item) return { card, item };
    }
    return undefined;
};

/** The card item that covers rounds (any punches left), for the "use it at check-in" note. */
export const punchForRounds = (cards: GolferPunchCard[]) => {
    for (const card of cards) {
        const item = card.items.find((i) => i.kind === "round" && punchesLeft(i) > 0);
        if (item) return { card, item };
    }
    return undefined;
};

/** The card item that covers activities, with or without punches left (so "none left" can show). */
export const punchForActivity = (cards: GolferPunchCard[]) => {
    for (const card of cards) {
        const item = card.items.find((i) => i.kind === "activity");
        if (item) return { card, item };
    }
    return undefined;
};

/** How an activity line is punched, for notes: "1 punch per booking, any length" or "1 punch per 60 min; longer bookings round up". */
export const activityPunchRule = (item: PunchItem) => (item.minutes ? `1 punch per ${item.minutes} min; longer bookings round up` : "1 punch per booking, any length");

/** Punches an activity booking takes: rounded up by the line's length (90 min on "60 min each" = 2); 1 when the line has no length. */
export const punchesForActivity = (item: PunchItem, durationMinutes: number) => (item.minutes ? Math.ceil(durationMinutes / item.minutes) : 1);

/**
 * Checkout: how many units of a line the card covers (one punch per unit, up to what's left) when the
 * golfer leaves "Use punch card" on.
 */
export const punchesForLine = (item: PunchItem, qty: number) => Math.min(qty, punchesLeft(item));

/** Can this activity reservation still be cancelled with the punch returned? (Before the course's cancellation window.) */
export const punchReturnedOnCancel = (startsAt: Date, now: Date = TODAY, windowHours: number = COURSE_CANCEL_WINDOW_HOURS) =>
    startsAt.getTime() - now.getTime() >= windowHours * 3_600_000;

/* ------------------------------------------------------------------ */
/* At the register: the card's code, and its history (Nov 30 follow-up) */
/* ------------------------------------------------------------------ */

/**
 * The 12-digit code the register scans or the cashier types in: "49" + the card number padded to
 * 9 digits, plus a UPC-A check digit (see src/components/gift-cards/upc-barcode.tsx). Shown as one
 * barcode plus the digits: no QR beside it (Justin, Dec 1).
 */
export const punchRegisterCode = (card: Pick<GolferPunchCard, "number">) => registerCodeFor(card.number);

/** The register code for a card number (also used by older wallet cards that only carry a number). */
export const registerCodeFor = (cardNumber: string) => {
    const d11 = `49${cardNumber.padStart(9, "0")}`;
    const digits = d11.split("").map(Number);
    const odd = digits.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0);
    const even = digits.filter((_, i) => i % 2 === 1).reduce((a, b) => a + b, 0);
    return d11 + ((10 - ((odd * 3 + even) % 10)) % 10);
};

/** "4900 0019 5813": grouped in fours for typing into the register. */
export const formatRegisterCode = (code: string) => code.replace(/(\d{4})(?=\d)/g, "$1 ");


export type PunchActivityKind = "bought" | "used" | "redeemed" | "held" | "returned";

/** One line in a card's history. Newest first in PUNCH_HISTORY. */
export interface PunchActivity {
    id: string;
    cardId: string;
    /** The card item it touched (omit for "bought"). */
    itemId?: string;
    kind: PunchActivityKind;
    /** "Large Range Bucket", "Round at check-in", "Simulator bay". */
    title: string;
    /** "Picked up at the Pro Shop", "Sagamore Spring · 7:40 AM tee time". */
    detail: string;
    date: Date;
    /** Punches taken (+) or given back (−); 0 for "bought". */
    punches: number;
    /** Left on that item afterwards, e.g. 17 (of the item's total). */
    leftAfter?: number;
    /** An order number or booking id the line links to. */
    ref?: string;
}

const day = (m: number, d: number) => new Date(2026, m - 1, d);

/**
 * The sample golfer's history, consistent with GOLFER_PUNCH_CARDS: rounds 3 used (17 of 20 left),
 * buckets 2 used (8 of 10 left), simulator 5 used + 1 held (2 left), and one punch returned from a
 * bay cancelled in time (held Sep 26, returned Sep 28).
 */
export const PUNCH_HISTORY: PunchActivity[] = [
    { id: "ph-12", cardId: "pc-sim", itemId: "pi-sim", kind: "held", title: "Simulator bay", detail: `Held for Mon, Oct 12 · returned if cancelled ${COURSE_CANCEL_WINDOW_HOURS} hours ahead`, date: day(10, 7), punches: 1, leftAfter: 2 },
    { id: "ph-11", cardId: "pc-golf-range", itemId: "pi-rounds", kind: "redeemed", title: "Round at check-in", detail: "Sagamore Spring · 8:10 AM tee time", date: day(10, 3), punches: 1, leftAfter: 17 },
    { id: "ph-10", cardId: "pc-sim", itemId: "pi-sim", kind: "used", title: "Simulator bay", detail: "Bay 1 · 1 hr", date: day(10, 1), punches: 1, leftAfter: 3 },
    { id: "ph-09", cardId: "pc-sim", itemId: "pi-sim", kind: "returned", title: "Simulator bay cancelled", detail: "Cancelled 2 days ahead · punch returned", date: day(9, 28), punches: -1, leftAfter: 4 },
    { id: "ph-08b", cardId: "pc-sim", itemId: "pi-sim", kind: "held", title: "Simulator bay", detail: "Held for Wed, Sep 30", date: day(9, 26), punches: 1, leftAfter: 3 },
    { id: "ph-08", cardId: "pc-golf-range", itemId: "pi-bucket", kind: "used", title: "Large Range Bucket", detail: "Picked up at the Pro Shop", date: day(9, 26), punches: 1, leftAfter: 8, ref: "SG-100470" },
    { id: "ph-07", cardId: "pc-sim", itemId: "pi-sim", kind: "used", title: "Simulator bay", detail: "Bay 3 · 90 min", date: day(9, 24), punches: 1, leftAfter: 4 },
    { id: "ph-06", cardId: "pc-golf-range", itemId: "pi-rounds", kind: "redeemed", title: "Round at check-in", detail: "Sagamore Spring · 7:40 AM tee time", date: day(9, 19), punches: 1, leftAfter: 18 },
    { id: "ph-05", cardId: "pc-sim", itemId: "pi-sim", kind: "used", title: "Simulator bay", detail: "Bay 2 · 1 hr", date: day(9, 17), punches: 1, leftAfter: 5 },
    { id: "ph-04", cardId: "pc-sim", itemId: "pi-sim", kind: "used", title: "Simulator bay", detail: "Bay 1 · 2 hr", date: day(9, 10), punches: 1, leftAfter: 6 },
    { id: "ph-03", cardId: "pc-golf-range", itemId: "pi-bucket", kind: "used", title: "Large Range Bucket", detail: "Picked up at the Pro Shop", date: day(9, 5), punches: 1, leftAfter: 9, ref: "SG-100455" },
    { id: "ph-02", cardId: "pc-golf-range", itemId: "pi-rounds", kind: "redeemed", title: "Round at check-in", detail: "Sagamore Spring · 9:20 AM tee time", date: day(9, 5), punches: 1, leftAfter: 19 },
    { id: "ph-01b", cardId: "pc-sim", itemId: "pi-sim", kind: "used", title: "Simulator bay", detail: "Bay 4 · 1 hr", date: day(9, 3), punches: 1, leftAfter: 7 },
    { id: "ph-01a", cardId: "pc-sim", kind: "bought", title: "Simulator Membership", detail: "8 punches · Any activity", date: day(9, 1), punches: 0, ref: "SG-100402" },
    { id: "ph-01", cardId: "pc-golf-range", kind: "bought", title: "Golf & Range Card", detail: "20 rounds + 10 Large Range Buckets", date: day(8, 19), punches: 0, ref: "SG-100401" },
];

/** A card's history, newest first. */
export const punchHistoryFor = (cardId: string, history: PunchActivity[] = PUNCH_HISTORY) => history.filter((h) => h.cardId === cardId);

/** Where a punch happened, in the words the history uses (matches Fox). */
export const punchWhere = (h: PunchActivity) =>
    h.ref && h.ref.startsWith("SG-") ? `Online order ${h.ref}` : h.ref ? `Online reservation ${h.ref}` : h.kind === "redeemed" ? "Pro shop check-in" : h.kind === "held" || h.kind === "returned" ? "Online reservation" : h.kind === "bought" ? "Online order" : itemKind(h) === "activity" ? "Bay check-in" : "Pro shop";

const itemKind = (h: PunchActivity) => GOLFER_PUNCH_CARDS.flatMap((c) => c.items).find((i) => i.id === h.itemId)?.kind;
