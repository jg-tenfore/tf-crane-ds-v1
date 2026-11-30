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
 * One activity punch = one reservation, any length (Justin's decision on Fox, Nov 30): a 90-minute bay
 * booking still uses 1 punch.
 */
import { TODAY } from "./crane";

export type PunchKind = "round" | "transport" | "activity" | "product" | "clinic" | "lesson";

export interface PunchItem {
    id: string;
    kind: PunchKind;
    /** As Buck words it: "Any round", "Any activity", or a product name. */
    label: string;
    /** For kind "product": the shop product ids a punch covers. */
    productIds?: string[];
    /** For kind "activity": optional cap on bay time per punch. Unused: one punch = one reservation. */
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

/** Cancel an activity reservation at least this long before it starts and its punch comes back. */
export const PUNCH_CANCEL_CUTOFF_HOURS = 24;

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

/** Punches an activity booking takes: always 1 (one punch = one reservation, any length). Kept as a function so the rule can change in one place. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const punchesForActivity = (_item: PunchItem, _durationMinutes: number) => 1;

/**
 * Checkout: how many units of a line the card covers (one punch per unit, up to what's left) when the
 * golfer leaves "Use punch card" on.
 */
export const punchesForLine = (item: PunchItem, qty: number) => Math.min(qty, punchesLeft(item));

/** Can this activity reservation still be cancelled with the punch returned? */
export const punchReturnedOnCancel = (startsAt: Date, now: Date = TODAY) => startsAt.getTime() - now.getTime() >= PUNCH_CANCEL_CUTOFF_HOURS * 3_600_000;
