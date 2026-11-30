import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { GOLFER_PUNCH_CARDS, type GolferPunchCard } from "@/data/punch-card-use";

interface PunchCardsApi {
    cards: GolferPunchCard[];
    /** A bay reservation holds punches (still on the card, can't be booked again). */
    hold: (itemId: string, n: number) => void;
    /** Cancelled before the cutoff: the held punches come back. */
    release: (itemId: string, n: number) => void;
    /** Cancelled after the cutoff (or a no-show): the held punches are used. */
    spend: (itemId: string, n: number) => void;
    /** Checkout: punches used straight away (range buckets). */
    redeem: (itemId: string, n: number) => void;
}

const PunchCardsContext = createContext<PunchCardsApi | null>(null);

const change = (cards: GolferPunchCard[], itemId: string, fn: (used: number, held: number) => [number, number]) =>
    cards.map((c) => ({
        ...c,
        items: c.items.map((i) => {
            if (i.id !== itemId) return i;
            const [used, held] = fn(i.used, i.held ?? 0);
            return { ...i, used: Math.min(i.total, Math.max(0, used)), held: Math.max(0, held) };
        }),
    }));

/**
 * PunchCardsProvider — the golfer's punch cards in the prototype. Booking a bay holds punches,
 * cancelling returns or spends them, and checkout uses them, so the wallet and "none left" states
 * follow along. In memory only: Reset or a jump starts clean. Without a provider, screens read the
 * sample cards and every call is a no-op (single-screen stories).
 */
export const PunchCardsProvider = ({ initial = GOLFER_PUNCH_CARDS, children }: { initial?: GolferPunchCard[]; children: ReactNode }) => {
    const [cards, setCards] = useState(initial);
    const api = useMemo<PunchCardsApi>(
        () => ({
            cards,
            hold: (id, n) => setCards((c) => change(c, id, (u, h) => [u, h + n])),
            release: (id, n) => setCards((c) => change(c, id, (u, h) => [u, h - n])),
            spend: (id, n) => setCards((c) => change(c, id, (u, h) => [u + n, h - n])),
            redeem: (id, n) => setCards((c) => change(c, id, (u, h) => [u + n, h])),
        }),
        [cards],
    );
    return <PunchCardsContext.Provider value={api}>{children}</PunchCardsContext.Provider>;
};

export const useGolferPunchCards = (): PunchCardsApi =>
    useContext(PunchCardsContext) ?? { cards: GOLFER_PUNCH_CARDS, hold: () => {}, release: () => {}, spend: () => {}, redeem: () => {} };
