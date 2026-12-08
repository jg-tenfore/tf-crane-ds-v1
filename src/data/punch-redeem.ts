/**
 * Redeem punch cards at checkout (Reviews › Dec 2 – Redeem punch cards at checkout).
 *
 * Tickets: WEB-1577 (backend: Swan, Buck), MOB-227 (iPhone app, Igor), MOB-228 (Crane Web, Hamlet).
 * Built with the TF Fox DS session so Fox and Crane match; same scenario, same rules, same story names.
 *
 * Decisions (Justin, Dec 8, 2026):
 * - **Pattern: "Choose at payment"** (Dec 1 option 2, Weston's pick: "it represents a payment type the
 *   most"). The punch card is a Pay with method with a checklist of the lines it can cover. Covered
 *   lines start checked (MOB-227/228: applied automatically, untick to pay instead), and each tick is the
 *   explicit per-line choice WEB-1577 records.
 * - **Activities round up by length (WEB-1577).** On a "60 min each" line, 60 min = 1 punch and
 *   90 min = 2. A line with no length is 1 punch per booking.
 * - **No lessons yet.** Activities, clinics and products only; lessons come once Buck has a lesson item.
 *
 * Rules from WEB-1577, encoded here:
 * - Card choice: only unexpired cards with enough punches left for the whole booking; specific lines
 *   (soonest expiry first) before "Any" lines. A booking is covered by one card line, never split.
 * - Activities are punched when reserved (held), so a golfer can't book more than they have.
 * - Refunds and golfer cancels return the punches to the same card line.
 * - Behind the course flag `course-punch-card-items`: off, checkout has no punch card at all.
 */
import { TODAY } from "./crane";
import { COURSE_CANCEL_WINDOW_HOURS, punchesLeft, type GolferPunchCard, type PunchItem } from "./punch-card-use";

/* ------------------------------------------------------------------ */
/* The scenario (agreed with Fox)                                       */
/* ------------------------------------------------------------------ */

/** Card A: activities by the hour (4 of 5 left), range buckets (8 of 10), and one clinic (1 of 2). */
export const CARD_A: GolferPunchCard = {
    id: "pc-golf-range",
    name: "Golf & Range Card",
    number: "19581",
    expires: new Date(2027, 2, 31),
    items: [
        { id: "pa-activity", kind: "activity", label: "Any activity · 60 min each", minutes: 60, total: 5, used: 1 },
        { id: "pa-bucket", kind: "product", label: "Large Range Bucket", productIds: ["ball-range-bucket-large"], total: 10, used: 2 },
        { id: "pa-clinic", kind: "clinic", label: "Short Game Clinic", productIds: ["clinic-short-game"], total: 2, used: 1 },
    ],
};

/** Card B: simulator bays only (3 of 5 left), expiring sooner. Specific and sooner, so a bay uses it first. */
export const CARD_B: GolferPunchCard = {
    id: "pc-sim",
    name: "Simulator Membership",
    number: "20417",
    expires: new Date(2027, 0, 15),
    items: [{ id: "pb-bay", kind: "activity", label: "Simulator Bay · 60 min each", productIds: ["sim-bay"], minutes: 60, total: 5, used: 2 }],
};

/** The golfer's cards for Dec 2. */
export const REDEEM_CARDS: GolferPunchCard[] = [CARD_A, CARD_B];

/**
 * The prototypes' cards (:6022 iPhone, :6024/web/): the Dec 2 scenario, with card A keeping its
 * "Any round" line so the Nov 30 tee time flow still has punches.
 */
export const PROTOTYPE_PUNCH_CARDS: GolferPunchCard[] = [
    { ...CARD_A, items: [{ id: "pi-rounds", kind: "round", label: "Any round", total: 20, used: 3 }, ...CARD_A.items] },
    CARD_B,
];

/** Only card A: a bay comes off "Any activity" (the single-card flows). */
export const REDEEM_CARDS_A_ONLY: GolferPunchCard[] = [CARD_A];

/** Not enough for 90 minutes: Simulator Membership has 1 left and card A has no "Any activity" line. */
export const REDEEM_CARDS_SHORT: GolferPunchCard[] = [
    { ...CARD_A, items: CARD_A.items.filter((i) => i.id !== "pa-activity") },
    { ...CARD_B, items: CARD_B.items.map((i) => ({ ...i, used: 4 })) },
];

