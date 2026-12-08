import { useState, type FC } from "react";
import { Button as AriaButton } from "react-aria-components";
import { Calendar, ChevronRight, Flag01, Maximize01, RefreshCcw01, ShoppingBag01, Ticket01, Wallet02 } from "@untitledui/icons";
import { Tag } from "@/components/base/badge";
import { Button } from "@/components/base/button";
import { Card, IconTile } from "@/components/base/card";
import { Screen } from "@/components/device/screen";
import { useToast } from "@/components/feedback/toast";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { PunchCodeSheet, PunchScanCodes } from "@/components/punch-cards/punch-code";
import { useStack } from "@/components/prototype/stack-navigator";
import { formatDate, walletStatus } from "@/data/crane";
import { activityPunchRule, GOLFER_PUNCH_CARDS, punchHistoryFor, punchWhere, punchesLeft, type GolferPunchCard, type PunchActivity, type PunchActivityKind } from "@/data/punch-card-use";
import { STORE_ITEMS } from "@/data/activity-bookings";
import { orderByNumber, type OrderResult } from "@/screens/home/cart-screen";
import { OrderCompleteScreen } from "@/screens/home/order-complete-screen";
import { GroupLabel } from "./gift-card-parts";
import { ProfileNav } from "./profile-shared";
import { useGolferPunchCards } from "./punch-cards-store";
import { WalletStatusBadge } from "./wallet-cards";

const KIND_ICON: Record<PunchActivityKind, FC<{ className?: string }>> = {
    bought: ShoppingBag01,
    used: Ticket01,
    redeemed: Flag01,
    held: Calendar,
    returned: RefreshCcw01,
};

/** −1 when a punch was taken, +1 when one came back, "New" when the card was bought. */
const Chip = ({ h }: { h: PunchActivity }) => {
    if (h.kind === "bought") return <Tag tone="brand" variant="soft">New</Tag>;
    if (h.punches < 0) return <Tag tone="success" variant="soft">+{-h.punches}</Tag>;
    if (h.punches > 0) return <Tag tone="gray" variant="soft">−{h.punches}</Tag>;
    return <Tag tone="gray" variant="soft">Used</Tag>;
};

const monthLabel = (d: Date) => d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
const shortDate = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** Where a history line opens: a bay reservation (`b-…`) or an order receipt (`SG-…`). */
const target = (h: PunchActivity) => (h.ref?.startsWith("b-") ? { name: "bay-details", id: h.ref } : h.ref?.startsWith("SG-") && h.kind !== "bought" ? { name: "punch-receipt", id: h.ref } : undefined);

const HistoryRow = ({ h, card }: { h: PunchActivity; card: GolferPunchCard }) => {
    const stack = useStack();
    const item = card.items.find((i) => i.id === h.itemId);
    const Icon = KIND_ICON[h.kind];
    const to = target(h);
    const body = (
        <>
            <IconTile icon={Icon} size="sm" shape="circle" tone={h.kind === "returned" || h.kind === "bought" ? "brand" : "gray"} className="mt-0.5" />
            <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-ios-headline text-primary">{h.title}</span>
                    <span className="shrink-0 text-ios-footnote text-tertiary">{shortDate(h.date)}</span>
                </span>
                <span className="block text-ios-footnote text-tertiary">{h.detail}</span>
                <span className="mt-1 flex items-center gap-2">
                    <Chip h={h} />
                    <span className="truncate text-ios-footnote text-secondary">
                        {punchWhere(h)}
                        {item && h.leftAfter != null && (
                            <>
                                {" · "}
                                <span className="font-semibold text-primary tabular-nums">
                                    {h.leftAfter} of {item.total}
                                </span>{" "}
                                left
                            </>
                        )}
                    </span>
                </span>
            </span>
            {to && <ChevronRight className="size-5 shrink-0 self-center text-fg-quaternary" aria-hidden="true" />}
        </>
    );
    const cls = "flex w-full gap-3 px-4 py-3 text-left";
    return to ? (
        <AriaButton
            onPress={() => stack.push(to.name, { id: to.id })}
            className={`${cls} cursor-pointer outline-none transition duration-100 ease-linear data-[focus-visible]:bg-primary_hover data-[pressed]:bg-primary_hover`}
        >
            {body}
        </AriaButton>
    ) : (
        <div className={cls}>{body}</div>
    );
};

export interface PunchCardDetailScreenProps {
    /** Route param: the card's id (`#/profile/punch-cards/punch-card:pc-golf-range`). A `-code` suffix opens Show code. */
    id?: string;
    /** Open the full-screen code (stories). */
    initialShowCode?: boolean;
}

/**
 * Punch Card — the card, what's left on each item, its fixed register code (barcode and digits) for
 * the Pro Shop, and its history by month. Activity in the prototype (an order with a punch, a bay held
 * or cancelled) appears at the top.
 */
