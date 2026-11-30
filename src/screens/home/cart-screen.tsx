import { useMemo, useState } from "react";
import { CheckCircle, CreditCard02, Lock01, ShoppingCart01, Ticket01 } from "@untitledui/icons";
import { Tag } from "@/components/base/badge";
import { Button } from "@/components/base/button";
import { Card, IconTile, Section } from "@/components/base/card";
import { Switch } from "@/components/base/switch";
import { Screen } from "@/components/device/screen";
import { EmptyState } from "@/components/feedback/empty-state";
import { Notice } from "@/components/feedback/notice";
import { KeyValueRow } from "@/components/lists/list";
import { NavigationBar } from "@/components/navigation/navigation-bar";
import { useStack } from "@/components/prototype/stack-navigator";
import { APP_PAY_CARD, STORE_TAX_RATE, storeItem, type CartLine, type StoreItem } from "@/data/activity-bookings";
import { currency } from "@/data/crane";
import { GOLFER_PUNCH_CARDS, punchForProduct, punchesForLine, punchesLeft, type GolferPunchCard } from "@/data/punch-card-use";
import { useGolferPunchCards } from "@/screens/profile/punch-cards-store";
import { cx } from "@/utils/cx";
import { useAppCart } from "./app-cart-store";

export type CartVariant = "applied" | "partial" | "zero" | "off";

/** Fixed carts for stories and deep links (`#/home/cart:zero`). */
const VARIANT_LINES: Record<CartVariant, CartLine[]> = {
    applied: [
        { id: "ball-range-bucket-large", qty: 1 },
        { id: "ball-titleist-pro-v1-sleeve", qty: 1 },
    ],
    partial: [{ id: "ball-range-bucket-large", qty: 2 }],
    zero: [{ id: "ball-range-bucket-large", qty: 1 }],
    off: [
        { id: "ball-range-bucket-large", qty: 1 },
        { id: "ball-titleist-pro-v1-sleeve", qty: 1 },
    ],
};

/** "Remaining balance": the bucket item has 1 punch left, so it covers 1 of 2 buckets. */
const ONE_BUCKET_LEFT: GolferPunchCard[] = GOLFER_PUNCH_CARDS.map((c) => ({ ...c, items: c.items.map((i) => (i.id === "pi-bucket" ? { ...i, used: 9 } : i)) }));

export interface OrderResult {
    lines: { title: string; detail: string; qty: number; price: number; covered: number }[];
    tax: number;
    total: number;
    punches: number;
    cardName?: string;
    /** "7 of 10 left" after the order. */
    leftAfter?: string;
    /** "SG-100481". */
    orderNumber?: string;
    /** The punch card used, for its register code on the receipt. */
    cardId?: string;
}

let orderSeq = 0;
/** Orders placed this session, by number, so a punch card's History can open the receipt. */
const RECENT_ORDERS = new Map<string, OrderResult>();
export const orderByNumber = (ref: string) => RECENT_ORDERS.get(ref);

const Thumb = ({ item }: { item: StoreItem }) =>
    item.src ? (
        <img src={item.src} alt="" className="size-14 shrink-0 rounded-lg bg-secondary object-cover ring-1 ring-secondary" />
    ) : (
        <IconTile icon={Ticket01} size="lg" />
    );

export interface CartScreenProps {
    /** A fixed cart (stories / deep links). Without it the screen shows the app cart. */
    variant?: CartVariant;
}

/**
 * Cart — review and pay for Store items. A line a punch card covers is zeroed out automatically
 * ("Punch card · 1 punch"); a switch saves the punch and pays instead. A $0 total completes
 * without a card.
 */
