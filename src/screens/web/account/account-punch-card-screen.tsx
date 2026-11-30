import { ArrowLeft, ChevronRight, Ticket01 } from "@untitledui/icons";
import { ProgressBar } from "@/components/base/progress-bar";
import { matchPath, useWebRouter, WebLink } from "@/components/web/web-router";
import { formatDate } from "@/data/crane";
import { punchesLeft, punchHistoryFor, punchWhere, type GolferPunchCard, type PunchActivity, type PunchItem } from "@/data/punch-card-use";
import { hasOrder } from "@/screens/web/checkout/orders";
import { HeldBookings, PunchDots, reservationPath } from "@/screens/web/events/activity-punch-ui";
import { usePunchCards } from "@/screens/web/punch-cards-store";
import { RegisterCodeFull } from "@/screens/web/punch-code-ui";
import { cx } from "@/utils/cx";
import { AccountLayout } from "./account-layout";
import { AccountPanel, AccountTitle, EmptyBlock, LinkButton, Pill } from "./account-ui";

/** The card's page in the account: Wallet › a punch card. */
export const punchCardPath = (cardId: string) => `/account/wallet/punch-cards/${cardId}`;

const focusRing = "outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60";

/** "5 used · 1 held · 2 left", numbers in primary. */
const Counts = ({ item }: { item: PunchItem }) => {
    const held = item.held ?? 0;
    const n = (v: number, w: string) => (
        <span>
            <span className="font-semibold text-primary tabular-nums">{v}</span> {w}
        </span>
    );
    return (
        <p className="flex flex-wrap gap-x-1.5 text-sm text-tertiary">
            {n(item.used, "used")}
            {held > 0 && <>· {n(held, "held")}</>}· {n(punchesLeft(item), "left")}
        </p>
    );
};

/** One item on the card: what's left, as dots (activity) or a meter, and the count line. */
const ItemRow = ({ item }: { item: PunchItem }) => {
    const { reservations } = usePunchCards();
    return (
        <li className="flex flex-col gap-2.5 px-5 py-4">
            <div className="flex items-baseline justify-between gap-3">
                <p className="text-md font-semibold text-primary">{item.label}</p>
                <p className="text-sm text-tertiary">
                    <span className="text-lg font-semibold text-primary tabular-nums">{punchesLeft(item)}</span> of {item.total} left
                </p>
            </div>
            {item.kind === "activity" ? (
                <>
                    <PunchDots item={item} />
                    <HeldBookings reservations={reservations.filter((r) => r.itemId === item.id)} />
                </>
            ) : (
                <>
                    <ProgressBar aria-label={`${item.used + (item.held ?? 0)} of ${item.total} used`} value={item.used + (item.held ?? 0)} max={item.total} />
                    <Counts item={item} />
                </>
            )}
        </li>
    );
};

/** The −1 / +1 chip on a history line. */
const Chip = ({ h }: { h: PunchActivity }) => {
    if (h.kind === "bought") return <Pill tone="success">New card</Pill>;
    if (h.kind === "returned") return <Pill tone="success">+{Math.abs(h.punches)}</Pill>;
    if (h.kind === "held") return <Pill tone="warning">−{h.punches} held</Pill>;
    return <Pill tone="gray">{h.punches > 0 ? `−${h.punches}` : "Held punch used"}</Pill>;
};

const monthKey = (d: Date) => d.toLocaleDateString("en-US", { month: "long", year: "numeric" });

