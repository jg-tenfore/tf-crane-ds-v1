import { useEffect, useRef, type ReactNode } from "react";
import type { GolferPunchCard } from "@/data/punch-card-use";
import { CARD_B, REDEEM_CARDS, REDEEM_COPY } from "@/data/punch-redeem";
import { PunchCardsProvider, useGolferPunchCards } from "@/screens/profile/punch-cards-store";

/**
 * Replays a 90-minute bay booked and cancelled in time through the existing punch card store: 2 punches
 * held from Simulator Membership, then returned to the same card line (WEB-1577). The card's History
 * then shows the held row (−2) and the returned row (+2): "Cancelled · 2 punches returned to
 * Simulator Membership".
 */
const CancelledBay = () => {
    const store = useGolferPunchCards();
    const done = useRef(false);
    useEffect(() => {
        if (done.current) return;
        done.current = true;
        const item = CARD_B.items[0];
        store.hold(item.id, 2, { title: "Simulator bay", detail: "Held for Sun, Dec 13 · 6:00 PM · 90 min" });
        store.release(item.id, 2, { title: "Simulator bay cancelled", detail: REDEEM_COPY.returned(2, CARD_B) });
    }, [store]);
    return null;
};

export interface RedeemPunchCardsProps {
    /** The golfer's cards for the stack (default: REDEEM_CARDS). */
    cards?: GolferPunchCard[];
    /** Replay the cancelled 90-minute bay (cancel-returns-punch). */
    cancelledBay?: boolean;
    children: ReactNode;
}

/**
 * The Dec 2 cards in the existing punch card store, so Punch Cards and each card's detail read them.
 * History starts empty: the Nov 30 sample history belongs to the older cards.
 */
export const RedeemPunchCards = ({ cards = REDEEM_CARDS, cancelledBay, children }: RedeemPunchCardsProps) => (
    <PunchCardsProvider initial={cards} initialHistory={[]}>
        {cancelledBay && <CancelledBay />}
        {children}
    </PunchCardsProvider>
);