/** A card that only grants activities: it must still show in the golfer's punch cards (WEB-1577). */
export const ACTIVITIES_ONLY_CARD: GolferPunchCard = {
    id: "pc-sim-5",
    name: "Simulator 5-Pack",
    number: "21130",
    expires: new Date(2027, 5, 30),
    items: [{ id: "pc5-bay", kind: "activity", label: "Simulator Bay · 60 min each", productIds: ["sim-bay"], minutes: 60, total: 5, used: 0 }],
};

/** What's being bought or booked. Prices per unit. */
export const BAY = { id: "sim-bay", title: "Simulator Bay", date: new Date(2026, 11, 13), time: "6:00 PM", prices: { 60: 40, 90: 60 } as Record<number, number> };
export const CLINIC = { id: "clinic-short-game", title: "Short Game Clinic", date: new Date(2026, 11, 14), time: "10:00 AM", price: 45 };
export const BUCKET = { id: "ball-range-bucket-large", title: "Large Range Bucket", price: 14 };

/* ------------------------------------------------------------------ */
/* Which card line covers what                                          */
/* ------------------------------------------------------------------ */

export type RedeemKind = "activity" | "clinic" | "product" | "retail";

export interface RedeemLine {
    id: string;
    kind: RedeemKind;
    /** The activity, clinic or product id a card line names (sim-bay, clinic-short-game, a product id). */
    targetId: string;
    title: string;
    detail: string;
    /** Price of one unit. */
    price: number;
    /** Units: products can be several; a booking or a clinic seat is 1. */
    qty: number;
    /** Activities: the booking's length, for rounding up. */
    minutes?: number;
}

/** An "Any …" line covers the whole kind; anything else names specific items. */
export const isAnyLine = (item: PunchItem) => item.label.startsWith("Any ");

/** Does this card line cover the cart line? (Same kind, and either "Any" or it names the item.) */
export const lineCovers = (item: PunchItem, line: Pick<RedeemLine, "kind" | "targetId">) =>
    line.kind !== "retail" && item.kind === line.kind && (isAnyLine(item) || !!item.productIds?.includes(line.targetId));

/** Punches one unit takes: activities round up by the line's length; clinic seats and products are 1. */
export const punchesPerUnit = (item: PunchItem, line: Pick<RedeemLine, "kind" | "minutes">) =>
    line.kind === "activity" && item.minutes && line.minutes ? Math.ceil(line.minutes / item.minutes) : 1;

export const isExpired = (card: GolferPunchCard, today: Date = TODAY) => card.expires.getTime() < today.getTime();

export interface CardLine {
    card: GolferPunchCard;
    item: PunchItem;
}

/**
 * The card line that pays for one unit of a cart line (WEB-1577): unexpired, enough punches left for the
 * unit, specific before "Any", then soonest expiry. `left` overrides punches left (earlier cart lines).
 */
export const pickLine = (cards: GolferPunchCard[], line: Pick<RedeemLine, "kind" | "targetId" | "minutes">, left: (item: PunchItem) => number = punchesLeft, today: Date = TODAY): CardLine | undefined =>
    cards
        .filter((c) => !isExpired(c, today))
        .flatMap((card) => card.items.map((item) => ({ card, item })))
        .filter(({ item }) => lineCovers(item, line) && left(item) >= punchesPerUnit(item, line))
        .sort((a, b) => Number(isAnyLine(a.item)) - Number(isAnyLine(b.item)) || a.card.expires.getTime() - b.card.expires.getTime())[0];

/** Any line that would cover it if it had punches (for "Needs 2 punches · 1 left"). */
export const coveringLines = (cards: GolferPunchCard[], line: Pick<RedeemLine, "kind" | "targetId">, today: Date = TODAY): CardLine[] =>
    cards.filter((c) => !isExpired(c, today)).flatMap((card) => card.items.filter((item) => lineCovers(item, line)).map((item) => ({ card, item })));

/* ------------------------------------------------------------------ */
/* Activity search: the $0 price                                        */
/* ------------------------------------------------------------------ */

export type SearchPrice =
    | { kind: "punch"; punches: number; card: GolferPunchCard; item: PunchItem }
    | { kind: "short"; need: number; left: number; card: GolferPunchCard; item: PunchItem }
    | { kind: "pay" };

/**
 * What an activity result shows (MOB-227/228 #3): "$0 · 1 punch" when a card line covers this length,
 * "Needs 2 punches · 1 left" when a covering line is short, otherwise just the price.
 */
