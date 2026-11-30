/**
 * Punch cards at checkout (Reviews › Nov 30 – Checkout punch cards).
 *
 * A shop item on one of the golfer's cards (the Large Range Bucket on the Golf & Range Card) is
 * covered automatically: one punch per unit, up to the punches left, and the line is zeroed out.
 * The golfer can turn the punch off for that item and pay instead. When everything is covered the
 * total is $0 and checkout skips the card ("Complete order").
 *
 * Retail and food lines that no card covers are untouched, and gift card carts never look here.
 */
import { punchesForLine, punchesLeft, punchForProduct, type GolferPunchCard, type PunchItem } from "@/data/punch-card-use";
import { priceOf } from "@/data/shop";
import type { CartLine } from "../cart-store";
import { usePunchCards } from "../punch-cards-store";
import { PICKUP } from "./checkout-data";

export interface LinePunch {
    productId: string;
    variant: string;
    card: GolferPunchCard;
    item: PunchItem;
    /** Punches this line takes when the punch is on. */
    punches: number;
    /** Punches left on the item before this order. */
    left: number;
    /** The punch is on (the default). Off = the golfer pays for the item instead. */
    on: boolean;
    /** Dollars the punches cover (0 when off). */
    credit: number;
}

/** Every cart line a punch card can cover, on or off. */
export const linePunches = (lines: CartLine[], cards: GolferPunchCard[], payInstead: string[] = []): LinePunch[] =>
    lines.flatMap((l) => {
        if (l.product.kind !== "retail") return [];
        const match = punchForProduct(cards, l.product.id);
        if (!match) return [];
        const punches = punchesForLine(match.item, l.qty);
        const on = !payInstead.includes(l.product.id);
        return [{ productId: l.product.id, variant: l.variant, card: match.card, item: match.item, punches, left: punchesLeft(match.item), on, credit: on ? round(priceOf(l.product) * punches) : 0 }];
    });

/** The punch on a given line, if any. */
export const punchFor = (punches: LinePunch[] | undefined, l: CartLine) => punches?.find((p) => p.productId === l.product.id && p.variant === l.variant);

/** Dollars and punches covered by the lines whose punch is on. */
export const punchSum = (punches: LinePunch[]) => {
    const on = punches.filter((p) => p.on);
    return { credit: round(on.reduce((s, p) => s + p.credit, 0)), count: on.reduce((n, p) => n + p.punches, 0) };
};

/** "1 punch" / "2 punches". */
export const punchesLabel = (n: number) => `${n} ${n === 1 ? "punch" : "punches"}`;

/** Range buckets are handed over at the Pro Shop, so an order with one is pickup only. */
export const hasRangeItems = (lines: CartLine[]) => lines.some((l) => l.product.subgroup === "range");

/** Where and when an order is picked up. Range buckets are ready on arrival. */
export const pickupFor = (food: boolean, lines: CartLine[]) => (food ? PICKUP.food : hasRangeItems(lines) ? { ...PICKUP.retail, ready: "Ready when you arrive" } : PICKUP.retail);

/** The cart's punches from the session's cards, with the toggle and a way to spend them on Place order. */
export const useCheckoutPunches = (lines: CartLine[]) => {
    const pc = usePunchCards();
    const list = linePunches(lines, pc.cards, pc.payInstead);
    const sum = punchSum(list);
    return {
        list,
        ...sum,
        setOn: (productId: string, on: boolean) => pc.setPayInstead(productId, !on),
        /** Place order: spend the punches that are on, logged against the order number. */
        spendAll: (ref?: string) => list.filter((p) => p.on).forEach((p) => pc.spend(p.item.id, p.punches, ref)),
    };
};

const round = (n: number) => Math.round(n * 100) / 100;
