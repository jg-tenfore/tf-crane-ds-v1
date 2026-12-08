import { useMemo, useState } from "react";
import type { Key } from "react-aria-components";
import { ToggleButton as AriaToggleButton, ToggleButtonGroup as AriaToggleButtonGroup } from "react-aria-components";
import { ArrowRight, Ticket01 } from "@untitledui/icons";
import { Tag } from "@/components/base/badge";
import { Button } from "@/components/base/button";
import { SegmentedControl } from "@/components/base/segmented-control";
import { Screen } from "@/components/device/screen";
import { ChoiceChips, RadioCardGroup } from "@/components/forms/choice";
import { DateStrip, buildDays } from "@/components/navigation/date-strip";
import { NavigationBar } from "@/components/navigation/navigation-bar";
import { useStack } from "@/components/prototype/stack-navigator";
import { BAYS, BAY_MAX_PLAYERS, BAY_TIMES, bayFits, bayHasTime } from "@/data/activity-bookings";
import type { GolferPunchCard } from "@/data/punch-card-use";
import { BAY, REDEEM_CARDS, REDEEM_COPY, punchWord, searchPrice, type SearchPrice } from "@/data/punch-redeem";

/** The lengths a bay can be booked for in the Dec 2 scenario (BAY.prices). */
export const SEARCH_LENGTHS = [60, 90] as const;
export type SearchLength = (typeof SEARCH_LENGTHS)[number];

/** Search prices are whole dollars: "$0", "$60". */
const price = (n: number) => `$${n}`;

const dayId = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Book a Bay's section label (book-bay-screen.tsx). */
const Label = ({ children, detail }: { children: string; detail?: string }) => (
    <div className="mb-2 flex items-baseline justify-between px-gutter">
        <span className="text-ios-headline text-primary">{children}</span>
        {detail && <span className="text-ios-footnote text-tertiary">{detail}</span>}
    </div>
);

