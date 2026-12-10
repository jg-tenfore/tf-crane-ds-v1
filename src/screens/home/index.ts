import { createElement } from "react";
import type { ScreenRegistry } from "@/components/prototype/stack-navigator";
import type { Booking } from "@/data/crane";
import { GOLFER_PUNCH_CARDS_SIM_EMPTY } from "@/data/punch-card-use";
import { BayBookedScreen, BayDetailsScreen } from "@/screens/bookings/bay-reservation-screens";
import { bayDetailsProps } from "@/screens/bookings/bay-details-route";
import { BookBayScreen } from "./book-bay-screen";
import { CartScreen, type CartVariant, type OrderResult } from "./cart-screen";
import { OrderCompleteScreen, SAMPLE_MIXED_ORDER } from "./order-complete-screen";
import { TeeSheetScreen } from "./tee-sheet-screen";
import { WaitlistBanner } from "./waitlist-banner";
import { SAMPLE_WAITLIST } from "@/data/waitlist";
import { WaitlistScreen } from "@/screens/profile/waitlist-screen";

export { TeeSheetScreen } from "./tee-sheet-screen";
export { ConfigureBookingSheet } from "./configure-booking-sheet";
export { AppCartProvider, useAppCart } from "./app-cart-store";
export { BookBayScreen } from "./book-bay-screen";
export { CartScreen } from "./cart-screen";
export { OrderCompleteScreen, SAMPLE_MIXED_ORDER, SAMPLE_ZERO_ORDER } from "./order-complete-screen";
export { ActivitiesSection, StoreSection } from "./course-sections";
export { WaitlistBanner } from "./waitlist-banner";

/** Root deep links: `#/home/home:store`, `home:activities`, `home:book` (Configure Booking), `home:book-summary`, `home:waitlist` (waitlist banner). */
const homeRoot = (id?: string) => {
    if (id === "waitlist") return createElement(TeeSheetScreen, { banner: createElement(WaitlistBanner) });
    if (id === "book") return createElement(TeeSheetScreen, { openTeeTimeIndex: 1 });
    if (id === "book-summary") return createElement(TeeSheetScreen, { openTeeTimeIndex: 1, bookingStep: "summary" });
    return createElement(TeeSheetScreen, { initialSection: id ?? "tee" });
};

/**
 * `book-bay`, `book-bay:90`, `book-bay:review`, `book-bay:90-review`, `book-bay:none` (no punches left),
 * `book-bay:none-review`, `book-bay:pay` / `book-bay:pay-review` ("Use a punch" off).
 */
const bookBay = (id?: string) =>
    createElement(BookBayScreen, {
        cards: id?.startsWith("none") ? GOLFER_PUNCH_CARDS_SIM_EMPTY : undefined,
        initialUsePunch: !id?.startsWith("pay"),
        initialDuration: id?.startsWith("90") ? 90 : 60,
        initialReview: !!id?.endsWith("review"),
    });

/** Home tab stack. Root: "home" (the tee sheet, with Store and Activities sections). */
export const homeScreens: ScreenRegistry = {
    home: (p) => homeRoot(p.id as string | undefined),
    /* Store checkout: `cart` is the live cart; `cart:applied|partial|zero|off` are fixed carts. */
    cart: (p) => createElement(CartScreen, { variant: p.id as CartVariant | undefined }),
    /* `order-complete` ($0 sample), `order-complete:mixed` (paid + 1 punch), `order-complete:mixed-code` (code sheet open). */
    "order-complete": (p) =>
        createElement(OrderCompleteScreen, {
            result: (p.result as OrderResult | undefined) ?? (String(p.id ?? "").startsWith("mixed") ? SAMPLE_MIXED_ORDER : undefined),
            initialShowCode: p.id === "mixed-code",
        }),
    "book-bay": (p) => bookBay(p.id as string | undefined),
    "bay-booked": (p) => createElement(BayBookedScreen, { id: p.id as string | undefined, booking: p.booking as Booking | undefined }),
    "bay-details": (p) => createElement(BayDetailsScreen, bayDetailsProps(p.id as string | undefined)),
    /* From the Home waitlist banner: `waitlist:joined` is the golfer's place in line, back to Home. */
    waitlist: (p) => createElement(WaitlistScreen, { backLabel: "Home", waitlist: p.id === "joined" ? SAMPLE_WAITLIST : undefined }),
};
