/**
 * The Dec 2 activity flow on the app's router: search results at /activities/simulator, and the
 * booking checkout for a length at /activities/simulator/book/:minutes. Put these ahead of
 * webRoutes() so the rest of Crane Web still clicks through.
 */
import type { GolferPunchCard } from "@/data/punch-card-use";
import { REDEEM_CARDS, type RedeemChoice } from "@/data/punch-redeem";
import type { WebRoute } from "../events/event-routes";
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