export const CartScreen = ({ variant }: CartScreenProps) => {
    const stack = useStack();
    const cart = useAppCart();
    const store = useGolferPunchCards();
    const cards = variant === "partial" ? ONE_BUCKET_LEFT : variant ? GOLFER_PUNCH_CARDS : store.cards;
    const lines = variant ? VARIANT_LINES[variant] : cart.lines;
    const [usePunch, setUsePunch] = useState(variant !== "off");
    const [paying, setPaying] = useState(false);

    const priced = useMemo(
        () =>
            lines.map((l) => {
                const item = storeItem(l.id);
                const match = punchForProduct(cards, l.id);
                const covered = usePunch && match ? punchesForLine(match.item, l.qty) : 0;
                return { line: l, item, match, covered, charged: (l.qty - covered) * item.price };
            }),
        [lines, cards, usePunch],
    );

    const coverable = priced.find((p) => p.match);
    const punches = priced.reduce((n, p) => n + p.covered, 0);
    const subtotal = priced.reduce((n, p) => n + p.line.qty * p.item.price, 0);
    const discount = subtotal - priced.reduce((n, p) => n + p.charged, 0);
    const tax = Math.round((subtotal - discount) * STORE_TAX_RATE * 100) / 100;
    const total = subtotal - discount + tax;
    const punchItem = coverable?.match?.item;
    const leftNow = punchItem ? punchesLeft(punchItem) : 0;

    const complete = () => {
        setPaying(true);
        window.setTimeout(() => {
            const orderNumber = `SG-${100481 + orderSeq++}`;
            if (punches && coverable?.match) store.redeem(coverable.match.item.id, punches, { title: coverable.item.title, detail: `Pick up at the Pro Shop · Order ${orderNumber}`, ref: orderNumber });
            const result: OrderResult = {
                orderNumber,
                cardId: coverable?.match?.card.id,
                lines: priced.map((p) => ({ title: p.item.title, detail: p.item.detail, qty: p.line.qty, price: p.item.price, covered: p.covered })),
                tax,
                total,
                punches,
                cardName: coverable?.match?.card.name,
                leftAfter: punchItem ? `${leftNow - punches} of ${punchItem.total} left` : undefined,
            };
            RECENT_ORDERS.set(orderNumber, result);
            if (!variant) cart.clear();
            setPaying(false);
            stack.replace("order-complete", { result });
        }, 900);
    };

    const nav = <NavigationBar backLabel="Home" onBack={stack.pop} title="Cart" />;

    if (lines.length === 0) {
        return (
            <Screen nav={nav}>
                <EmptyState variant="featured" icon={ShoppingCart01} title="Your cart is empty" description="Add range buckets and balls from the Store." className="pt-32" />
            </Screen>
        );
    }

    return (
        <Screen
            nav={nav}
            footer={
                total > 0 ? (
                    <Button size="lg" fullWidth iconLeading={Lock01} isLoading={paying} onPress={complete}>
                        Pay {currency(total)}
                    </Button>
                ) : (
                    <Button size="lg" fullWidth iconLeading={CheckCircle} isLoading={paying} onPress={complete}>
                        Complete order
                    </Button>
                )
            }
        >
            <div className="space-y-6 pt-4">
                <Section title="Items">
                    <Card padding="none" className="divide-y divide-border-secondary">
                        {priced.map(({ line, item, match, covered, charged }) => (
                            <div key={line.id} className="flex gap-3 px-4 py-3">
                                <Thumb item={item} />
                                <div className="min-w-0 flex-1">
                                    <div className="text-ios-headline text-primary">{item.title}</div>
                                    <div className="text-ios-footnote text-tertiary">
                                        {item.detail} · Qty {line.qty}
                                    </div>
                                    {covered > 0 && (
                                        <Tag tone="brand" variant="soft" icon={Ticket01} className="mt-1.5">
                                            Punch card · {covered} {covered === 1 ? "punch" : "punches"}
                                        </Tag>
                                    )}
                                    {covered === 0 && match && !usePunch && (
                                        <Tag tone="gray" variant="soft" icon={Ticket01} className="mt-1.5">
                                            {punchesForLine(match.item, line.qty)} {punchesForLine(match.item, line.qty) === 1 ? "punch" : "punches"} available
                                        </Tag>
                                    )}
                                    {covered > 0 && covered < line.qty && <div className="mt-1 text-ios-footnote text-tertiary">Covers {covered} of {line.qty}. No punches left for the rest.</div>}
                                </div>
                                <div className="shrink-0 text-right tabular-nums">
                                    {covered > 0 && <div className="text-ios-footnote text-quaternary line-through">{currency(line.qty * item.price)}</div>}
                                    <div className={cx("text-ios-headline", covered > 0 ? "text-brand-secondary" : "text-primary")}>{currency(charged)}</div>
                                </div>
                            </div>
                        ))}
                    </Card>
                </Section>

                {coverable?.match && (
                    <Section title="Punch card">
                        <Card padding="none">
                            <div className="flex items-center gap-3 px-4 py-3">
                                <IconTile icon={Ticket01} shape="circle" />
                                <div className="min-w-0 flex-1">
                                    <div className="text-ios-headline text-primary">Use punch card</div>
                                    <div className="text-ios-footnote text-tertiary">
                                        {coverable.match.card.name} ·{" "}
                                        {usePunch ? `${leftNow - punches} of ${coverable.match.item.total} left after this order` : `${leftNow} of ${coverable.match.item.total} left`}
                                    </div>
                                </div>
                                <Switch aria-label="Use punch card" isSelected={usePunch} onChange={setUsePunch} isDisabled={paying} />
                            </div>
                        </Card>
                        <p className="mt-2 px-1 text-ios-footnote text-tertiary">
                            {usePunch
                                ? "Applied automatically. Turn it off to save your punch and pay instead."
                                : `You're paying for it instead. ${leftNow === 1 ? "Your 1 punch stays" : `All ${leftNow} punches stay`} on your card.`}
                        </p>
                    </Section>
                )}

                <Section title="Summary">
                    <Card className="py-1">
                        <KeyValueRow label="Subtotal" value={currency(subtotal)} />
                        {discount > 0 && <KeyValueRow label={`Punch card (${punches} ${punches === 1 ? "punch" : "punches"})`} value={<span className="text-brand-secondary">−{currency(discount)}</span>} />}
                        <KeyValueRow label="Tax" value={currency(tax)} />
                        <div className="border-t border-secondary" />
                        <KeyValueRow label="Total" value={currency(total)} tone="brand" />
                    </Card>
                </Section>

                <Section title="Pay with">
                    {total > 0 ? (
                        <Card className="flex items-center gap-3">
                            <IconTile icon={CreditCard02} shape="circle" tone="gray" />
                            <div className="flex-1">
                                <div className="text-ios-headline text-primary">
                                    {APP_PAY_CARD.brand} •••• {APP_PAY_CARD.last4}
                                </div>
                                <div className="text-ios-footnote text-tertiary">Exp {APP_PAY_CARD.exp}</div>
                            </div>
                            <div className="text-ios-headline text-primary tabular-nums">{currency(total)}</div>
                        </Card>
                    ) : (
                        <Notice tone="success" title="Nothing to pay">
                            Your punch card covers this order.
                        </Notice>
                    )}
                </Section>
            </div>
        </Screen>
    );
};
