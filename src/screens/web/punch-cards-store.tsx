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
import { GOLFER_PUNCH_CARDS, punchReturnedOnCancel, type GolferPunchCard } from "@/data/punch-card-use";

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

/** The latest time to cancel and get the punch (or payment) back. */
export const reservationCutoff = (r: Pick<ActivityReservation, "date" | "start">, hours = 24) => new Date(reservationStart(r).getTime() - hours * 3_600_000);

/** Can it still be cancelled with the punch returned? */
export const beforeCutoff = (r: Pick<ActivityReservation, "date" | "start">) => punchReturnedOnCancel(reservationStart(r));

/**
 * The booking holding the simulator card's one held punch: Bay 3, three days out, so cancelling
 * now is before the 24-hour cutoff (the punch comes back).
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
    /** Checkout: spend punches on a card item. */
    spend: (itemId: string, n: number) => void;
    /** Book an activity. Holds its punches on the card item when it uses any. Returns the confirmation number. */
    book: (r: Omit<ActivityReservation, "id" | "status">) => string;
    /** Cancel an activity reservation. Before the cutoff the punch comes back; after, it's spent. */
    cancel: (id: string) => ActivityReservation["outcome"];
    reservationById: (id: string) => ActivityReservation | undefined;
}

const mapItem = (cards: GolferPunchCard[], itemId: string, fn: (i: GolferPunchCard["items"][number]) => GolferPunchCard["items"][number]) =>
    cards.map((c) => (c.items.some((i) => i.id === itemId) ? { ...c, items: c.items.map((i) => (i.id === itemId ? fn(i) : i)) } : c));

/** Deep links to a fixture reservation still render when the session doesn't hold it. */
const FIXTURES = [SIM_RESERVATION, SIM_RESERVATION_TODAY];

const PunchCardsContext = createContext<PunchCardsApi | null>(null);
let seq = 40230;

export const PunchCardsProvider = ({
    cards: initialCards = GOLFER_PUNCH_CARDS,
    reservations: initialReservations = [SIM_RESERVATION],
    children,
}: {
    cards?: GolferPunchCard[];
    reservations?: ActivityReservation[];
    children: ReactNode;
}) => {
    const [cards, setCards] = useState(initialCards);
    const [reservations, setReservations] = useState(initialReservations);
    const [payInstead, setPayInsteadIds] = useState<string[]>([]);

    const setPayInstead = useCallback((id: string, pay: boolean) => setPayInsteadIds((ids) => (pay ? [...new Set([...ids, id])] : ids.filter((x) => x !== id))), []);
    const spend = useCallback((itemId: string, n: number) => setCards((cs) => mapItem(cs, itemId, (i) => ({ ...i, used: Math.min(i.total, i.used + n) }))), []);

    const book = useCallback((r: Omit<ActivityReservation, "id" | "status">) => {
        const id = `SIM-${++seq}`;
        if (r.punches > 0 && r.itemId) setCards((cs) => mapItem(cs, r.itemId!, (i) => ({ ...i, held: (i.held ?? 0) + r.punches })));
        setReservations((rs) => [{ ...r, id, status: "upcoming" }, ...rs]);
        return id;
    }, []);

    const cancel = useCallback(
        (id: string) => {
            const r = reservations.find((x) => x.id === id);
            if (!r || r.status === "cancelled") return r?.outcome;
            const early = beforeCutoff(r);
            const outcome: ActivityReservation["outcome"] = r.punches > 0 ? (early ? "returned" : "spent") : early ? "refunded" : "charged";
            if (r.punches > 0 && r.itemId) {
                setCards((cs) => mapItem(cs, r.itemId!, (i) => ({ ...i, held: Math.max(0, (i.held ?? 0) - r.punches), used: early ? i.used : i.used + r.punches })));
            }
            setReservations((rs) => rs.map((x) => (x.id === id ? { ...x, status: "cancelled", outcome } : x)));
            return outcome;
        },
        [reservations],
    );

    const api = useMemo<PunchCardsApi>(
        () => ({ cards, reservations, payInstead, setPayInstead, spend, book, cancel, reservationById: (id) => reservations.find((r) => r.id === id) ?? FIXTURES.find((r) => r.id === id) }),
        [cards, reservations, payInstead, setPayInstead, spend, book, cancel],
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
};

/** The golfer's punch cards and activity reservations. Outside a provider: the sample cards, read-only. */
export const usePunchCards = () => useContext(PunchCardsContext) ?? fallback;
