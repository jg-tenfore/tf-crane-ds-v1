import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { TODAY } from "@/data/crane";
import { GOLFER_PUNCH_CARDS, PUNCH_HISTORY, punchesLeft, type GolferPunchCard, type PunchActivity, type PunchActivityKind } from "@/data/punch-card-use";

/** What a change was for: shown as a line in the card's History. */
export interface PunchNoteInput {
    title: string;
    detail: string;
    /** Order number or booking id the history line links to. */
    ref?: string;
}

interface PunchCardsApi {
    cards: GolferPunchCard[];
    /** Every card's history, newest first (seeded from PUNCH_HISTORY). */
    history: PunchActivity[];
    /** A bay reservation holds punches (still on the card, can't be booked again). */
    hold: (itemId: string, n: number, note?: PunchNoteInput) => void;
    /** Cancelled before the cutoff: the held punches come back. */
    release: (itemId: string, n: number, note?: PunchNoteInput) => void;
    /** Cancelled after the cutoff (or a no-show): the held punches are used. */
    spend: (itemId: string, n: number, note?: PunchNoteInput) => void;
    /** Checkout: punches used straight away (range buckets). */
    redeem: (itemId: string, n: number, note?: PunchNoteInput) => void;
}

const PunchCardsContext = createContext<PunchCardsApi | null>(null);

interface State {
    cards: GolferPunchCard[];
    history: PunchActivity[];
}

const KIND_SIGN: Record<"hold" | "release" | "spend" | "redeem", { kind: PunchActivityKind; sign: number }> = {
    hold: { kind: "held", sign: 1 },
    release: { kind: "returned", sign: -1 },
    // The punch already left the count when it was held; spending it changes nothing left.
    spend: { kind: "used", sign: 0 },
    redeem: { kind: "used", sign: 1 },
};

let seq = 0;

const apply = (s: State, op: keyof typeof KIND_SIGN, itemId: string, n: number, note?: PunchNoteInput): State => {
    const fn: Record<typeof op, (u: number, h: number) => [number, number]> = {
        hold: (u, h) => [u, h + n],
        release: (u, h) => [u, h - n],
        spend: (u, h) => [u + n, h - n],
        redeem: (u, h) => [u + n, h],
    };
    let cardId = "";
    let leftAfter: number | undefined;
    const cards = s.cards.map((c) => ({
        ...c,
        items: c.items.map((i) => {
            if (i.id !== itemId) return i;
            const [used, held] = fn[op](i.used, i.held ?? 0);
            const next = { ...i, used: Math.min(i.total, Math.max(0, used)), held: Math.max(0, held) };
            cardId = c.id;
            leftAfter = punchesLeft(next);
            return next;
        }),
    }));
    if (!note || !cardId) return { ...s, cards };
    const { kind, sign } = KIND_SIGN[op];
    const line: PunchActivity = { id: `ph-new-${++seq}`, cardId, itemId, kind, date: TODAY, punches: sign * n, leftAfter, ...note };
    return { cards, history: [line, ...s.history] };
};

/**
 * PunchCardsProvider — the golfer's punch cards in the prototype. Booking a bay holds punches,
 * cancelling returns or spends them, and checkout uses them, so the wallet, "none left" states and
 * each card's History follow along. In memory only: Reset or a jump starts clean. Without a
 * provider, screens read the sample cards and history and every call is a no-op (single-screen stories).
 */
export const PunchCardsProvider = ({ initial = GOLFER_PUNCH_CARDS, initialHistory = PUNCH_HISTORY, children }: { initial?: GolferPunchCard[]; /** History to start from (default: the Nov 30 sample history). */ initialHistory?: PunchActivity[]; children: ReactNode }) => {
    const [state, setState] = useState<State>({ cards: initial, history: initialHistory });
    const api = useMemo<PunchCardsApi>(
        () => ({
            cards: state.cards,
            history: state.history,
            hold: (id, n, note) => setState((s) => apply(s, "hold", id, n, note)),
            release: (id, n, note) => setState((s) => apply(s, "release", id, n, note)),
            spend: (id, n, note) => setState((s) => apply(s, "spend", id, n, note)),
            redeem: (id, n, note) => setState((s) => apply(s, "redeem", id, n, note)),
        }),
        [state],
    );
    return <PunchCardsContext.Provider value={api}>{children}</PunchCardsContext.Provider>;
};

export const useGolferPunchCards = (): PunchCardsApi =>
    useContext(PunchCardsContext) ?? { cards: GOLFER_PUNCH_CARDS, history: PUNCH_HISTORY, hold: () => {}, release: () => {}, spend: () => {}, redeem: () => {} };
