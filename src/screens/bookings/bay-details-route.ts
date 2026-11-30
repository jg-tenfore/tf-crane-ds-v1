import { BAY_BOOKINGS, startsAt } from "@/data/activity-bookings";
import type { BayDetailsScreenProps } from "./bay-reservation-screens";

/** Hours before the start that the "inside 24 hours" demo pretends it is. */
export const LATE_DEMO_HOURS = 7;

/**
 * Route params → Bay Reservation props. `bay-details:b-3` is the reservation as of today (more than
 * 24 hours out); `bay-details:late` is the same reservation 7 hours before it starts, so cancelling
 * uses the punch.
 */
export const bayDetailsProps = (id?: string): BayDetailsScreenProps =>
    id === "late" ? { id: BAY_BOOKINGS[0].id, now: new Date(startsAt(BAY_BOOKINGS[0]).getTime() - LATE_DEMO_HOURS * 3_600_000) } : { id };
