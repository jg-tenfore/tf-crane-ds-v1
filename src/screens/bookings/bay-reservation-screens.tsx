import { useState } from "react";
import { Calendar, CheckCircle, CreditCard02, Maximize01, Monitor03, Ticket01 } from "@untitledui/icons";
import { Button } from "@/components/base/button";
import { Card, IconTile, Section } from "@/components/base/card";
import { Screen } from "@/components/device/screen";
import { Notice } from "@/components/feedback/notice";
import { useToast } from "@/components/feedback/toast";
import { KeyValueRow } from "@/components/lists/list";
import { NavigationBar } from "@/components/navigation/navigation-bar";
import { BottomSheet } from "@/components/overlays/bottom-sheet";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { PunchCodeSheet, PunchScanCodes } from "@/components/punch-cards/punch-code";
import { useAppShell } from "@/components/prototype/app-shell";
import { useStack } from "@/components/prototype/stack-navigator";
import { APP_PAY_CARD, BAY_BOOKINGS, dayLabel, durationLabel, longDayLabel, startsAt, timeLabel, timeRange } from "@/data/activity-bookings";
import { TODAY, cancelWindowHours, currency, type Booking } from "@/data/crane";
import { activityPunchRule, punchForActivity, punchReturnedOnCancel, punchesLeft, type GolferPunchCard } from "@/data/punch-card-use";
import { useGolferPunchCards } from "@/screens/profile/punch-cards-store";
import { GroupLabel } from "@/screens/profile/gift-card-parts";
import { useBookings } from "./bookings-store";

const HOUR = 3_600_000;

/** "Sun, Oct 11 at 6:00 PM": the last moment to cancel and get the punch (or money) back, from the course's window. */
export const cutoffLabel = (start: Date, windowHours: number) => {
    const c = new Date(start.getTime() - windowHours * HOUR);
    return `${dayLabel(c)} at ${timeLabel(c)}`;
};

/**
 * The card line holding a booking's punches: the activity line on the card it was booked with
 * (Dec 2: a bay can come off the Simulator Membership, not the first card), else the first one.
 */
const bookingPunchLine = (cards: GolferPunchCard[], a: NonNullable<Booking["activity"]>) => {
    const card = a.cardName ? cards.find((c) => c.name === a.cardName) : undefined;
    const item = card?.items.find((i) => i.kind === "activity");
    return card && item ? { card, item } : punchForActivity(cards);
};

/** "7 hours", "2 days". */
const untilLabel = (start: Date, now: Date) => {
    const h = Math.max(1, Math.round((start.getTime() - now.getTime()) / HOUR));
    return h < 48 ? `${h} ${h === 1 ? "hour" : "hours"}` : `${Math.round(h / 24)} days`;
};

/** The cancel rule for a reservation, said the way it applies right now. */
export const CancelPolicyNotice = ({ booking, now = TODAY }: { booking: Booking; now?: Date }) => {
    const start = startsAt(booking);
    const a = booking.activity;
    const hours = cancelWindowHours(booking.course);
    const early = punchReturnedOnCancel(start, now, hours);
    if (a && a.punches > 0) {
        return early ? (
            <Notice tone="info" title={`Cancel ${hours} hours ahead`}>
                Cancel by {cutoffLabel(start, hours)} and your {a.punches > 1 ? "punches come" : "punch comes"} back. Later, or a no-show, uses {a.punches > 1 ? "them" : "it"}.
            </Notice>
        ) : (
            <Notice tone="warning" title={`Inside the course's ${hours}-hour window`}>
                It starts in {untilLabel(start, now)}. Cancelling now, or not showing up, uses your {a.punches > 1 ? "punches" : "punch"}.
            </Notice>
        );
    }
    return early ? (
        <Notice tone="info" title={`Cancel ${hours} hours ahead`}>
            Cancel by {cutoffLabel(start, hours)} for a full refund.
        </Notice>
    ) : (
        <Notice tone="warning" title={`Inside the course's ${hours}-hour window`}>
            It starts in {untilLabel(start, now)}. Cancelling now isn't refunded.
        </Notice>
    );
};

const DetailsCard = ({ booking }: { booking: Booking }) => {
    const a = booking.activity!;
    return (
        <Card className="py-1">
            <KeyValueRow label="Bay" value={a.bay} />
            <KeyValueRow label="Length" value={durationLabel(a.minutes)} />
            <KeyValueRow label="Players" value={booking.players} />
            <KeyValueRow label="Course" value={booking.course.shortName} />
        </Card>
    );
};

