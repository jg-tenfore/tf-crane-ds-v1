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
import { BAYS, BAY_MAX_PLAYERS, BAY_TIMES, bayTimeTaken } from "@/data/activity-bookings";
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
    const [day, setDay] = useState(dayId(BAY.date));
    const [players, setPlayers] = useState("2");
    const [minutes, setMinutes] = useState<SearchLength>(initialMinutes);
    const [bay, setBay] = useState("Any bay");
    const [time, setTime] = useState(BAY.time);
    const times = BAY_TIMES.map((t) => ({ id: t, taken: t !== BAY.time && bayTimeTaken(day, bay, t) }));

    const states = Object.fromEntries(SEARCH_LENGTHS.map((m) => [m, punchEnabled ? searchPrice(cards, BAY.id, m) : undefined])) as Record<SearchLength, SearchPrice | undefined>;
    const chosen = states[minutes];

    return (
        <Screen
            nav={<NavigationBar backLabel="Home" onBack={stack.pop} title="Book a Bay" titleAlign="center" />}
            footer={
                <Button size="lg" fullWidth iconTrailing={ArrowRight} onPress={() => stack.push("redeem-checkout", { minutes })}>
                    {chosen?.kind === "punch" ? `Review · ${punchWord(chosen.punches)}` : `Review · ${price(BAY.prices[minutes])}`}
                </Button>
            }
        >
            <div className="space-y-6 pt-4">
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
                    <div className="px-gutter">
                        <RadioCardGroup
                            label="Length"
                            value={String(minutes)}
                            onChange={(v) => setMinutes(Number(v) as SearchLength)}
                            options={SEARCH_LENGTHS.map((m) => ({
                                id: String(m),
                                label: `${m} min`,
                                description: <OptionNote state={states[m]} />,
                                detail: <OptionPrice normal={BAY.prices[m]} state={states[m]} />,
                            }))}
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
                    <TimeGrid times={times} value={time} onChange={setTime} />
                </div>
            </div>
        </Screen>
    );
};