export const searchPrice = (cards: GolferPunchCard[], activityId: string, minutes: number, today: Date = TODAY): SearchPrice => {
    const line = { kind: "activity" as const, targetId: activityId, minutes };
    const hit = pickLine(cards, line, punchesLeft, today);
    if (hit) return { kind: "punch", punches: punchesPerUnit(hit.item, line), ...hit };
    const best = coveringLines(cards, line, today).sort((a, b) => punchesLeft(b.item) - punchesLeft(a.item))[0];
    return best ? { kind: "short", need: punchesPerUnit(best.item, line), left: punchesLeft(best.item), ...best } : { kind: "pay" };
};

/* ------------------------------------------------------------------ */
/* Checkout: the Pay with checklist                                     */
/* ------------------------------------------------------------------ */

/** Units the golfer has ticked per cart line (0 = pay for it). */
export type RedeemChoice = Record<string, number>;

export interface RedeemRow {
    line: RedeemLine;
    /** The card line that would pay (undefined: nothing covers it, or nothing has enough). */
    pick?: CardLine;
    /** Punches for one unit. */
    perUnit: number;
    /** Most units the punches can cover. */
    max: number;
    /** Units ticked (capped at max). */
    units: number;
    punches: number;
    credit: number;
    charged: number;
    /** Punches left on that card line after this order. */
    leftAfter: number;
}

/**
 * Applies the checklist to the cart, in cart order. Each line is paid from one card line (chosen by
 * pickLine); lines that share a card line share its punches. Lines nothing covers have no pick.
 */
export const redeem = (lines: RedeemLine[], cards: GolferPunchCard[], choice: RedeemChoice, today: Date = TODAY): RedeemRow[] => {
    const used = new Map<string, number>();
    const left = (item: PunchItem) => punchesLeft(item) - (used.get(item.id) ?? 0);
    const rows = lines.map((line) => {
        const pick = pickLine(cards, line, left, today);
        const full = round(line.price * line.qty);
        if (!pick) return { line, perUnit: 0, max: 0, units: 0, punches: 0, credit: 0, charged: full, leftAfter: 0 };
        const perUnit = punchesPerUnit(pick.item, line);
        const max = Math.min(line.qty, Math.floor(left(pick.item) / perUnit));
        const units = Math.max(0, Math.min(choice[line.id] ?? 0, max));
        used.set(pick.item.id, (used.get(pick.item.id) ?? 0) + units * perUnit);
        const credit = round(line.price * units);
        return { line, pick, perUnit, max, units, punches: units * perUnit, credit, charged: round(full - credit), leftAfter: 0 };
    });
    return rows.map((r) => (r.pick ? { ...r, leftAfter: left(r.pick.item) } : r));
};

/** Every covered line ticked at its most: how the Pay with checklist opens (MOB-227/228 #1). */
export const allTicked = (lines: RedeemLine[], cards: GolferPunchCard[], today: Date = TODAY): RedeemChoice =>
    Object.fromEntries(redeem(lines, cards, Object.fromEntries(lines.map((l) => [l.id, l.qty])), today).map((r) => [r.line.id, r.max]));

/** Sales tax on what's charged for goods; activities and clinics aren't taxed in this mock. */
export const REDEEM_TAX_RATE = 0.0625;

export const redeemTotals = (rows: RedeemRow[]) => {
    const subtotal = round(rows.reduce((s, r) => s + r.line.price * r.line.qty, 0));
    const credit = round(rows.reduce((s, r) => s + r.credit, 0));
    const punches = rows.reduce((n, r) => n + r.punches, 0);
    const tax = round(rows.filter((r) => r.line.kind === "product" || r.line.kind === "retail").reduce((s, r) => s + r.charged, 0) * REDEEM_TAX_RATE);
    return { subtotal, credit, punches, tax, total: round(subtotal - credit + tax) };
};

/** Punches and dollars per card, for the Pay with row ("Golf & Range Card · 3 punches · −$54.00"). */
export const byCard = (rows: RedeemRow[]) => {
    const m = new Map<string, { card: GolferPunchCard; punches: number; credit: number }>();
    for (const r of rows) {
        if (!r.pick || !r.units) continue;
        const e = m.get(r.pick.card.id) ?? { card: r.pick.card, punches: 0, credit: 0 };
        e.punches += r.punches;
        e.credit = round(e.credit + r.credit);
        m.set(r.pick.card.id, e);
    }
    return [...m.values()];
};

/* ------------------------------------------------------------------ */
/* Sample carts                                                         */
/* ------------------------------------------------------------------ */

