/**
 * The signed-in golfer's punch cards on Crane Web (Reviews › Nov 30 – Checkout punch cards).
 *
 * `WebSessionProvider` wraps every page in a `PunchCardsProvider`, so the cart, checkout, tee times,
 * activities and the wallet all read the same cards. Stories pick the state with
 * `<WebScreen punchCards={…} activityReservations={…}>`.
 *
 * What changes the cards in the prototype:
 * - Checkout spends punches on covered shop items (`spend`), unless the golfer turned the punch off
 *   for that item (`payInstead`).
 * - Booking a simulator bay with punches left holds one punch (`book`). Cancelling before the cutoff
 *   gives it back; later, it's spent (`cancel`). One punch covers one reservation of any length.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { TODAY } from "@/data/crane";
import { COURSE_CANCEL_WINDOW_HOURS, GOLFER_PUNCH_CARDS, PUNCH_HISTORY, punchesLeft, punchReturnedOnCancel, type GolferPunchCard, type PunchActivity } from "@/data/punch-card-use";
import { fmtDay, SIM_BAYS } from "./events/events-data";

export interface ActivityReservation {
    /** Confirmation number, e.g. "SIM-40211". */
    id: string;
    /** Index into SIM_BAYS. */
    bayIndex: number;
    /** ISO date "2026-10-12". */
    date: string;
    /** Start, minutes after midnight. */
    start: number;
    /** Minutes. */
    duration: number;
    players: number;
    /** Punches held (0 = paid by card). */
    punches: number;
    /** The card item holding the punch. */
    cardId?: string;
    itemId?: string;
    /** What was paid by card when no punch was used. */
    paid?: number;
    status: "upcoming" | "cancelled";
    /** After cancelling: the punch came back, was spent, or the card payment was refunded / kept. */
    outcome?: "returned" | "spent" | "refunded" | "charged";
}

const pad = (n: number) => String(n).padStart(2, "0");
const isoOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayFromToday = (n: number) => isoOf(new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + n));

/** When an activity reservation starts. */
export const reservationStart = (r: Pick<ActivityReservation, "date" | "start">) => {
    const [y, m, d] = r.date.split("-").map(Number);
    return new Date(y, m - 1, d, Math.floor(r.start / 60), r.start % 60);
};

/** The latest time to cancel and get the punch (or payment) back: the start minus the course's cancellation window. */
export const reservationCutoff = (r: Pick<ActivityReservation, "date" | "start">, hours = COURSE_CANCEL_WINDOW_HOURS) => new Date(reservationStart(r).getTime() - hours * 3_600_000);

/** Can it still be cancelled with the punch returned? (Before the course's cancellation window.) */
export const beforeCutoff = (r: Pick<ActivityReservation, "date" | "start">, hours = COURSE_CANCEL_WINDOW_HOURS) => punchReturnedOnCancel(reservationStart(r), undefined, hours);

/**
 * The booking holding the simulator card's one held punch: Bay 3, three days out, so cancelling
 * now is before the course's cancellation window (the punch comes back).
 */
export const SIM_RESERVATION: ActivityReservation = {
    id: "SIM-40211",
    bayIndex: 2,
    date: dayFromToday(3),
    start: 19 * 60,
    duration: 60,
    players: 4,
    punches: 1,
    cardId: "pc-sim",
    itemId: "pi-sim",
    status: "upcoming",
};

/** The same held punch on a booking later today: inside the cutoff, so cancelling spends it. */
export const SIM_RESERVATION_TODAY: ActivityReservation = {
    id: "SIM-40198",
    bayIndex: 0,
    date: dayFromToday(0),
    start: 18 * 60,
    duration: 90,
    players: 2,
    punches: 1,
    cardId: "pc-sim",
    itemId: "pi-sim",
    status: "upcoming",
};

interface PunchCardsApi {
    cards: GolferPunchCard[];
    reservations: ActivityReservation[];
    /** Shop product ids the golfer chose to pay for instead of using a punch. */
    payInstead: string[];
    setPayInstead: (productId: string, pay: boolean) => void;
    /** Checkout: spend punches on a card item (`ref` = the order number, for the history). */
    spend: (itemId: string, n: number, ref?: string) => void;
    /** Book an activity. Holds its punches on the card item when it uses any. Returns the confirmation number. */
    book: (r: Omit<ActivityReservation, "id" | "status">) => string;
    /** Cancel an activity reservation. Before the cutoff the punch comes back; after, it's spent. */
    cancel: (id: string) => ActivityReservation["outcome"];
    reservationById: (id: string) => ActivityReservation | undefined;
    /** Every card's history, newest first: PUNCH_HISTORY plus what happened this session. */
    history: PunchActivity[];
}

const mapItem = (cards: GolferPunchCard[], itemId: string, fn: (i: GolferPunchCard["items"][number]) => GolferPunchCard["items"][number]) =>
    cards.map((c) => (c.items.some((i) => i.id === itemId) ? { ...c, items: c.items.map((i) => (i.id === itemId ? fn(i) : i)) } : c));

/** Deep links to a fixture reservation still render when the session doesn't hold it. */
const FIXTURES = [SIM_RESERVATION, SIM_RESERVATION_TODAY];

/** The held punch in PUNCH_HISTORY (ph-12, Mon Oct 12) is SIM_RESERVATION's, so its line links there. */
export const SEED_HISTORY: PunchActivity[] = PUNCH_HISTORY.map((h) => (h.id === "ph-12" ? { ...h, ref: SIM_RESERVATION.id } : h));