/** Punch held (with the card's dots) or paid by card. */
const PaymentCard = ({ booking, showCode = false }: { booking: Booking; showCode?: boolean }) => {
    const a = booking.activity!;
    const { cards } = useGolferPunchCards();
    const [codeOpen, setCodeOpen] = useState(showCode);
    const match = bookingPunchLine(cards, a);
    if (a.punches > 0) {
        // Stacked cards: the punches held, then the check-in code full width (the punch card page's layout).
        return (
            <div className="flex flex-col gap-6">
                <Card className="space-y-3">
                    <div className="flex items-center gap-3">
                        <IconTile icon={Ticket01} shape="circle" />
                        <div className="min-w-0 flex-1">
                            <div className="text-ios-headline text-primary">
                                {a.punches} {a.punches === 1 ? "punch" : "punches"} held
                            </div>
                            <div className="text-ios-footnote text-tertiary">{a.cardName} · used when you play</div>
                        </div>
                        <div className="text-ios-headline text-primary tabular-nums">{currency(0)}</div>
                    </div>
                    {match && <PunchDots item={match.item} size="sm" />}
                </Card>
                {match && (
                    <div className="flex flex-col gap-2">
                        <GroupLabel>Show this at the front desk</GroupLabel>
                        <PunchScanCodes card={match.card} />
                        <p className="px-1 text-ios-footnote text-tertiary">
                            {match.card.name} · {activityPunchRule(match.item)}. The front desk scans it or keys in the code.
                        </p>
                        <Button color="tinted" size="lg" fullWidth iconLeading={Maximize01} onPress={() => setCodeOpen(true)} className="mt-1">
                            Show code
                        </Button>
                        <PunchCodeSheet
                            card={match.card}
                            isOpen={codeOpen}
                            onOpenChange={setCodeOpen}
                            note="Show this when you arrive for your bay. The front desk scans it or keys in the code."
                        />
                    </div>
                )}
            </div>
        );
    }
    return (
        <Card className="flex items-center gap-3">
            <IconTile icon={CreditCard02} shape="circle" tone="gray" />
            <div className="flex-1">
                <div className="text-ios-headline text-primary">
                    {APP_PAY_CARD.brand} •••• {APP_PAY_CARD.last4}
                </div>
                <div className="text-ios-footnote text-tertiary">Paid</div>
            </div>
            <div className="text-ios-headline text-primary tabular-nums">{currency(a.paid ?? 0)}</div>
        </Card>
    );
};

const findBooking = (bookings: Booking[], id?: string) => bookings.find((b) => b.id === id && b.activity) ?? BAY_BOOKINGS.find((b) => b.id === id) ?? BAY_BOOKINGS[0];

/* ---------- Confirmation ---------- */

export interface BayBookedScreenProps {
    id?: string;
    /** The reservation just made (passed by Book a Bay). */
    booking?: Booking;
    /** Open the code sheet (stories). */
    initialShowCode?: boolean;
}

