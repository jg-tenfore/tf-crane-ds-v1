import { createElement } from "react";
import type { ScreenRegistry } from "@/components/prototype/stack-navigator";
import { bayLine } from "@/data/punch-redeem";
import { ActivitySearchScreen, type ActivitySearchScreenProps, type SearchLength } from "./activity-search-screen";
import { RedeemCheckoutScreen, type RedeemCheckoutScreenProps } from "./redeem-checkout-screen";

export { ActivitySearchScreen, SEARCH_LENGTHS, type ActivitySearchScreenProps, type SearchLength } from "./activity-search-screen";
export { RedeemCheckoutScreen, type RedeemCheckoutScreenProps } from "./redeem-checkout-screen";
export { RedeemPunchCards, type RedeemPunchCardsProps } from "./redeem-history";
export { UsePunchesSheet } from "./use-punches-sheet";

export interface RedeemScreensOptions {
    search?: ActivitySearchScreenProps;
    /** The checkout; `lines` default to the bay at the length Review passes (`minutes`). */
    checkout?: Partial<RedeemCheckoutScreenProps>;
}

/**
 * Dec 2 routes for the Home stack: `redeem-search` (Book a Bay with search prices) and
 * `redeem-checkout` (Pay with + "Use punches on"). The search pushes the checkout with `minutes`.
 */
export const redeemScreens = ({ search = {}, checkout = {} }: RedeemScreensOptions = {}): ScreenRegistry => ({
    "redeem-search": () => createElement(ActivitySearchScreen, search),
    "redeem-checkout": (p) => {
        const minutes = p.minutes as SearchLength | undefined;
        const lines = minutes ? [bayLine(minutes)] : (checkout.lines ?? [bayLine(90)]);
        const isBay = lines.some((l) => l.kind === "activity");
        return createElement(RedeemCheckoutScreen, {
            cards: search.cards,
            punchEnabled: search.punchEnabled,
            title: isBay ? "Review booking" : "Cart",
            ...checkout,
            lines,
        });
    },
});