/** Book a Bay's start-time grid (book-bay-screen.tsx). */
const TimeGrid = ({ times, value, onChange }: { times: { id: string; taken: boolean }[]; value: string | null; onChange: (t: string) => void }) => (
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

/** Right column of a length option: the struck normal price over "$0" (the cart's LinePrice), or just the price. */
const OptionPrice = ({ normal, state }: { normal: number; state?: SearchPrice }) =>
    state?.kind === "punch" ? (
        <span className="flex flex-col items-end">
            <span className="text-ios-footnote font-normal text-quaternary line-through">{price(normal)}</span>
            <span className="text-ios-headline text-brand-secondary">{price(0)}</span>
        </span>
    ) : (
        <span className="text-ios-headline text-primary">{price(normal)}</span>
    );

/** Under a length option: the punch Tag and the card, or "Needs 2 punches · 1 left". */
const OptionNote = ({ state }: { state?: SearchPrice }) => {
    if (state?.kind === "punch")
        return (
            <span className="mt-1 flex flex-col items-start gap-1">
                <Tag tone="brand" variant="soft" icon={Ticket01}>
                    {REDEEM_COPY.searchPunch(state.punches)}
                </Tag>
                <span>{state.card.name}</span>
            </span>
        );
    if (state?.kind === "short") return <span>{REDEEM_COPY.searchShort(state.need, state.left)}</span>;
    return null;
};

/** What's still open for a pick. */
const ANY_BAY = "Any bay";
const lengthOpen = (day: string, m: number) => bayHasTime(day, ANY_BAY, m);
const dayOpen = (day: string) => SEARCH_LENGTHS.some((m) => lengthOpen(day, m));

interface Pick {
    day: string;
    minutes: SearchLength;
    bay: string;
    /** Null when the last pick made the start time unavailable. */
    time: string | null;
}

/**
 * After each pick, the later choices must still be open: a length that's booked up moves to the first
 * open one, a bay with no time moves to "Any bay", and a start time that no longer fits is cleared.
 */
const settle = (p: Pick): Pick => {
    const minutes = lengthOpen(p.day, p.minutes) ? p.minutes : (SEARCH_LENGTHS.find((m) => lengthOpen(p.day, m)) ?? p.minutes);
    const bay = bayHasTime(p.day, p.bay, minutes) ? p.bay : ANY_BAY;
    const time = p.time && bayFits(p.day, bay, p.time, minutes) ? p.time : null;
    return { day: p.day, minutes, bay, time };
};

export interface ActivitySearchScreenProps {
    /** The golfer's punch cards (REDEEM_CARDS, or REDEEM_CARDS_SHORT for "not enough"). */
    cards?: GolferPunchCard[];
    /** Course flag `course-punch-card-items`. Off: plain prices. */
    punchEnabled?: boolean;
    initialMinutes?: SearchLength;
}

/**
 * Book a Bay for Sun, Dec 13 (Reviews › Dec 2; MOB-227 #3): the same date, players, bay and start time,
 * with each length showing what it costs today. A length a card covers is "$0" with the normal price
 * struck and "1 punch" / "2 punches"; a covering card without enough shows "Needs 2 punches · 1 left".
 * Review opens the checkout (`redeem-checkout`, with `minutes`).
 */
export const ActivitySearchScreen = ({ cards = REDEEM_CARDS, punchEnabled = true, initialMinutes = 90 }: ActivitySearchScreenProps) => {
    const stack = useStack();
    const days = useMemo(() => buildDays(new Date(BAY.date.getFullYear(), BAY.date.getMonth(), BAY.date.getDate() - 5)), []);
    const [pick, setPick] = useState<Pick>(() => settle({ day: dayId(BAY.date), minutes: initialMinutes, bay: ANY_BAY, time: BAY.time }));
    const [players, setPlayers] = useState("2");
    const { day, minutes, bay, time } = pick;
    const choose = (next: Partial<Pick>) => setPick((p) => settle({ ...p, ...next }));

    const stripDays = days.map((d) => ({ ...d, isDisabled: !dayOpen(d.id) }));
    const times = BAY_TIMES.map((t) => ({ id: t, taken: !bayFits(day, bay, t, minutes) }));
    const openTimes = times.filter((t) => !t.taken).length;

    const states = Object.fromEntries(SEARCH_LENGTHS.map((m) => [m, punchEnabled ? searchPrice(cards, BAY.id, m) : undefined])) as Record<SearchLength, SearchPrice | undefined>;
    const chosen = states[minutes];

    return (
        <Screen
            nav={<NavigationBar backLabel="Home" onBack={stack.pop} title="Book a Bay" titleAlign="center" />}
            footer={
                <Button size="lg" fullWidth iconTrailing={ArrowRight} isDisabled={!time} onPress={() => stack.push("redeem-checkout", { minutes })}>
                    {!time ? "Pick a start time" : chosen?.kind === "punch" ? `Review · ${punchWord(chosen.punches)}` : `Review · ${price(BAY.prices[minutes])}`}
                </Button>
            }
        >
            <div className="space-y-6 pt-4">
                <div>
                    <Label>Date</Label>
                    <DateStrip days={stripDays} selectedId={day} onChange={(d) => choose({ day: d })} className="py-0.5" />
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
                    <div className="px-gutter">
                        <RadioCardGroup
                            label="Length"
                            value={String(minutes)}
                            onChange={(v) => choose({ minutes: Number(v) as SearchLength })}
                            options={SEARCH_LENGTHS.map((m) => {
                                const open = lengthOpen(day, m);
                                return {
                                    id: String(m),
                                    label: `${m} min`,
                                    isDisabled: !open,
                                    description: open ? <OptionNote state={states[m]} /> : "Booked up this day",
                                    detail: <OptionPrice normal={BAY.prices[m]} state={open ? states[m] : undefined} />,
                                };
                            })}
                        />
                    </div>
                </div>

                <div>
                    <Label>Bay</Label>
                    <div className="px-gutter">
                        <SegmentedControl
                            aria-label="Bay"
                            value={bay}
                            onChange={(b) => choose({ bay: b })}
                            options={[ANY_BAY, ...BAYS].map((b) => ({ id: b, label: b, isDisabled: !bayHasTime(day, b, minutes) }))}
                        />
                    </div>
                </div>

                <div>
                    <Label detail={`PM · ${openTimes} open`}>Start time</Label>
                    <TimeGrid times={times} value={time} onChange={(t) => choose({ time: t })} />
                </div>
            </div>
        </Screen>
    );
};
