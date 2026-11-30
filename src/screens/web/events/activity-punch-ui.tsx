import { ChevronRight, Ticket01 } from "@untitledui/icons";
import { cx } from "@/utils/cx";
import { WebLink } from "@/components/web/web-router";
import { punchesLeft, PUNCH_CANCEL_CUTOFF_HOURS, type GolferPunchCard, type PunchItem } from "@/data/punch-card-use";
import { usePunchCards, type ActivityReservation } from "../punch-cards-store";
import { fmtDay, fmtMinutes, SIM_BAYS } from "./events-data";
import { focusRing } from "./events-ui";

/**
 * Activity punches on Crane Web (Reviews › Nov 30 – Checkout punch cards): one punch per
 * reservation, of any length, held when the booking is made.
 */

export const reservationPath = (id: string) => `/activities/reservations/${id}`;

/** "Bay 3 · Mon, Oct 12 · 7:00 – 8:00 PM". */
export const reservationTitle = (r: ActivityReservation) => `${SIM_BAYS[r.bayIndex].name} · ${fmtDay(r.date)}`;
export const reservationTime = (r: ActivityReservation) => `${fmtMinutes(r.start)} – ${fmtMinutes(r.start + r.duration)}`;

const dot = "size-3.5 shrink-0 rounded-full";
const DOT = {
    used: cx(dot, "bg-fg-quaternary/40"),
    held: cx(dot, "bg-brand-primary_alt ring-2 ring-brand ring-inset"),
    left: cx(dot, "bg-brand-solid"),
    booking: cx(dot, "bg-brand-solid ring-2 ring-brand ring-offset-2 ring-offset-bg-primary"),
};

/**
 * The item's punches as dots: used, held by upcoming bookings, left. `booking` marks the punches this
 * booking would take (drawn from the left ones).
 */
export const PunchDots = ({ item, booking = 0, legend = true, className }: { item: PunchItem; booking?: number; legend?: boolean; className?: string }) => {
    const held = item.held ?? 0;
    const left = punchesLeft(item);
    const dots = [
        ...Array.from({ length: item.used }, () => "used" as const),
        ...Array.from({ length: held }, () => "held" as const),
        ...Array.from({ length: Math.min(booking, left) }, () => "booking" as const),
        ...Array.from({ length: Math.max(0, left - booking) }, () => "left" as const),
    ];
    const label = `${item.used} used, ${held} held, ${left} left of ${item.total}`;
    return (
        <div className={cx("flex flex-col gap-2", className)}>
            <div role="img" aria-label={label} className="flex flex-wrap gap-1.5">
                {dots.map((k, i) => (
                    <span key={i} className={DOT[k]} />
                ))}
            </div>
            {legend && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-tertiary" aria-hidden="true">
                    <span className="flex items-center gap-1.5">
                        <span className={DOT.used} /> Used {item.used}
                    </span>
                    {held > 0 && (
                        <span className="flex items-center gap-1.5">
                            <span className={DOT.held} /> Held {held}
                        </span>
                    )}
                    {booking > 0 && left > 0 && (
                        <span className="flex items-center gap-1.5">
                            <span className={DOT.booking} /> This booking
                        </span>
                    )}
                    <span className="flex items-center gap-1.5">
                        <span className={DOT.left} /> Left {Math.max(0, left - booking)}
                    </span>
                </div>
            )}
        </div>
    );
};

/** Upcoming bookings holding a punch, as links to each reservation. */
export const HeldBookings = ({ reservations, className }: { reservations: ActivityReservation[]; className?: string }) => {
    const held = reservations.filter((r) => r.status === "upcoming" && r.punches > 0);
    if (!held.length) return null;
    return (
        <div className={className}>
            <p className="caps text-[11px] text-quaternary">Holding a punch</p>
            <ul className="mt-1.5 flex flex-col">
                {held.map((r) => (
                    <li key={r.id}>
                        <WebLink href={reservationPath(r.id)} className={cx("group -mx-2 flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-primary_hover", focusRing)}>
                            <span className={DOT.held} aria-hidden="true" />
                            <span className="min-w-0 flex-1 truncate text-sm text-secondary">
                                {reservationTitle(r)} · {fmtMinutes(r.start)}
                            </span>
                            <ChevronRight className="size-4 shrink-0 text-fg-quaternary" aria-hidden="true" />
                        </WebLink>
                    </li>
                ))}
            </ul>
        </div>
    );
};

/**
 * The punch card on the bay booking: the card, "Uses 1 punch · 2 of 8 left", the dots, the
 * bookings already holding a punch. With none left: "Pay for this booking" and Buy another punch card.
 */
export const ActivityPunchPanel = ({ card, item, selected }: { card: GolferPunchCard; item: PunchItem; /** A start time is picked (the dot for this booking shows). */ selected: boolean }) => {
    const { reservations } = usePunchCards();
    const left = punchesLeft(item);
    const none = left === 0;
    return (
        <div className={cx("rounded-xl p-3.5 ring-1 ring-inset", none ? "bg-secondary ring-secondary" : "bg-brand-primary_alt ring-brand")}>
            <div className="flex items-start gap-2.5">
                <Ticket01 className={cx("mt-0.5 size-5 shrink-0", none ? "text-fg-quaternary" : "text-fg-brand-primary")} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-primary">{card.name}</p>
                    <p className={cx("text-sm", none ? "font-medium text-warning-primary" : "text-secondary")}>{none ? `No punches left · 0 of ${item.total}` : `Uses 1 punch · ${left} of ${item.total} left`}</p>
                </div>
            </div>
            <PunchDots item={item} booking={selected && !none ? 1 : 0} className="mt-3" />
            <p className="mt-2.5 text-xs text-tertiary">
                {none ? "Pay for this booking instead." : `${item.label} · 1 punch per reservation, any length. It's held now and used when you check in.`}
            </p>
            {none && (
                <WebLink href="/shop/punch-cards" className={cx("mt-1.5 inline-flex rounded text-sm font-semibold text-brand-secondary hover:underline", focusRing)}>
                    Buy another punch card
                </WebLink>
            )}
            <HeldBookings reservations={reservations} className="mt-3 border-t border-secondary pt-3" />
        </div>
    );
};

/** "Cancel at least 24 hours ahead and your punch comes back." */
export const PUNCH_CANCEL_POLICY = `Cancel at least ${PUNCH_CANCEL_CUTOFF_HOURS} hours ahead and your punch comes back. Later, or a no-show, uses it.`;