export const PunchCardDetailScreen = ({ id = "pc-golf-range", initialShowCode }: PunchCardDetailScreenProps) => {
    const { cards, history } = useGolferPunchCards();
    const toast = useToast();
    const showFromId = id.endsWith("-code");
    const cardId = showFromId ? id.slice(0, -5) : id;
    const card = cards.find((c) => c.id === cardId) ?? GOLFER_PUNCH_CARDS.find((c) => c.id === cardId) ?? cards[0];
    const [showCode, setShowCode] = useState(initialShowCode ?? showFromId);
    const lines = punchHistoryFor(card.id, history);
    const months = [...new Set(lines.map((h) => monthLabel(h.date)))];
    const remaining = card.items.some((i) => punchesLeft(i) > 0 || (i.held ?? 0) > 0);
    const status = walletStatus({ expires: card.expires, used: remaining ? 0 : 1, total: 1 });

    return (
        <Screen nav={<ProfileNav title="Punch Card" backIconOnly />}>
            <div className="flex flex-col gap-5 px-gutter pt-4">
                <Card padding="none">
                    <div className="flex items-start gap-3 px-4 pt-3.5 pb-3">
                        <IconTile icon={Ticket01} shape="circle" />
                        <div className="min-w-0 flex-1">
                            <h2 className="text-ios-title3 text-primary">{card.name}</h2>
                            <p className="text-ios-footnote text-tertiary">
                                #{card.number} · Expires {formatDate(card.expires)}
                            </p>
                        </div>
                        <WalletStatusBadge status={status} />
                    </div>
                    <div className="flex flex-col gap-4 border-t border-secondary px-4 pt-3.5 pb-4">
                        {card.items.map((i) => (
                            <div key={i.id} className="flex flex-col gap-2">
                                <div className="flex items-baseline justify-between gap-3">
                                    <span className="text-ios-body text-primary">{i.label}</span>
                                    <span className="text-ios-subheadline text-tertiary tabular-nums">
                                        <span className="font-semibold text-primary">{punchesLeft(i)}</span> of {i.total} left
                                    </span>
                                </div>
                                <PunchDots item={i} size="sm" />
                                {i.kind === "activity" && <p className="text-ios-footnote text-tertiary">{activityPunchRule(i)}.</p>}
                            </div>
                        ))}
                    </div>
                </Card>

                <div className="flex flex-col gap-2">
                    <GroupLabel>Use at the register</GroupLabel>
                    <PunchScanCodes card={card} />
                    <p className="px-1 text-ios-footnote text-tertiary">
                        The Pro Shop scans it or keys in the code: tee-time check-in, a range bucket at the counter, or a bay. It works printed or as a screenshot too.
                    </p>
                    <div className="mt-1 flex flex-col gap-2.5">
                        <Button color="tinted" size="lg" fullWidth iconLeading={Maximize01} onPress={() => setShowCode(true)}>
                            Show code
                        </Button>
                        <Button color="black" size="lg" fullWidth iconLeading={Wallet02} onPress={() => toast.show({ title: "Punch card added to Apple Wallet", icon: Wallet02 })}>
                            Add to Apple Wallet
                        </Button>
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <GroupLabel>History</GroupLabel>
                    {months.map((m) => (
                        <section key={m} className="flex flex-col gap-1.5">
                            <h3 className="px-1 text-ios-subheadline font-semibold text-secondary">{m}</h3>
                            <Card padding="none" className="divide-y divide-border-secondary overflow-hidden">
                                {lines
                                    .filter((h) => monthLabel(h.date) === m)
                                    .map((h) => (
                                        <HistoryRow key={h.id} h={h} card={card} />
                                    ))}
                            </Card>
                        </section>
                    ))}
                </div>
            </div>
            <PunchCodeSheet card={card} isOpen={showCode} onOpenChange={setShowCode} />
        </Screen>
    );
};

/**
 * A History line's receipt (`punch-receipt:SG-100470`): the order from this session if there is one,
 * otherwise rebuilt from the history line (the punch-covered item only).
 */
export const PunchReceiptScreen = ({ id = "SG-100470" }: { id?: string }) => {
    const { cards, history } = useGolferPunchCards();
    const known = orderByNumber(id);
    if (known) return <OrderCompleteScreen result={known} asReceipt />;
    const h = history.find((x) => x.ref === id);
    const card = cards.find((c) => c.id === h?.cardId);
    const item = card?.items.find((i) => i.id === h?.itemId);
    const price = STORE_ITEMS.find((i) => i.title === h?.title)?.price ?? 0;
    const n = Math.max(1, h?.punches ?? 1);
    const result: OrderResult = {
        lines: [{ title: h?.title ?? "Order", detail: "Picked up at the Pro Shop", qty: n, price, covered: n }],
        tax: 0,
        total: 0,
        punches: n,
        cardName: card?.name,
        cardId: card?.id,
        leftAfter: item && h?.leftAfter != null ? `${h.leftAfter} of ${item.total} left` : undefined,
        orderNumber: id,
    };
    return <OrderCompleteScreen result={result} asReceipt />;
};
