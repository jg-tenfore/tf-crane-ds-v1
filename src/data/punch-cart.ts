/**
 * One punch card, several items in the cart (Reviews › Dec 1 – Punch cards on several items).
 *
 * Justin, Dec 1: "What if I have a punch card that covers multiple items in the cart? I want to use it
 * for the range bucket but I don't want to use it on a lesson. The toggle of use punch card as a whole
 * will not work." The iPhone cart (and Fox's checkout) had one switch for the whole order.
 *
 * This file is the shared model behind the three options, so Crane Web and the iPhone app agree:
 * - The scenario: the Golf & Range Card gains a third item, Any lesson (3 of 4 left), and the cart
 *   has 2 range buckets, a 45-minute private lesson, and a glove no card covers.
 * - The math: how many punches each line can take (lines on the same card item share its punches),
 *   what the golfer chose, and the totals.
 * - The defaults per option: everything on (options 1 and 2), or by item type (option 3: buckets
 *   apply automatically, lessons ask first).
 */
import { GOLFER_PUNCH_CARDS, punchesLeft, type GolferPunchCard, type PunchItem, type PunchKind } from "./punch-card-use";

/* ------------------------------------------------------------------ */
/* The scenario                                                         */
/* ------------------------------------------------------------------ */

/**
 * The lesson item added to the Golf & Range Card for this case, as Buck's 3A builder defines a lesson
 * item: an instructor ("Any pro" or one pro) and a length, where 1 punch = 1 lesson up to that length
 * (punch-cards-v2/data.ts in tf-buck-ds-v1). So a 45-minute punch covers a 30 or 45-minute private,
 * not a 60.
 */
export const LESSON_PUNCH_ITEM: PunchItem = { id: "pi-lessons", kind: "lesson", label: "Any pro · 45 min lesson", minutes: 45, productIds: ["private-30", "private-45"], total: 4, used: 1 };

/** The Golf & Range Card with three items: rounds (17 of 20), Large Range Bucket (8 of 10), lessons (3 of 4). */
export const MULTI_ITEM_CARD: GolferPunchCard = { ...GOLFER_PUNCH_CARDS[0], items: [...GOLFER_PUNCH_CARDS[0].items, LESSON_PUNCH_ITEM] };

/** The golfer's cards for this case: the three-item Golf & Range Card and the Simulator Membership. */
export const MULTI_ITEM_CARDS: GolferPunchCard[] = [MULTI_ITEM_CARD, GOLFER_PUNCH_CARDS[1]];

export type PunchCartLineKind = "range" | "lesson" | "retail";

export interface PunchCartLine {
    id: string;
    /** Matched against a card item's productIds. */
    productId: string;
    kind: PunchCartLineKind;
    title: string;
    detail: string;
    price: number;
    qty: number;
    /** Product photo under /shop-images (lessons show an icon instead). */
    src?: string;
}

/** The cart from Justin's example: buckets to punch, a lesson he'd rather pay for, and a glove. */
export const MULTI_ITEM_CART: PunchCartLine[] = [
    { id: "l-bucket", productId: "ball-range-bucket-large", kind: "range", title: "Large Range Bucket", detail: "100–110 balls · Pick up at the Pro Shop", price: 14, qty: 2, src: "shop-images/balls/range-bucket-large.jpg" },
    { id: "l-lesson", productId: "private-45", kind: "lesson", title: "45-Minute Private", detail: "Sam Rivera · Sat, Oct 10 · 9:00 AM", price: 90, qty: 1 },
    { id: "l-sleeve", productId: "ball-titleist-pro-v1-sleeve", kind: "retail", title: "Titleist Pro V1 Sleeve", detail: "3 balls", price: 17.99, qty: 1, src: "shop-images/balls/titleist-pro-v1-sleeve.jpg" },
];

/** Sales tax on what's charged on goods (punched lines and lessons aren't taxed). */
export const PUNCH_CART_TAX_RATE = 0.0625;

/* ------------------------------------------------------------------ */
/* Option 3: which items apply on their own                             */
/* ------------------------------------------------------------------ */

/**
 * Per card item: apply automatically, ask each time, or never apply online (use it at the counter).
 * Buck would store the course's default on each card item in the 3A builder ("When it's used":
 * Automatically / Ask the golfer / Only at the counter; TF Buck DS, Dec 1).
 */
export type PunchAutoRule = "always" | "ask" | "never";

export const PUNCH_AUTO_RULES: { id: PunchAutoRule; label: string; blurb: string }[] = [
    { id: "always", label: "Automatically", blurb: "Applied at checkout. You can still turn it off." },
    { id: "ask", label: "Ask me", blurb: "Checkout asks before using a punch." },
    { id: "never", label: "Pro Shop only", blurb: "Not used online. Show your card at the counter." },
];