const findItem = (cards: GolferPunchCard[], itemId: string) => {
    for (const card of cards) {
        const item = card.items.find((i) => i.id === itemId);
        if (item) return { card, item };
    }
    return undefined;
};

let historySeq = 0;
const entry = (e: Omit<PunchActivity, "id" | "date">): PunchActivity => ({ ...e, id: `ph-session-${++historySeq}`, date: TODAY });

const PunchCardsContext = createContext<PunchCardsApi | null>(null);
let seq = 40230;

export const PunchCardsProvider = ({
    cards: initialCards = GOLFER_PUNCH_CARDS,
    reservations: initialReservations = [SIM_RESERVATION],
    history: initialHistory = SEED_HISTORY,
    children,
}: {
    cards?: GolferPunchCard[];
    reservations?: ActivityReservation[];
    /** The cards' history, newest first (default: PUNCH_HISTORY). */
    history?: PunchActivity[];
    children: ReactNode;
}) => {
    const [cards, setCards] = useState(initialCards);
    const [reservations, setReservations] = useState(initialReservations);
    const [payInstead, setPayInsteadIds] = useState<string[]>([]);
    const [history, setHistory] = useState(initialHistory);
    const log = useCallback((e: PunchActivity) => setHistory((h) => [e, ...h]), []);

    const setPayInstead = useCallback((id: string, pay: boolean) => setPayInsteadIds((ids) => (pay ? [...new Set([...ids, id])] : ids.filter((x) => x !== id))), []);
    const spend = useCallback(
        (itemId: string, n: number, ref?: string) => {
            const found = findItem(cards, itemId);
            setCards((cs) => mapItem(cs, itemId, (i) => ({ ...i, used: Math.min(i.total, i.used + n) })));
            if (found)
                log(entry({ cardId: found.card.id, itemId, kind: "used", title: found.item.label, detail: ref ? `Pro Shop · Order ${ref}` : "Pro Shop", punches: n, leftAfter: Math.max(0, punchesLeft(found.item) - n), ref }));
        },
        [cards, log],
    );

    const book = useCallback(
        (r: Omit<ActivityReservation, "id" | "status">) => {
            const id = `SIM-${++seq}`;
            if (r.punches > 0 && r.itemId) {
                const found = findItem(cards, r.itemId);
                setCards((cs) => mapItem(cs, r.itemId!, (i) => ({ ...i, held: (i.held ?? 0) + r.punches })));
                if (found)
                    log(
                        entry({
                            cardId: found.card.id,
                            itemId: r.itemId,
                            kind: "held",
                            title: "Simulator bay",
                            detail: `Held for ${fmtDay(r.date)} · ${SIM_BAYS[r.bayIndex].name} · returned if cancelled ${COURSE_CANCEL_WINDOW_HOURS} hours ahead`,
                            punches: r.punches,
                            leftAfter: Math.max(0, punchesLeft(found.item) - r.punches),
                            ref: id,
                        }),
                    );
            }
            setReservations((rs) => [{ ...r, id, status: "upcoming" }, ...rs]);
            return id;
        },
        [cards, log],
    );

    const cancel = useCallback(
        (id: string) => {
            const r = reservations.find((x) => x.id === id);
            if (!r || r.status === "cancelled") return r?.outcome;
            const early = beforeCutoff(r);
            const outcome: ActivityReservation["outcome"] = r.punches > 0 ? (early ? "returned" : "spent") : early ? "refunded" : "charged";
            if (r.punches > 0 && r.itemId) {
                const found = findItem(cards, r.itemId);
                setCards((cs) => mapItem(cs, r.itemId!, (i) => ({ ...i, held: Math.max(0, (i.held ?? 0) - r.punches), used: early ? i.used : i.used + r.punches })));
                if (found) {
                    const left = punchesLeft(found.item);
                    log(
                        entry({
                            cardId: found.card.id,
                            itemId: r.itemId,
                            // Before the cutoff the punch comes back; after, the held punch is used (left doesn't change).
                            kind: early ? "returned" : "used",
                            title: "Simulator bay cancelled",
                            detail: `${SIM_BAYS[r.bayIndex].name} · ${fmtDay(r.date)} · ${early ? "cancelled in time, punch returned" : `cancelled inside the ${COURSE_CANCEL_WINDOW_HOURS}-hour window, punch used`}`,
                            punches: early ? -r.punches : 0,
                            leftAfter: early ? left + r.punches : left,
                            ref: id,
                        }),
                    );
                }
            }
            setReservations((rs) => rs.map((x) => (x.id === id ? { ...x, status: "cancelled", outcome } : x)));
            return outcome;
        },
        [reservations, cards, log],
    );

    const api = useMemo<PunchCardsApi>(
        () => ({ cards, reservations, payInstead, setPayInstead, spend, book, cancel, history, reservationById: (id) => reservations.find((r) => r.id === id) ?? FIXTURES.find((r) => r.id === id) }),
        [cards, reservations, payInstead, setPayInstead, spend, book, cancel, history],
    );
    return <PunchCardsContext.Provider value={api}>{children}</PunchCardsContext.Provider>;
};

const fallback: PunchCardsApi = {
    cards: GOLFER_PUNCH_CARDS,
    reservations: [SIM_RESERVATION],
    payInstead: [],
    setPayInstead: () => {},
    spend: () => {},
    book: () => SIM_RESERVATION.id,
    cancel: () => undefined,
    reservationById: (id) => FIXTURES.find((r) => r.id === id),
    history: SEED_HISTORY,
};

/** The golfer's punch cards and activity reservations. Outside a provider: the sample cards, read-only. */
export const usePunchCards = () => useContext(PunchCardsContext) ?? fallback;
