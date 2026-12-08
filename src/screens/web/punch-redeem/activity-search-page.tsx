/**
 * Activity search with punch prices (Reviews › Dec 2 – Redeem punch cards at checkout, MOB-228 #2–3).
 *
 * Simulator Bay results for Sun, Dec 13 at 6:00 PM by length. Each shows its price from `searchPrice`:
 * "$0" with the normal price struck and a punch Tag ("1 punch", the card named quietly); the normal
 * price with "Needs 2 punches · 1 left" when the covering line is short; or just the price. Picking one
 * opens the booking checkout. With the course flag off, plain prices.
 */
import { ArrowRight, Flag01, Monitor01, Stars02, Ticket01, Users01 } from "@untitledui/icons";
import { cx } from "@/utils/cx";
import { Tag } from "@/components/base/badge";
import { PageHeader, WebPage } from "@/components/web/web-layout";
import { WebLink } from "@/components/web/web-router";
import { cancelWindowHours } from "@/data/crane";
import type { GolferPunchCard } from "@/data/punch-card-use";
import { BAY, bayLine, REDEEM_CARDS, REDEEM_COPY, searchPrice } from "@/data/punch-redeem";
import { useWebSession, WebShell } from "../web-shell";
import { IMAGES } from "../events/events-data";
import { focusRing } from "../events/events-ui";
import { BAY_LENGTHS, bayPrice, bayWindow, dollars } from "./redeem-parts";

export const SIM_SEARCH_PATH = "/activities/simulator";
export const simBookPath = (minutes: number) => `${SIM_SEARCH_PATH}/book/${minutes}`;

export interface ActivitySearchPageProps {
    cards?: GolferPunchCard[];
    /** Course flag `course-punch-card-items`. Off: plain prices. */
    punchEnabled?: boolean;
}

const PriceState = ({ minutes, cards, punchEnabled }: { minutes: number; cards: GolferPunchCard[]; punchEnabled: boolean }) => {
    const price = bayPrice(minutes);
    const state = punchEnabled ? searchPrice(cards, BAY.id, minutes) : ({ kind: "pay" } as const);
    if (state.kind === "punch")
        return (
            <span className="flex shrink-0 flex-col items-end gap-1 text-right">
                <span className="flex items-baseline gap-1.5 tabular-nums">
                    <s className="text-xs text-quaternary">{dollars(price)}</s>
                    <span className="text-lg font-semibold text-primary">$0</span>
                </span>
                <Tag tone="brand" variant="soft" icon={Ticket01}>
                    {REDEEM_COPY.searchPunch(state.punches)}
                </Tag>
                <span className="text-xs text-tertiary">{state.card.name}</span>
            </span>
        );
    if (state.kind === "short")
        return (
            <span className="flex shrink-0 flex-col items-end gap-1 text-right">
                <span className="text-lg font-semibold text-primary tabular-nums">{dollars(price)}</span>
                <span className="text-xs font-medium text-warning-primary">{REDEEM_COPY.searchShort(state.need, state.left)}</span>
            </span>
        );
    return <span className="shrink-0 text-lg font-semibold text-primary tabular-nums">{dollars(price)}</span>;
};

export const ActivitySearchPage = ({ cards = REDEEM_CARDS, punchEnabled = true }: ActivitySearchPageProps) => {
    const { course } = useWebSession();
    // The day as the shared model words it (bayLine's detail), so search and checkout agree.
    const day = bayLine(60).detail.split(" · ")[0];
    return (
        <WebShell active="activities">
            <WebPage className="pb-10 @desktop:pb-20">
                <PageHeader eyebrow={course.name} title="Activities" subtitle={course.indoor ? "Indoor simulator bays, lessons and private parties — book online." : "Simulator bays, the range, lessons and more — book online."} />

                {/* Simulator intro (as on /activities) */}
                <div className="mt-7 grid grid-cols-1 overflow-hidden rounded-2xl bg-primary ring-1 ring-secondary ring-inset @tablet:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                    <div className="relative aspect-[16/9] bg-tertiary @tablet:aspect-auto">
                        <img src={IMAGES.simLounge} alt="Simulator lounge with four bays" className="absolute inset-0 size-full object-cover" />
                    </div>
                    <div className="flex flex-col justify-center gap-4 p-6 @desktop:p-8">
                        <div>
                            <h2 className="text-display-xs font-semibold tracking-[-0.3px] text-primary">Simulator bays</h2>
                            <p className="mt-1 text-md text-tertiary">Four indoor bays, open 10 AM – 10 PM every day. Play a world course, practice on the range, or bring friends for a night out.</p>
                        </div>
                        <ul className="grid grid-cols-1 gap-2.5 text-sm text-secondary @desktop:grid-cols-2">
                            {[
                                { icon: Monitor01, t: "TrackMan launch monitor & shot tracer" },
                                { icon: Flag01, t: "200+ courses and range games" },
                                { icon: Users01, t: "Up to 8 players per bay" },
                                { icon: Stars02, t: "Food & drinks served to your bay" },
                            ].map((f) => (
                                <li key={f.t} className="flex items-center gap-2.5">
                                    <f.icon className="size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                                    {f.t}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Results by length */}
                <section className="mt-8">
                    <h3 className="text-md font-semibold text-primary">
                        Duration{" "}
                        <span className="font-normal text-tertiary">
                            · {BAY.title}, {day} · {BAY.time}
                        </span>
                    </h3>
                    <ul className="mt-3 grid grid-cols-1 gap-2.5 @tablet:grid-cols-2">
                        {BAY_LENGTHS.map((l) => (
                            <li key={l.minutes}>
                                <WebLink
                                    href={simBookPath(l.minutes)}
                                    aria-label={`${BAY.title}, ${l.label}, ${bayWindow(l.minutes)}`}
                                    className={cx(
                                        "group flex items-center gap-4 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset transition duration-100 ease-linear hover:bg-primary_hover hover:ring-brand",
                                        focusRing,
                                    )}
                                >
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-md font-semibold text-primary">{l.label}</span>
                                        <span className="block text-sm text-tertiary tabular-nums">{bayWindow(l.minutes)}</span>
                                        <span className="mt-1 flex items-center gap-1 text-sm font-semibold text-brand-secondary">
                                            Book <ArrowRight className="size-4" aria-hidden="true" />
                                        </span>
                                    </span>
                                    <PriceState minutes={l.minutes} cards={cards} punchEnabled={punchEnabled} />
                                </WebLink>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-3 text-xs text-tertiary">Per bay, not per player · {REDEEM_COPY.freeCancel(cancelWindowHours(course))}</p>
                </section>
            </WebPage>
        </WebShell>
    );
};
