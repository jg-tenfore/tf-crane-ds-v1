/**
 * The Dec 2 activity flow on the app's router: search results at /activities/simulator, and the
 * booking checkout for a length at /activities/simulator/book/:minutes. Put these ahead of
 * webRoutes() so the rest of Crane Web still clicks through.
 */
import { useWebFrame } from "@/components/web/web-frame";
import { useWebRouter } from "@/components/web/web-router";
import type { GolferPunchCard } from "@/data/punch-card-use";
import { REDEEM_CARDS, type RedeemChoice, type RedeemLine } from "@/data/punch-redeem";
import { ActivitiesPage } from "../events/activities-page";
import { reservationPath } from "../events/activity-punch-ui";
import type { WebRoute } from "../events/event-routes";
import { fmtDay, fmtMinutes, simHourlyRate } from "../events/events-data";
import { usePunchCards } from "../punch-cards-store";
import { ActivitySearchPage, SIM_SEARCH_PATH } from "./activity-search-page";
import { RedeemCheckoutPage } from "./redeem-checkout-page";
import { bayLineFor } from "./redeem-parts";

export interface RedeemRouteOptions {
    cards?: GolferPunchCard[];
    punchEnabled?: boolean;
    /** Starting checklist for the booking checkout (e.g. a line unticked). */
    initialChoice?: RedeemChoice;
}

export const redeemRoutes = ({ cards = REDEEM_CARDS, punchEnabled = true, initialChoice }: RedeemRouteOptions = {}): WebRoute[] => [
    { pattern: SIM_SEARCH_PATH, label: "Simulator bay results", render: () => <ActivitySearchPage cards={cards} punchEnabled={punchEnabled} /> },
    {
        pattern: `${SIM_SEARCH_PATH}/book/:minutes`,
        label: "Book simulator bay",
        render: ({ minutes }) => {
            const line = bayLineFor(Number(minutes) || 60);
            // Keyed by length so a new pick starts from its own checklist.
            return <RedeemCheckoutPage key={line.id} kind="activity" lines={[line]} cards={cards} punchEnabled={punchEnabled} initialChoice={initialChoice} backHref={SIM_SEARCH_PATH} />;
        },
    },
];

/* ---------- The prototype (:6024/web/) ---------- */

/** The checkout for a bay picked on /activities: length, day, start (minutes after midnight), bay and players. */
export const simCheckoutPath = (p: { minutes: number; date: string; start: number; bay: number; players: number }) =>
    `${SIM_SEARCH_PATH}/book/${p.minutes}/${p.date}/${p.start}/${p.bay}/${p.players}`;

/** The scenario's bay (Sun, Dec 13 at 6:00 PM) when the search results open the checkout without a pick. */
const SCENARIO = { date: "2026-12-13", start: 18 * 60, bay: 0, players: 2 };

const lineFor = (minutes: number, date?: string, start?: number): RedeemLine => {
    if (!date || start == null) return bayLineFor(minutes);
    const price = Array.from({ length: minutes / 30 }, (_, i) => simHourlyRate(date, start + i * 30) / 2).reduce((a, b) => a + b, 0);
    return { ...bayLineFor(minutes), id: `bay-${minutes}-${date}-${start}`, detail: `${fmtDay(date)} · ${fmtMinutes(start)} · ${minutes} min`, price };
};

/** Book a bay from the Dec 2 checkout: holds the punches on the golfer's card (or charges the card), then opens the booking. */
const BookingCheckout = ({ minutes, date, start, bay, players }: { minutes: number; date?: string; start?: number; bay?: number; players?: number }) => {
    const pc = usePunchCards();
    const { navigate } = useWebRouter();
    const { scrollToTop } = useWebFrame();
    const line = lineFor(minutes, date, start);
    return (
        <RedeemCheckoutPage
            key={line.id}
            kind="activity"
            lines={[line]}
            cards={pc.cards}
            backHref={date ? "/activities" : SIM_SEARCH_PATH}
            onConfirm={([row]) => {
                if (!row) return;
                const punched = row.punches > 0 && row.pick;
                const id = pc.book({
                    bayIndex: bay ?? SCENARIO.bay,
                    date: date ?? SCENARIO.date,
                    start: start ?? SCENARIO.start,
                    duration: minutes,
                    players: players ?? SCENARIO.players,
                    punches: punched ? row.punches : 0,
                    ...(punched ? { cardId: row.pick!.card.id, itemId: row.pick!.item.id } : { paid: row.charged }),
                });
                navigate(reservationPath(id));
                scrollToTop();
            }}
        />
    );
};

const SearchFromStore = () => <ActivitySearchPage cards={usePunchCards().cards} />;

const num = (v?: string) => (v == null || v === "" ? undefined : Number(v));

/**
 * The Dec 2 flow in the prototype, ahead of webRoutes(): /activities hands the picked bay to the
 * checkout (no Nov 30 switch), and the search results and checkout use the golfer's own cards, so
 * booking holds the punches and the wallet and booking page show them.
 */
export const appRedeemRoutes = (): WebRoute[] => [
    { pattern: "/activities", label: "Activities", render: () => <ActivitiesPage checkoutPath={simCheckoutPath} /> },
    { pattern: SIM_SEARCH_PATH, label: "Simulator bay results", render: () => <SearchFromStore /> },
    {
        pattern: `${SIM_SEARCH_PATH}/book/:minutes/:date?/:start?/:bay?/:players?`,
        label: "Book simulator bay",
        render: ({ minutes, date, start, bay, players }) => (
            <BookingCheckout minutes={num(minutes) ?? 60} date={date || undefined} start={num(start)} bay={num(bay)} players={num(players)} />
        ),
    },
];
