import { useState, type FC, type ReactNode } from "react";
import { AlertTriangle, Calendar, CheckCircle, Clock, CreditCard02, Hash01, Monitor01, Ticket01, Users01, Wallet02 } from "@untitledui/icons";
import { cx } from "@/utils/cx";
import { StatusBadge } from "@/components/base/badge";
import { Button } from "@/components/base/button";
import { Notice } from "@/components/feedback/notice";
import { WebDialog } from "@/components/web/web-dialog";
import { useWebFrame } from "@/components/web/web-frame";
import { Panel, WebPage } from "@/components/web/web-layout";
import { useWebRouter, WebLink } from "@/components/web/web-router";
import { cancelWindowHours, currency, PAYMENT_CARDS, USER } from "@/data/crane";
import { punchesLeft } from "@/data/punch-card-use";
import { punchWord, REDEEM_COPY } from "@/data/punch-redeem";
import { beforeCutoff, reservationCutoff, usePunchCards } from "../punch-cards-store";
import { useWebSession, WebShell } from "../web-shell";
import { RegisterCodeCompact } from "../punch-code-ui";
import { PunchDots, reservationTime } from "./activity-punch-ui";
import { fmtDay, IMAGES, SIM_BAYS } from "./events-data";
import { AddToCalendar, focusRing } from "./events-ui";

export interface ActivityReservationPageProps {
    /** Confirmation number from /activities/reservations/:id. */
    id: string;
    /** Open the cancel dialog (story state). */
    cancelOpen?: boolean;
}

const DetailRow = ({ icon: Icon, label, children }: { icon: FC<{ className?: string }>; label: string; children: ReactNode }) => (
    <div className="flex items-center justify-between gap-4 py-3.5">
        <dt className="flex shrink-0 items-center gap-2.5 text-md whitespace-nowrap text-secondary">
            <Icon className="size-4 shrink-0 text-fg-brand-primary" aria-hidden="true" />
            {label}
        </dt>
        <dd className="text-right text-md font-medium text-primary">{children}</dd>
    </div>
);

