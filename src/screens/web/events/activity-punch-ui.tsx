import { Check, ChevronRight, Ticket01 } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { cx } from "@/utils/cx";
import { WebSwitch } from "../checkout/checkout-ui";
import { WebLink } from "@/components/web/web-router";
import { cancelWindowHours, type Course } from "@/data/crane";
import { activityPunchRule, punchesLeft, type GolferPunchCard, type PunchItem } from "@/data/punch-card-use";
import { REDEEM_COPY } from "@/data/punch-redeem";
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

const dot = "flex size-5 shrink-0 items-center justify-center rounded-full";
const DOT = {
    /** Spent: solid brand with a white check. */
    used: cx(dot, "bg-brand-solid"),
    /** Held by an upcoming booking: a hollow brand ring. */
    held: cx(dot, "bg-primary ring-2 ring-brand ring-inset"),
    /** Still on the card: plain grey. */
    left: cx(dot, "bg-quaternary ring-1 ring-secondary ring-inset"),
    /** The punch this booking would take: a brand ring with a small dot. */
    booking: cx(dot, "bg-primary ring-2 ring-brand ring-inset"),
};

const Count = ({ n, label }: { n: number; label: string }) => (
    <span>
        <span className="font-semibold text-primary tabular-nums">{n}</span> {label}
    </span>
);

/**
 * The item's punches as dots (Nov 30 restyle, same as the iPhone app): used (brand, checked), held by
 * upcoming bookings (brand ring), left (grey). `booking` marks the punch this booking would take,
 * drawn from the left ones. Under them, "5 used · 1 held · 2 left".
 */
export const PunchDots = ({ item, booking = 0, legend = true, className }: { item: PunchItem; booking?: number; legend?: boolean; className?: string }) => {
    const held = item.held ?? 0;
    const left = punchesLeft(item);
    const thisBooking = Math.min(booking, left);
    const dots = [
        ...Array.from({ length: item.used }, () => "used" as const),
        ...Array.from({ length: held }, () => "held" as const),
        ...Array.from({ length: thisBooking }, () => "booking" as const),
        ...Array.from({ length: left - thisBooking }, () => "left" as const),
    ];
    const label = `${item.used} of ${item.total} punches used, ${held} held, ${left} left${thisBooking ? `, ${thisBooking} for this booking` : ""}`;
    return (
        <div className={cx("flex flex-col gap-2", className)}>
            <div role="img" aria-label={label} className="flex flex-wrap gap-1.5">
                {dots.map((k, i) => (
                    <span key={i} className={DOT[k]}>
                        {k === "used" && <Check className="size-3 text-white" strokeWidth={3} aria-hidden="true" />}
                        {k === "booking" && <span className="size-2 rounded-full bg-brand-solid" />}
                    </span>
                ))}
            </div>
            {legend && (
                <p className="flex flex-wrap gap-x-1.5 text-xs text-tertiary" aria-hidden="true">
                    <Count n={item.used} label="used" />
                    {held > 0 && (
                        <>
                            · <Count n={held} label="held" />
                        </>
                    )}
                    {thisBooking > 0 && (
                        <>
                            · <Count n={thisBooking} label="this booking" />
                        </>
                    )}
                    · <Count n={left - thisBooking} label="left" />
                </p>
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
                            <span className="size-3.5 shrink-0 rounded-full bg-primary ring-2 ring-brand ring-inset" aria-hidden="true" />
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
export const ActivityPunchPanel = ({
    card,
    item,
    selected,
    on = true,
    onChange,
}: {
    card: GolferPunchCard;
    item: PunchItem;
    /** A start time is picked (the dot for this booking shows). */
    selected: boolean;
    /** Use a punch (the default) or pay by card while punches remain. */
    on?: boolean;
    onChange?: (on: boolean) => void;
}) => {
    const { reservations } = usePunchCards();
    const left = punchesLeft(item);
    const none = left === 0;
    const using = !none && on;
    return (
        <div className={cx("rounded-xl p-3.5 ring-1 ring-inset", using ? "bg-brand-primary_alt ring-brand" : "bg-secondary ring-secondary")}>
            <div className="flex items-start gap-2.5">
                <Ticket01 className={cx("mt-0.5 size-5 shrink-0", using ? "text-fg-brand-primary" : "text-fg-quaternary")} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-primary">{card.name}</p>
                    <p className={cx("text-sm", none ? "font-medium text-warning-primary" : "text-secondary")}>
                        {none ? `No punches left · 0 of ${item.total}` : using ? `Uses 1 punch · ${left - 1} of ${item.total} left after this` : `Paying by card · ${left} of ${item.total} left`}
                    </p>
                </div>
                {!none && onChange && <WebSwitch isSelected={on} onChange={onChange} label="Use a punch" />}
            </div>
            <PunchDots item={item} booking={selected && using ? 1 : 0} className="mt-3" />
            {none ? (
                <>
                    <p className="mt-2.5 text-xs text-tertiary">Pay for this booking instead.</p>
                    <WebLink href="/shop/punch-cards" className={cx("mt-1.5 inline-flex rounded text-sm font-semibold text-brand-secondary hover:underline", focusRing)}>
                        Buy another punch card
                    </WebLink>
                </>
            ) : using ? (
                <p className="mt-2.5 text-xs text-tertiary">
                    {item.label} · {activityPunchRule(item)}. It's held now and used when you check in.
                </p>
            ) : (
                <>
                    <p className="mt-2.5 text-xs text-tertiary">
                        You still have {left} {left === 1 ? "punch" : "punches"} that cover this bay. Paying by card keeps them for another booking.
                    </p>
                    {onChange && (
                        <AriaButton onPress={() => onChange(true)} className={cx("mt-1.5 inline-flex cursor-pointer rounded text-sm font-semibold text-brand-secondary hover:underline", focusRing)}>
                            Use a punch instead
                        </AriaButton>
                    )}
                </>
            )}
            <HeldBookings reservations={reservations} className="mt-3 border-t border-secondary pt-3" />
        </div>
    );
};

/** "Sagamore Spring Golf Club lets you cancel up to 24 hours ahead. …": the course's own cancellation window. */
export const punchCancelPolicy = (course: Course, punches = 1) => REDEEM_COPY.cancelPolicy(course.name, punches, cancelWindowHours(course));
