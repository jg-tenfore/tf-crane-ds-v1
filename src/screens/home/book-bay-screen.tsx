import { useMemo, useState } from "react";
import type { Key } from "react-aria-components";
import { ToggleButton as AriaToggleButton, ToggleButtonGroup as AriaToggleButtonGroup } from "react-aria-components";
import { ArrowLeft, ArrowRight, CreditCard02, Lock01, Ticket01 } from "@untitledui/icons";
import { Button } from "@/components/base/button";
import { Card, IconTile } from "@/components/base/card";
import { SegmentedControl } from "@/components/base/segmented-control";
import { Screen } from "@/components/device/screen";
import { Notice } from "@/components/feedback/notice";
import { ChoiceChips } from "@/components/forms/choice";
import { KeyValueRow } from "@/components/lists/list";
import { DateStrip, buildDays } from "@/components/navigation/date-strip";
import { NavigationBar } from "@/components/navigation/navigation-bar";
import { BottomSheet } from "@/components/overlays/bottom-sheet";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { useStack } from "@/components/prototype/stack-navigator";
import {
    APP_PAY_CARD,
    BAYS,
    BAY_DURATIONS,
    BAY_MAX_PLAYERS,
    BAY_TIMES,
    bayPrice,
    bayTimeTaken,
    dayLabel,
    durationLabel,
    longDayLabel,
    startsAt,
    timeRange,
} from "@/data/activity-bookings";
import { TODAY, currency, type Booking } from "@/data/crane";
import { punchForActivity, punchesForActivity, punchesLeft, type GolferPunchCard } from "@/data/punch-card-use";
import { CancelPolicyNotice } from "@/screens/bookings/bay-reservation-screens";
import { useBookings } from "@/screens/bookings/bookings-store";
import { useCourse } from "@/screens/chrome/course-context";
import { useGolferPunchCards } from "@/screens/profile/punch-cards-store";
import { useAppCart } from "./app-cart-store";

const Label = ({ children, detail }: { children: string; detail?: string }) => (
    <div className="mb-2 flex items-baseline justify-between px-gutter">
        <span className="text-ios-headline text-primary">{children}</span>
        {detail && <span className="text-ios-footnote text-tertiary">{detail}</span>}
    </div>
);

/** Start times in a 4-column grid; taken times are disabled. */
const TimeGrid = ({ times, value, onChange }: { times: { id: string; taken: boolean }[]; value: string; onChange: (t: string) => void }) => (
    <AriaToggleButtonGroup
        aria-label="Start time"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={value ? [value] : []}
        onSelectionChange={(keys: Set<Key>) => {
            const [k] = keys;
            if (k != null) onChange(String(k));
        }}
        className="grid grid-cols-4 gap-2 px-gutter"
    >
        {times.map((t) => (
            <AriaToggleButton
                key={t.id}
                id={t.id}
                isDisabled={t.taken}
                className="press-scale flex h-[44px] cursor-pointer items-center justify-center rounded-ios-control bg-primary text-ios-subheadline font-semibold text-primary shadow-ios-card ring-1 ring-secondary/70 outline-none tabular-nums focus-visible:ring-4 focus-visible:ring-brand-300/60 disabled:cursor-not-allowed disabled:bg-transparent disabled:text-quaternary disabled:line-through disabled:shadow-none data-[selected]:bg-brand-solid data-[selected]:text-white data-[selected]:ring-0"
            >
                {t.id.replace(" PM", "")}
            </AriaToggleButton>
        ))}
    </AriaToggleButtonGroup>
);