const fmtCutoff = (d: Date) => `${d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} at ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;

const btn = "h-11 rounded-lg px-4 text-md";

/**
 * A simulator bay reservation (Nov 30): the confirmation after booking, and where it's managed.
 * Shows the punch it holds (or what was paid), the course's cancellation window, and Cancel, which says up front
 * whether the punch comes back. Booked from /activities; also linked from the bay booking panel,
 * Account › Activity and the Wallet.
 */
export const ActivityReservationPage = ({ id, cancelOpen = false }: ActivityReservationPageProps) => {
    const { course } = useWebSession();
    const { navigate } = useWebRouter();
    const { scrollToTop } = useWebFrame();
    const pc = usePunchCards();
    const [open, setOpen] = useState(cancelOpen);
    const r = pc.reservationById(id);
    const go = (p: string) => {
        navigate(p);
        scrollToTop();
    };

    if (!r) {
        return (
            <WebShell active="activities">
                <WebPage width="content">
                    <Panel bodyClassName="flex flex-col items-center px-6 py-16 text-center">
                        <h1 className="text-xl font-semibold text-primary">We couldn't find that booking</h1>
                        <p className="mt-1.5 text-md text-tertiary">It may have been cancelled. Your upcoming bookings are in your account.</p>
                        <Button size="md" onPress={() => go("/account/activity")} className={cx("mt-6", btn)}>
                            Go to Activity
                        </Button>
                    </Panel>
                </WebPage>
            </WebShell>
        );
    }

    const bay = SIM_BAYS[r.bayIndex];
    const card = pc.cards.find((c) => c.id === r.cardId);
    const item = card?.items.find((i) => i.id === r.itemId);
    const punch = r.punches > 0;
    const cancelled = r.status === "cancelled";
    // The course sets the cancellation window; we just follow it (Justin, Dec 8).
    const hours = cancelWindowHours(course);
    const early = beforeCutoff(r, hours);
    const cutoff = fmtCutoff(reservationCutoff(r, hours));
    const paid = r.paid ?? 0;
    const pay = PAYMENT_CARDS[0];
    const cardLabel = card ? `${card.name} #${card.number}` : "your punch card";
    // Dec 2: a longer booking can hold more than one punch (rounded up by length).
    const many = r.punches > 1;
    const thePunch = many ? "the punches" : "the punch";

    const outcome =
        r.outcome === "returned"
            ? `Your ${many ? "punches are" : "punch is"} back on your ${card?.name ?? "punch card"}.`
            : r.outcome === "spent"
              ? `It was cancelled inside the course's ${hours}-hour window, so ${thePunch} ${many ? "were" : "was"} used.`
              : r.outcome === "refunded"
                ? `We refunded ${currency(paid)} to your ${pay.brand} •••• ${pay.last4}.`
                : `It was cancelled inside the course's ${hours}-hour window, so the ${currency(paid)} isn't refunded.`;

    return (
        <WebShell active="activities">
            <WebPage width="content">
                <div className="mx-auto flex max-w-[720px] flex-col gap-6">
                    <header className="flex flex-col items-center text-center">
                        <span className={cx("flex size-14 items-center justify-center rounded-full", cancelled ? "bg-error-secondary" : "bg-success-secondary")}>
                            {cancelled ? <AlertTriangle className="size-7 text-fg-error-primary" aria-hidden="true" /> : <CheckCircle className="size-7 text-fg-success-primary" aria-hidden="true" />}
                        </span>
                        <p className="caps mt-4 text-brand-secondary">{cancelled ? "Booking cancelled" : "Booking confirmed"}</p>
                        <h1 className="mt-1 text-display-sm font-bold tracking-[-0.5px] text-primary @tablet:text-display-md">{cancelled ? "Your bay is cancelled" : "Your bay is booked"}</h1>
                        <p className="mt-2 max-w-md text-md text-tertiary">
                            {cancelled ? outcome : <>We've emailed the details to <span className="font-medium text-secondary">{USER.email}</span>. Check in at the Simulator Lounge 10 minutes early.</>}
                        </p>
                    </header>

                    <Panel bodyClassName="flex flex-col">
                        <div className="relative h-40 overflow-hidden rounded-t-xl @tablet:h-48">
                            <img src={IMAGES.simLounge} alt="The simulator lounge" className="size-full object-cover" />
                            <div className="absolute inset-0 bg-linear-to-t from-black/55 via-black/10 to-transparent" aria-hidden="true" />
                            <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3 text-white">
                                <div className="min-w-0">
                                    <p className="truncate text-xl font-semibold">
                                        {bay.name} · {bay.seating}
                                    </p>
                                    <p className="text-sm text-white/85">{course.name} · Simulator Lounge</p>
                                </div>
                                <StatusBadge tone={cancelled ? "error" : "success"} className="text-sm">
                                    {cancelled ? "Cancelled" : "Confirmed"}
                                </StatusBadge>
                            </div>
                        </div>

                        <section className="border-b border-secondary px-5 py-5 @tablet:px-7">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-xl font-semibold text-primary">Booking details</h2>
                                <span className="text-sm text-tertiary tabular-nums">#{r.id}</span>
                            </div>
                            <dl className="mt-2 divide-y divide-secondary">
                                <DetailRow icon={Calendar} label="Date">
                                    {fmtDay(r.date)}
                                </DetailRow>
                                <DetailRow icon={Clock} label="Time">
                                    {reservationTime(r)}
                                </DetailRow>
                                <DetailRow icon={Monitor01} label="Bay">
                                    {bay.name} · {bay.seating}
                                </DetailRow>
                                <DetailRow icon={Users01} label="Players">
                                    {r.players}
                                </DetailRow>
                                <DetailRow icon={Hash01} label="Booked by">
                                    {USER.firstName} {USER.lastName}
                                </DetailRow>
                            </dl>
                        </section>

                        {/* Punch card, or the card payment */}
                        <section className="border-b border-secondary px-5 py-5 @tablet:px-7">
                            <div className="flex items-center justify-between gap-3">
                                <h2 className="text-lg font-semibold text-primary">{punch ? "Punch card" : "Payment"}</h2>
                                {punch ? (
                                    <StatusBadge tone={r.outcome === "returned" ? "success" : r.outcome === "spent" ? "gray" : "warning"}>{r.outcome === "returned" ? "Returned" : r.outcome === "spent" ? "Used" : `${punchWord(r.punches)} held`}</StatusBadge>
                                ) : (
                                    <StatusBadge tone={r.outcome === "refunded" ? "success" : "gray"}>{r.outcome === "refunded" ? "Refunded" : "Paid"}</StatusBadge>
                                )}
                            </div>
                            {punch ? (
                                <div className="mt-3 flex flex-col gap-3">
                                    <div className="flex items-start gap-3 rounded-lg bg-secondary px-4 py-3">
                                        <Ticket01 className="mt-0.5 size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-md font-semibold text-primary">{cardLabel}</p>
                                            <p className="text-sm text-tertiary">
                                                {cancelled ? (r.outcome === "returned" ? (r.punches === 1 ? "The punch is back." : "The punches are back.") : r.punches === 1 ? "The punch was used." : "The punches were used.") : REDEEM_COPY.held(r.punches)}
                                                {item && ` ${punchesLeft(item)} of ${item.total} left.`}
                                            </p>
                                            {item && <PunchDots item={item} className="mt-3" />}
                                        </div>
                                    </div>
                                    {card && !cancelled && <RegisterCodeCompact card={card} caption="Show this at the Simulator Lounge when you check in." />}
                                </div>
                            ) : (
                                <div className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-secondary px-4 py-3">
                                    <span className="flex items-center gap-2.5 text-sm text-secondary">
                                        <CreditCard02 className="size-5 text-fg-quaternary" aria-hidden="true" />
                                        {pay.brand} •••• {pay.last4}
                                    </span>
                                    <span className="text-md font-semibold text-primary tabular-nums">{currency(paid)}</span>
                                </div>
                            )}

                            {/* The cutoff, stated plainly */}
                            {!cancelled &&
                                (early ? (
                                    <div className="mt-4 flex items-center justify-center gap-2 rounded-full bg-success-primary px-5 py-2.5 text-center text-sm font-medium text-success-primary">
                                        <CheckCircle className="size-4 shrink-0" aria-hidden="true" />
                                        {punch ? `Cancel by ${cutoff} and your ${many ? "punches come" : "punch comes"} back` : `Cancel by ${cutoff} for a full refund`}
                                    </div>
                                ) : (
                                    <Notice tone="warning" className="mt-4 rounded-lg text-sm">
                                        {punch
                                            ? `It's inside the course's ${hours}-hour window, so cancelling now uses your ${many ? "punches" : "punch"}. Not showing up uses ${many ? "them" : "it"} too.`
                                            : `It's inside the course's ${hours}-hour window, so it can't be refunded.`}
                                    </Notice>
                                ))}
                            {punch && !cancelled && early && <p className="mt-2 text-center text-xs text-tertiary">After that, or if you don't show up, {thePunch} {many ? "are" : "is"} used.</p>}
                        </section>

                        <section className="flex flex-col gap-3 px-5 py-5 @tablet:flex-row @tablet:items-center @tablet:px-7">
                            {!cancelled && <AddToCalendar />}
                            <WebLink
                                href="/account/wallet"
                                className={cx("inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-md font-semibold text-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover", focusRing)}
                            >
                                <Wallet02 className="size-5" aria-hidden="true" /> {punch ? "See your punches" : "Wallet"}
                            </WebLink>
                            {!cancelled && (
                                <Button size="md" color="plain-destructive" onPress={() => setOpen(true)} className={cx("@tablet:ml-auto", btn)}>
                                    Cancel booking
                                </Button>
                            )}
                        </section>
                    </Panel>

                    <div className="flex flex-col gap-3 @tablet:flex-row">
                        <Button size="lg" color="outline" onPress={() => go("/account/activity")} className={cx("flex-1", btn)}>
                            View all bookings
                        </Button>
                        <Button size="lg" onPress={() => go("/activities")} className={cx("flex-1", btn)}>
                            Book another bay
                        </Button>
                    </div>
                </div>
            </WebPage>

            <WebDialog
                isOpen={open}
                onOpenChange={setOpen}
                size="sm"
                title="Cancel this booking?"
                description={`${bay.name} · ${fmtDay(r.date)} · ${reservationTime(r)}`}
                footer={
                    <>
                        <Button size="md" color="outline" onPress={() => setOpen(false)} className={btn}>
                            Keep booking
                        </Button>
                        <Button
                            size="md"
                            color="destructive"
                            onPress={() => {
                                pc.cancel(r.id);
                                setOpen(false);
                                scrollToTop();
                            }}
                            className={btn}
                        >
                            {punch && !early ? (many ? "Cancel and use punches" : "Cancel and use punch") : "Cancel booking"}
                        </Button>
                    </>
                }
            >
                {punch ? (
                    early ? (
                        <Notice tone="success" title={many ? "Your punches come back" : "Your punch comes back"} className="rounded-lg text-sm">
                            You're cancelling before the course's {hours}-hour window ({cutoff}), so {thePunch} {many ? "go" : "goes"} back on your {card?.name ?? "punch card"}
                            {item ? `. You'll have ${punchesLeft(item) + r.punches} of ${item.total} left.` : "."}
                        </Notice>
                    ) : (
                        <Notice tone="warning" title={many ? "Your punches will be used" : "Your punch will be used"} className="rounded-lg text-sm">
                            The course's {hours}-hour window ended {cutoff}. Cancelling now uses {thePunch}, the same as a no-show.
                        </Notice>
                    )
                ) : early ? (
                    <p className="text-md text-tertiary">
                        We'll refund {currency(paid)} to your {pay.brand} •••• {pay.last4}.
                    </p>
                ) : (
                    <p className="text-md text-tertiary">It's inside the course's {hours}-hour window, so the {currency(paid)} can't be refunded.</p>
                )}
            </WebDialog>
        </WebShell>
    );
};
