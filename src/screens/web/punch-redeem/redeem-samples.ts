/**
 * Story state for Dec 2 after a golfer cancels: the 90-minute bay booked with 2 punches from the
 * Simulator Membership, then cancelled in time, so both punches went back to the same card line
 * (WEB-1577). The card is back to 3 of 5 left.
 */
import { CARD_B, REDEEM_COPY } from "@/data/punch-redeem";
import { COURSE_CANCEL_WINDOW_HOURS, PUNCH_HISTORY, type PunchActivity } from "@/data/punch-card-use";
import type { ActivityReservation } from "../punch-cards-store";

const BAY_ITEM = CARD_B.items[0];
const day = (m: number, d: number) => new Date(2026, m - 1, d);

/** The cancelled booking (Bay 1, Sun Dec 13, 6:00–7:30 PM, 2 punches returned). */
export const CANCELLED_BAY: ActivityReservation = {
    id: "SIM-40231",
    bayIndex: 0,
    date: "2026-12-13",
    start: 18 * 60,
    duration: 90,
    players: 2,
    punches: 2,
    cardId: CARD_B.id,
    itemId: BAY_ITEM.id,
    status: "cancelled",
    outcome: "returned",
};

/** Simulator Membership's history, newest first: returned (+2), held (−2), two used, bought. */
export const SIM_MEMBERSHIP_HISTORY: PunchActivity[] = [
    { id: "rd-05", cardId: CARD_B.id, itemId: BAY_ITEM.id, kind: "returned", title: "Simulator bay cancelled", detail: REDEEM_COPY.returned(2, CARD_B), date: day(12, 9), punches: -2, leftAfter: 3, ref: CANCELLED_BAY.id },
    { id: "rd-04", cardId: CARD_B.id, itemId: BAY_ITEM.id, kind: "held", title: "Simulator bay", detail: `Held for Sun, Dec 13 · Bay 1 · 90 min · returned if cancelled ${COURSE_CANCEL_WINDOW_HOURS} hours ahead`, date: day(12, 8), punches: 2, leftAfter: 1, ref: CANCELLED_BAY.id },
    { id: "rd-03", cardId: CARD_B.id, itemId: BAY_ITEM.id, kind: "used", title: "Simulator bay", detail: "Bay 2 · 1 hr", date: day(11, 21), punches: 1, leftAfter: 3, ref: "SIM-40214" },
    { id: "rd-02", cardId: CARD_B.id, itemId: BAY_ITEM.id, kind: "used", title: "Simulator bay", detail: "Bay 1 · 1 hr", date: day(11, 6), punches: 1, leftAfter: 4, ref: "SIM-40203" },
    { id: "rd-01", cardId: CARD_B.id, kind: "bought", title: "Simulator Membership", detail: "5 punches · Simulator Bay · 60 min each", date: day(11, 1), punches: 0, ref: "SG-100488" },
];

/** The prototype's starting history: the Simulator Membership before the Dec 13 booking, plus card A's rounds. */
export const PROTOTYPE_PUNCH_HISTORY: PunchActivity[] = [...SIM_MEMBERSHIP_HISTORY.slice(2), ...PUNCH_HISTORY.filter((h) => h.itemId === "pi-rounds")].sort(
    (a, b) => b.date.getTime() - a.date.getTime(),
);