/** Bay reserved — the confirmation after Book a Bay: the held punch (or payment) and the cancel rule. */
export const BayBookedScreen = ({ id, booking: passed, initialShowCode = false }: BayBookedScreenProps) => {
    const stack = useStack();
    const shell = useAppShell();
    const { bookings } = useBookings();
    const b = passed ?? findBooking(bookings, id);
    const start = startsAt(b);
    const a = b.activity!;

    return (
        <Screen
            nav={<NavigationBar title="Reserved" titleAlign="center" />}
            footer={
                <div className="flex flex-col gap-2.5">
                    <Button size="lg" fullWidth onPress={stack.popToRoot}>
                        Done
                    </Button>
                    <Button color="tinted" size="lg" fullWidth onPress={() => shell.setTab("bookings")}>
                        View in Bookings
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col items-center px-gutter pt-6 pb-5 text-center">
                <CheckCircle className="size-12 fill-fg-brand-primary text-white" aria-hidden="true" />
                <h2 className="mt-2 text-ios-title2 text-primary">Bay reserved</h2>
                <p className="text-ios-subheadline text-tertiary">
                    {a.name} · {a.bay}
                </p>
                <p className="text-ios-headline text-brand-secondary">
                    {dayLabel(start)} · {timeRange(start, a.minutes)}
                </p>
            </div>
            <div className="space-y-6">
                <Section title="Payment">
                    <PaymentCard booking={b} showCode={initialShowCode} />
                </Section>
                <div className="px-gutter">
                    <CancelPolicyNotice booking={b} />
                </div>
                <Section title="Details">
                    <DetailsCard booking={b} />
                </Section>
            </div>
        </Screen>
    );
};

/* ---------- Bookings › reservation ---------- */

export interface BayDetailsScreenProps {
    id?: string;
    /** Pretend it's this time (stories: inside the course's cancellation window). Defaults to the prototype's today. */
    now?: Date;
    /** Open the cancel sheet (stories). */
    initialCancel?: boolean;
}

/** Bay Reservation — date and time, the punch it holds, the cancel rule, and Cancel. */
export const BayDetailsScreen = ({ id = "b-3", now = TODAY, initialCancel = false }: BayDetailsScreenProps) => {
    const stack = useStack();
    const { bookings } = useBookings();
    // Snapshot on mount so the screen doesn't change under the pop animation after a cancel.
    const [b] = useState(() => findBooking(bookings, id));
    const [cancel, setCancel] = useState(initialCancel);
    const start = startsAt(b);
    const a = b.activity!;

    return (
        <Screen nav={<NavigationBar backLabel="Back" onBack={stack.pop} title="Bay Reservation" titleTone="brand" />}>
            <div className="space-y-6 pt-4">
                <Section title="Date & Time" icon={Calendar}>
                    <Card>
                        <div className="text-ios-headline text-primary">{longDayLabel(start)}</div>
                        <div className="text-ios-title2 text-brand-secondary">{timeRange(start, a.minutes)}</div>
                    </Card>
                </Section>
                <Section title={`${a.name} · ${a.bay}`} icon={Monitor03}>
                    <DetailsCard booking={b} />
                </Section>
                <Section title="Payment" icon={Ticket01}>
                    <PaymentCard booking={b} />
                </Section>
                <div className="space-y-3 px-gutter">
                    <CancelPolicyNotice booking={b} now={now} />
                    <Button color="outline" size="lg" fullWidth className="text-error-primary" onPress={() => setCancel(true)}>
                        Cancel Reservation
                    </Button>
                </div>
            </div>
            <CancelBaySheet booking={b} now={now} isOpen={cancel} onOpenChange={setCancel} onCancelled={stack.pop} />
        </Screen>
    );
};

/* ---------- Cancel sheet ---------- */

export interface CancelBaySheetProps {
    booking: Booking;
    now?: Date;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onCancelled?: () => void;
}

/** Cancel a bay reservation: before the course's cancellation window the punch comes back; inside it, the punch is used. */
export const CancelBaySheet = ({ booking: b, now = TODAY, isOpen, onOpenChange, onCancelled }: CancelBaySheetProps) => {
    const store = useGolferPunchCards();
    const { cancelBooking } = useBookings();
    const toast = useToast();
    const start = startsAt(b);
    const a = b.activity!;
    const hours = cancelWindowHours(b.course);
    const early = punchReturnedOnCancel(start, now, hours);
    const match = bookingPunchLine(store.cards, a);
    const punch = a.punches > 0;
    const leftAfter = match ? punchesLeft(match.item) + (early ? a.punches : 0) : 0;
    const n = a.punches === 1 ? "punch" : `${a.punches} punches`;

    const confirm = () => {
        if (punch && match)
            (early ? store.release : store.spend)(match.item.id, a.punches, {
                title: early ? "Simulator bay cancelled" : "Simulator bay cancelled late",
                detail: early ? `${dayLabel(start)} · cancelled in time · punch returned` : `${dayLabel(start)} · inside the ${hours}-hour window · punch used`,
                ref: b.id,
            });
        cancelBooking(b.id);
        onOpenChange(false);
        toast.show({ title: punch ? (early ? `Cancelled · ${a.punches > 1 ? "punches" : "punch"} returned` : `Cancelled · ${a.punches > 1 ? "punches" : "punch"} used`) : "Reservation cancelled", icon: Ticket01 });
        onCancelled?.();
    };

    return (
        <BottomSheet
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            title="Cancel reservation?"
            detent="medium"
            footer={
                <div className="flex gap-3">
                    <Button color="outline" size="lg" onPress={() => onOpenChange(false)} className="flex-1">
                        Keep It
                    </Button>
                    <Button color="destructive" size="lg" onPress={confirm} className="flex-1">
                        Cancel Reservation
                    </Button>
                </div>
            }
        >
            <div className="space-y-4 px-5 py-4">
                <div>
                    <div className="text-ios-headline text-primary">
                        {a.name} · {a.bay}
                    </div>
                    <div className="text-ios-subheadline text-tertiary">
                        {dayLabel(start)} · {timeRange(start, a.minutes)}
                    </div>
                </div>
                {punch ? (
                    early ? (
                        <Notice tone="success" title={`Your ${n} ${a.punches === 1 ? "comes" : "come"} back`}>
                            It's before the course's {hours}-hour window. {a.cardName} will have {leftAfter} of {match?.item.total ?? 0} left.
                        </Notice>
                    ) : (
                        <Notice tone="warning" title={`Your ${n} will be used`}>
                            It starts in {untilLabel(start, now)}, inside the course's {hours}-hour window. {a.cardName} stays at {leftAfter} left.
                        </Notice>
                    )
                ) : early ? (
                    <Notice tone="success" title="Full refund">
                        {currency(a.paid ?? 0)} goes back to your {APP_PAY_CARD.brand} •••• {APP_PAY_CARD.last4}.
                    </Notice>
                ) : (
                    <Notice tone="warning" title="No refund">
                        It starts in {untilLabel(start, now)}, inside the course's {hours}-hour window.
                    </Notice>
                )}
            </div>
        </BottomSheet>
    );
};
