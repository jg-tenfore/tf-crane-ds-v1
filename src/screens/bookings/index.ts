import { createElement } from "react";
import type { ScreenRegistry } from "@/components/prototype/stack-navigator";
import { BayDetailsScreen } from "./bay-reservation-screens";
import { bayDetailsProps } from "./bay-details-route";
import { BookingsScreen } from "./bookings-screen";
import { PurchaseDetailsScreen, TeeTimeDetailsScreen } from "./booking-details-screens";

export { BookingsScreen } from "./bookings-screen";
export { PurchaseDetailsScreen, TeeTimeDetailsScreen } from "./booking-details-screens";
export { BayBookedScreen, BayDetailsScreen, CancelBaySheet, CancelPolicyNotice } from "./bay-reservation-screens";
export { bayDetailsProps, LATE_DEMO_HOURS } from "./bay-details-route";

/** Bookings tab stack. Root: "bookings". */
export const bookingsScreens: ScreenRegistry = {
    bookings: () => createElement(BookingsScreen),
    "tee-time-details": (p) => createElement(TeeTimeDetailsScreen, { id: p.id as string }),
    "purchase-details": (p) => createElement(PurchaseDetailsScreen, { id: p.id as string }),
    /* Simulator bay reservation: `bay-details:b-3`, or `bay-details:late` (inside the 24-hour cutoff). */
    "bay-details": (p) => createElement(BayDetailsScreen, bayDetailsProps(p.id as string | undefined)),
};