/** Top panel: the golfer's activity punches as dots, and the reservations already holding one. */
const PunchPanel = ({ cards, pending, onBuy }: { cards: GolferPunchCard[]; pending: number; onBuy: () => void }) => {
    const match = punchForActivity(cards);
    const { bookings } = useBookings();
    if (!match) return null;
    const left = punchesLeft(match.item);
    const holding = bookings.filter((b) => b.status === "upcoming" && (b.activity?.punches ?? 0) > 0);

    return (
        <div className="px-gutter">
            <Card className="space-y-3">
                <div className="flex items-start gap-3">
                    <IconTile icon={Ticket01} shape="circle" />
                    <div className="min-w-0 flex-1">
                        <div className="text-ios-headline text-primary">{match.card.name}</div>
                        <div className="text-ios-footnote text-tertiary">Any activity · 1 punch per reservation</div>
                    </div>
                    {left === 0 && <span className="text-ios-subheadline font-semibold text-error-primary">None left</span>}
                </div>
                <PunchDots item={match.item} pending={pending} />
                {holding.length > 0 && (
                    <div className="border-t border-secondary pt-2.5">
                        <div className="text-ios-footnote font-semibold tracking-[0.06em] text-tertiary uppercase">Holding a punch</div>
                        <ul className="mt-1 space-y-0.5">
                            {holding.map((b) => (
                                <li key={b.id} className="flex justify-between text-ios-subheadline text-secondary">
                                    <span>
                                        {dayLabel(b.date)} · {b.time}
                                    </span>
                                    <span className="text-tertiary">{b.activity?.bay}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                {left === 0 && (
                    <div className="space-y-2 border-t border-secondary pt-3">
                        <Notice tone="warning">No punches left. You'll pay for this booking instead.</Notice>
                        <Button color="tinted" size="md" fullWidth iconLeading={Ticket01} onPress={onBuy}>
                            Buy more punches
                        </Button>
                    </div>
                )}
            </Card>
        </div>
    );
};

export interface BookBayScreenProps {
    /** Override the golfer's cards (stories: none left). Defaults to the prototype's cards. */
    cards?: GolferPunchCard[];
    initialDuration?: (typeof BAY_DURATIONS)[number];
    /** Open the review sheet straight away (stories / deep links). */
    initialReview?: boolean;
}

/**
 * Book a Bay — simulator bays from Home › Activities: date, players, length, bay and start time.
 * One punch holds the reservation, whatever its length; with none left the bay is paid for.
 */
export const BookBayScreen = ({ cards: cardsProp, initialDuration = 60, initialReview = false }: BookBayScreenProps) => {
    const stack = useStack();
    const store = useGolferPunchCards();
    const cart = useAppCart();
    const { addBooking } = useBookings();
    const { course } = useCourse();
    const cards = cardsProp ?? store.cards;
    const days = useMemo(() => buildDays(TODAY), []);
    const [day, setDay] = useState(days[1].id);
    const [players, setPlayers] = useState("2");
    const [minutes, setMinutes] = useState<number>(initialDuration);
    const [bay, setBay] = useState("Any bay");
    const times = BAY_TIMES.map((t) => ({ id: t, taken: bayTimeTaken(day, bay, t) }));
    // Until the golfer picks, suggest the first open time from 6:00 PM.
    const [time, setTime] = useState<string | null>(null);
    const chosen = time ? (times.find((t) => t.id === time && !t.taken)?.id ?? "") : ([...times.slice(6), ...times].find((t) => !t.taken)?.id ?? "");
    const [review, setReview] = useState(initialReview);
    const [reserving, setReserving] = useState(false);

    const match = punchForActivity(cards);
    const left = match ? punchesLeft(match.item) : 0;
    const need = match ? punchesForActivity(match.item, minutes) : 0;
    const usePunch = !!match && left >= need;
    const price = bayPrice(minutes);
    const date = new Date(`${day}T12:00:00`);
    const assignedBay = bay === "Any bay" ? (BAYS.find((b) => !bayTimeTaken(day, b, chosen)) ?? "Bay 1") : bay;

    const buy = () => {
        setReview(false);
        cart.add("punch-sim-8");
        stack.push("cart");
    };

    const reserve = () => {
        setReserving(true);
        window.setTimeout(() => {
            if (usePunch && match) store.hold(match.item.id, need);
            const booking = addBooking({
                course,
                date,
                time: chosen,
                players: Number(players),
                holes: 18,
                status: "upcoming",
                activity: {
                    name: "Simulator Bay",
                    bay: assignedBay,
                    minutes,
                    punches: usePunch ? need : 0,
                    cardName: usePunch ? match?.card.name : undefined,
                    paid: usePunch ? undefined : price,
                },
            });
            setReserving(false);
            setReview(false);
            stack.replace("bay-booked", { id: booking.id, booking });
        }, 900);
    };

    const draft: Booking = {
        id: "draft",
        course,
        date,
        time: chosen || "6:00 PM",
        players: Number(players),
        holes: 18,
        status: "upcoming",
        activity: { name: "Simulator Bay", bay: assignedBay, minutes, punches: usePunch ? need : 0, paid: usePunch ? undefined : price },
    };
    const start = startsAt(draft);

    return (
        <Screen
            nav={<NavigationBar backLabel="Home" onBack={stack.pop} title="Book a Bay" />}
            footer={
                <Button size="lg" fullWidth iconTrailing={ArrowRight} isDisabled={!chosen} onPress={() => setReview(true)}>
                    {usePunch ? `Review · ${need} ${need === 1 ? "punch" : "punches"}` : `Review · ${currency(price)}`}
                </Button>
            }
        >
            <div className="space-y-6 pt-4">
                <PunchPanel cards={cards} pending={usePunch ? need : 0} onBuy={buy} />

                <div>
                    <Label>Date</Label>
                    <DateStrip days={days} selectedId={day} onChange={setDay} className="py-0.5" />
                </div>

                <div>
                    <Label detail={`Up to ${BAY_MAX_PLAYERS} per bay`}>Players</Label>
                    <ChoiceChips
                        aria-label="Number of players"
                        value={players}
                        onChange={setPlayers}
                        options={Array.from({ length: BAY_MAX_PLAYERS }, (_, i) => ({ id: String(i + 1), label: i + 1 }))}
                        className="px-gutter"
                    />
                </div>

                <div>
                    <Label detail={usePunch ? "1 punch, any length" : currency(price)}>Length</Label>
                    <div className="px-gutter">
                        <SegmentedControl
                            aria-label="Length"
                            variant="brand"
                            value={String(minutes)}
                            onChange={(v) => setMinutes(Number(v))}
                            options={BAY_DURATIONS.map((m) => ({ id: String(m), label: durationLabel(m) }))}
                        />
                    </div>
                </div>

                <div>
                    <Label>Bay</Label>
                    <div className="px-gutter">
                        <SegmentedControl aria-label="Bay" value={bay} onChange={setBay} options={["Any bay", ...BAYS].map((b) => ({ id: b, label: b }))} />
                    </div>
                </div>

                <div>
                    <Label detail="PM">Start time</Label>
                    <TimeGrid times={times} value={chosen} onChange={setTime} />
                </div>
            </div>

            <BottomSheet
                isOpen={review}
                onOpenChange={(o) => !reserving && setReview(o)}
                title="Review booking"
                detent="large"
                footer={
                    <div className="flex gap-3">
                        <Button color="outline-brand" size="lg" iconLeading={ArrowLeft} onPress={() => setReview(false)} isDisabled={reserving} className="w-[110px]">
                            Back
                        </Button>
                        <Button size="lg" fullWidth iconLeading={usePunch ? Ticket01 : Lock01} isLoading={reserving} onPress={reserve} className="flex-1">
                            {usePunch ? "Reserve" : `Pay ${currency(price)}`}
                        </Button>
                    </div>
                }
            >
                <div className="space-y-4 px-5 pt-4 pb-5">
                    <div className="rounded-ios-control bg-secondary px-4 py-1">
                        <KeyValueRow label="Bay" value={`Simulator ${assignedBay}`} />
                        <KeyValueRow label="Date" value={longDayLabel(start)} />
                        <KeyValueRow label="Time" value={timeRange(start, minutes)} />
                        <KeyValueRow label="Players" value={players} />
                    </div>

                    {usePunch && match ? (
                        <div className="space-y-2">
                            <div className="flex items-center gap-3 rounded-ios-control bg-brand-primary_alt px-4 py-3">
                                <Ticket01 className="size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                                <div className="min-w-0 flex-1">
                                    <div className="text-ios-headline text-primary">
                                        Uses {need} {need === 1 ? "punch" : "punches"}
                                    </div>
                                    <div className="text-ios-footnote text-secondary">
                                        {match.card.name}. Held now, used when you play. {left - need} of {match.item.total} left after.
                                    </div>
                                </div>
                                <div className="text-right tabular-nums">
                                    <div className="text-ios-footnote text-quaternary line-through">{currency(price)}</div>
                                    <div className="text-ios-headline text-brand-secondary">{currency(0)}</div>
                                </div>
                            </div>
                            {minutes > 60 && <p className="px-1 text-ios-footnote text-tertiary">{durationLabel(minutes)} still uses 1 punch. 1 punch covers 1 reservation, any length.</p>}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {match && <Notice tone="warning">No punches left on {match.card.name}. You'll pay for this one.</Notice>}
                            <div className="flex items-center gap-3 rounded-ios-control bg-secondary px-4 py-3">
                                <CreditCard02 className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                                <div className="min-w-0 flex-1">
                                    <div className="text-ios-headline text-primary">
                                        {APP_PAY_CARD.brand} •••• {APP_PAY_CARD.last4}
                                    </div>
                                    <div className="text-ios-footnote text-tertiary">{durationLabel(minutes)} bay</div>
                                </div>
                                <div className="text-ios-headline text-primary tabular-nums">{currency(price)}</div>
                            </div>
                            {match && (
                                <Button color="plain" size="sm" iconLeading={Ticket01} onPress={buy}>
                                    Buy more punches
                                </Button>
                            )}
                        </div>
                    )}

                    <CancelPolicyNotice booking={draft} />
                </div>
            </BottomSheet>
        </Screen>
    );
};