/**
 * The starting rule by kind of item: everyday items apply on their own; lessons and clinics, which cost
 * more and are worth deciding on, ask first. The golfer can change any item on the card's page.
 */
export const DEFAULT_AUTO_RULES: Record<PunchKind, PunchAutoRule> = { product: "always", round: "always", transport: "always", activity: "always", lesson: "ask", clinic: "ask" };

/** A golfer's rules, by card item id (missing = the default for the item's kind). */
export type PunchRules = Record<string, PunchAutoRule>;

export const ruleFor = (item: PunchItem, rules: PunchRules = {}): PunchAutoRule => rules[item.id] ?? DEFAULT_AUTO_RULES[item.kind];

/* ------------------------------------------------------------------ */
/* The math                                                             */
/* ------------------------------------------------------------------ */

/** The card item (with punches or not) that covers a cart line. */
export const matchLine = (cards: GolferPunchCard[], line: PunchCartLine) => {
    for (const card of cards) {
        const item = card.items.find((i) => i.productIds?.includes(line.productId));
        if (item) return { card, item };
    }
    return undefined;
};

/** Punches the golfer wants on each line, by line id (0 = pay for it). */
export type PunchChoice = Record<string, number>;

export interface PunchedLine {
    line: PunchCartLine;
    match?: { card: GolferPunchCard; item: PunchItem };
    /** Most punches this line can take: its quantity, capped by what's left on the item after earlier lines. */
    max: number;
    /** Punches applied (the choice, capped at max). */
    applied: number;
    /** Dollars the punches cover. */
    credit: number;
    /** What's left to pay on the line. */
    charged: number;
    /** Punches left on the item after this order (all lines on it). */
    leftAfter: number;
}

/**
 * Applies a choice to the cart. Lines on the same card item share its punches, in cart order, so two
 * bucket lines can't both claim the last punch.
 */
export const applyPunches = (lines: PunchCartLine[], cards: GolferPunchCard[], choice: PunchChoice): PunchedLine[] => {
    const remaining = new Map<string, number>();
    const rows = lines.map((line) => {
        const match = matchLine(cards, line);
        if (!match) return { line, max: 0, applied: 0, credit: 0, charged: round(line.price * line.qty), leftAfter: 0 };
        const left = remaining.get(match.item.id) ?? punchesLeft(match.item);
        const max = Math.min(line.qty, left);
        const applied = Math.max(0, Math.min(choice[line.id] ?? 0, max));
        remaining.set(match.item.id, left - applied);
        const credit = round(line.price * applied);
        return { line, match, max, applied, credit, charged: round(line.price * line.qty - credit), leftAfter: 0 };
    });
    return rows.map((r) => (r.match ? { ...r, leftAfter: remaining.get(r.match.item.id) ?? 0 } : r));
};

/** Every coverable line at its most: options 1 and 2 start here. */
export const allOn = (lines: PunchCartLine[], cards: GolferPunchCard[]): PunchChoice =>
    Object.fromEntries(applyPunches(lines, cards, Object.fromEntries(lines.map((l) => [l.id, l.qty]))).map((r) => [r.line.id, r.max]));

/** Option 3's starting choice: lines whose item is "always" are on, "ask" and "never" start off. */
export const byRules = (lines: PunchCartLine[], cards: GolferPunchCard[], rules: PunchRules = {}): PunchChoice => {
    const on = allOn(lines, cards);
    return Object.fromEntries(
        lines.map((l) => {
            const m = matchLine(cards, l);
            return [l.id, m && ruleFor(m.item, rules) === "always" ? (on[l.id] ?? 0) : 0];
        }),
    );
};

/** Lines option 3 should ask about: covered, rule "ask", punches available, not yet answered. */
export const linesToAsk = (rows: PunchedLine[], rules: PunchRules = {}, answered: string[] = []) =>
    rows.filter((r) => r.match && r.max > 0 && ruleFor(r.match.item, rules) === "ask" && !answered.includes(r.line.id));

export interface PunchCartTotals {
    subtotal: number;
    credit: number;
    punches: number;
    tax: number;
    total: number;
}

export const punchCartTotals = (rows: PunchedLine[]): PunchCartTotals => {
    const subtotal = round(rows.reduce((s, r) => s + r.line.price * r.line.qty, 0));
    const credit = round(rows.reduce((s, r) => s + r.credit, 0));
    const punches = rows.reduce((n, r) => n + r.applied, 0);
    const taxable = rows.filter((r) => r.line.kind !== "lesson").reduce((s, r) => s + r.charged, 0);
    const tax = round(taxable * PUNCH_CART_TAX_RATE);
    return { subtotal, credit, punches, tax, total: round(subtotal - credit + tax) };
};

/** "1 punch" / "2 punches". */
export const punchCount = (n: number) => `${n} ${n === 1 ? "punch" : "punches"}`;

const round = (n: number) => Math.round(n * 100) / 100;