const HistoryRow = ({ h, card }: { h: PunchActivity; card: GolferPunchCard }) => {
    const { reservationById } = usePunchCards();
    const item = card.items.find((i) => i.id === h.itemId);
    const booking = h.ref?.startsWith("SIM-") ? reservationById(h.ref) : undefined;
    const href = booking ? reservationPath(booking.id) : h.ref && hasOrder(h.ref) ? `/order/${h.ref}` : null;
    // A bay booking's ref is a reservation, not an order.
    const where = h.ref?.startsWith("SIM-") ? `Online reservation ${h.ref}` : punchWhere(h);
    return (
        <li className="flex items-start gap-4 px-5 py-4">
            <span className="flex w-11 shrink-0 flex-col items-center rounded-lg bg-secondary py-1.5 ring-1 ring-secondary ring-inset">
                <span className="caps text-[10px] tracking-[1.5px] text-tertiary">{h.date.toLocaleDateString("en-US", { month: "short" })}</span>
                <span className="text-lg leading-6 font-semibold text-primary tabular-nums">{h.date.getDate()}</span>
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-md font-semibold text-primary">{h.title}</p>
                <p className="text-sm text-tertiary">{h.detail}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-quaternary">
                    {where}
                    {href && (
                        <WebLink href={href} className={cx("inline-flex items-center gap-0.5 rounded text-sm font-semibold text-brand-secondary hover:underline", focusRing)}>
                            {booking ? "View booking" : "View order"} <ChevronRight className="size-4" aria-hidden="true" />
                        </WebLink>
                    )}
                </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
                <Chip h={h} />
                {h.leftAfter != null && item && (
                    <span className="text-xs text-tertiary tabular-nums">
                        {h.leftAfter} of {item.total} left after
                    </span>
                )}
            </div>
        </li>
    );
};

/**
 * A punch card (Nov 30 follow-up): what's left on each item, the card's code to use at the
 * register, and its history by month, newest first, with this session's orders and bookings on top.
 * Opened from the Wallet's punch card tiles at /account/wallet/punch-cards/:id.
 */
export const AccountPunchCardScreen = ({ cardId }: { cardId?: string }) => {
    const { path } = useWebRouter();
    const { cards, history } = usePunchCards();
    const id = cardId ?? matchPath("/account/wallet/punch-cards/:id", path.split("?")[0])?.id;
    const card = cards.find((c) => c.id === id);

    const back = (
        <WebLink href="/account/wallet" className={cx("inline-flex items-center gap-1.5 self-start rounded text-sm font-semibold text-brand-secondary hover:underline", focusRing)}>
            <ArrowLeft className="size-4" aria-hidden="true" /> Wallet
        </WebLink>
    );

    if (!card) {
        return (
            <AccountLayout active="wallet">
                <div className="flex flex-col gap-4">
                    {back}
                    <AccountPanel>
                        <EmptyBlock icon={Ticket01} title="We couldn't find that punch card" description="Your cards are in your wallet." action={<LinkButton href="/account/wallet">Go to Wallet</LinkButton>} />
                    </AccountPanel>
                </div>
            </AccountLayout>
        );
    }

    const lines = punchHistoryFor(card.id, history);
    const months = [...new Set(lines.map((h) => monthKey(h.date)))];

    return (
        <AccountLayout active="wallet">
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                    {back}
                    <AccountTitle title={card.name} subtitle={`Punch Card #${card.number} · Expires ${formatDate(card.expires)}`} />
                </div>

                <div className="grid grid-cols-1 gap-6 @desktop:grid-cols-[minmax(0,1fr)_340px]">
                    <AccountPanel title="What's left" flush>
                        <ul className="divide-y divide-secondary">
                            {card.items.map((i) => (
                                <ItemRow key={i.id} item={i} />
                            ))}
                        </ul>
                    </AccountPanel>

                    <AccountPanel title="Use at the register" flush className="@desktop:row-span-2 @desktop:self-start">
                        <div className="p-4">
                        <RegisterCodeFull
                            card={card}
                            caption="The Pro Shop can scan it or key it in: to check in for a tee time, pick up a range bucket at the counter, or start a simulator bay. It works printed or as a screenshot."
                        />
                        </div>
                    </AccountPanel>

                    <AccountPanel title="History" flush>
                        {months.map((m) => (
                            <section key={m} aria-label={m}>
                                <h4 className="caps border-y border-secondary bg-secondary px-5 py-2 text-[11px] text-quaternary first:border-t-0">{m}</h4>
                                <ul className="divide-y divide-secondary">
                                    {lines
                                        .filter((h) => monthKey(h.date) === m)
                                        .map((h) => (
                                            <HistoryRow key={h.id} h={h} card={card} />
                                        ))}
                                </ul>
                            </section>
                        ))}
                    </AccountPanel>
                </div>
            </div>
        </AccountLayout>
    );
};