export const bayLine = (minutes: 60 | 90): RedeemLine => ({
    id: `bay-${minutes}`,
    kind: "activity",
    targetId: BAY.id,
    title: BAY.title,
    detail: `Sun, Dec 13 · ${BAY.time} · ${minutes} min`,
    price: BAY.prices[minutes],
    qty: 1,
    minutes,
});

export const CLINIC_LINE: RedeemLine = { id: "clinic", kind: "clinic", targetId: CLINIC.id, title: CLINIC.title, detail: `Mon, Dec 14 · ${CLINIC.time} · 1 seat`, price: CLINIC.price, qty: 1 };

/** Product checkout: two buckets (covered) and a sleeve of balls (not). */
export const PRODUCT_LINES: RedeemLine[] = [
    { id: "bucket", kind: "product", targetId: BUCKET.id, title: BUCKET.title, detail: "100–110 balls · Pick up at the Pro Shop", price: BUCKET.price, qty: 2 },
    { id: "sleeve", kind: "retail", targetId: "ball-titleist-pro-v1-sleeve", title: "Titleist Pro V1 Sleeve", detail: "3 balls", price: 17.99, qty: 1 },
];

/** "1 punch" / "2 punches". */
export const punchWord = (n: number) => `${n} ${n === 1 ? "punch" : "punches"}`;

const usd = (n: number) => `$${n.toFixed(2)}`;

/**
 * The words, shared by Crane Web, the iPhone app and Fox so all three match exactly. Mostly the Dec 1
 * option 2 and Nov 30 strings; new only where a ticket asks for something new (the search price).
 */
export const REDEEM_COPY = {
    /** Activity search, a result a card covers (MOB-227/228 #3): price "$0", the normal price struck, then this. */
    searchPunch: (punches: number) => punchWord(punches),
    /** Activity search, a covering line without enough: shown under the normal price. */
    searchShort: (need: number, left: number) => `Needs ${punchWord(need)} · ${left} left`,
    /** Pay with: the punch card block. */
    payWithTitle: (card: GolferPunchCard) => `${card.name} #${card.number}`,
    payWithHint: "Pick what it pays for",
    /** A ticked row. */
    rowOn: (item: PunchItem, leftAfter: number) => `${item.label} · ${leftAfter} of ${item.total} left after this`,
    /** An unticked row. */
    rowOff: (price: number, left: number, total: number) => `Paying ${usd(price)} · ${left} of ${total} stay on the card`,
    /** Under the checklist. */
    coverTotal: (punches: number, credit: number) => `${punchWord(punches)} ${punches === 1 ? "covers" : "cover"} ${usd(credit)}`,
    /** Under an activity row when the booking takes more than one punch (Fox's note, Dec 8). */
    roundUp: (minutes: number, lineMinutes: number, punches: number) => `${minutes} min on a ${lineMinutes}-min line rounds up to ${punchWord(punches)}.`,
    /** The saved card, under the punch card. */
    cardPays: (amount: number) => `Card on file pays ${usd(amount)}`,
    nothingToPay: "Nothing to pay. Your punch card covers this order.",
    /** A second card that also covers the line (two-cards): shown on the row, quiet. */
    usedAfter: (card: GolferPunchCard) => `${card.name} is used after this card`,
    /** Activities (Nov 30 strings). */
    held: (punches: number) => `${punchWord(punches)} held for this booking. ${punches === 1 ? "It's" : "They're"} used when you check in.`,
    /** The course's cancellation window (`hours`, a course setting), short: checkout, held notice, wallet. */
    cancelRule: (punches = 1, hours = COURSE_CANCEL_WINDOW_HOURS) => `Cancel at least ${hours} hours ahead and your ${punches === 1 ? "punch comes" : "punches come"} back.`,
    /** The same rule in full, naming the course that sets it: booking and reservation pages. */
    cancelPolicy: (course: string, punches = 1, hours = COURSE_CANCEL_WINDOW_HOURS) =>
        `${course} lets you cancel up to ${hours} hours ahead. Cancel by then and your ${punches === 1 ? "punch comes" : "punches come"} back. Later, or a no-show, uses ${punches === 1 ? "it" : "them"}.`,
    /** No punch: the course's window for a refund. */
    freeCancel: (hours = COURSE_CANCEL_WINDOW_HOURS) => `Free cancellation up to ${hours} hours before`,
    /** History row after a golfer cancel (WEB-1577: back to the same card line). */
    returned: (punches: number, card: GolferPunchCard) => `Cancelled · ${punchWord(punches)} returned to ${card.name}`,
};

const round = (n: number) => Math.round(n * 100) / 100;
