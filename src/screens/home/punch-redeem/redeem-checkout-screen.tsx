import { useMemo, useState } from "react";
import { CheckCircle, Lock01 } from "@untitledui/icons";
import { Button } from "@/components/base/button";
import { Section } from "@/components/base/card";
import { Screen } from "@/components/device/screen";
import { Notice } from "@/components/feedback/notice";
import { NavigationBar } from "@/components/navigation/navigation-bar";
import { useStack } from "@/components/prototype/stack-navigator";
import { currency, type Booking, cancelWindowHours } from "@/data/crane";
import type { GolferPunchCard } from "@/data/punch-card-use";
import { BAY, REDEEM_CARDS, REDEEM_COPY, allTicked, redeem, redeemTotals, type RedeemChoice, type RedeemLine, type RedeemRow } from "@/data/punch-redeem";
import { CancelPolicyNotice } from "@/screens/bookings/bay-reservation-screens";
import { useBookings } from "@/screens/bookings/bookings-store";
import { useGolferPunchCards } from "@/screens/profile/punch-cards-store";
import { useCourse } from "@/screens/chrome/course-context";
import type { OrderResult } from "../cart-screen";
import { LineCard, LineResultTag, PunchPaymentRow, SavedCardRow, SummarySection, nextCard, payWithCards, roundUpNote } from "./redeem-parts";
import { UsePunchesSheet } from "./use-punches-sheet";

export interface RedeemCheckoutScreenProps {
    /** What's being booked or bought (bayLine(90), CLINIC_LINE, PRODUCT_LINES…). */
    lines: RedeemLine[];
    /** The golfer's punch cards. */
    cards?: GolferPunchCard[];
    /** Course flag `course-punch-card-items`. Off: no punch card at all, plain prices. */
    punchEnabled?: boolean;
    /** Units ticked per line to start with (default: every covered line ticked, allTicked). */
    initialChoice?: RedeemChoice;
    /** Open "Use punches on" for this card id (stories). */
    initialSheetCardId?: string;
    /** "Cart" (default) or "Review booking". */
    title?: string;
    backLabel?: string;
}

/** The bay reservation this checkout makes, for the existing cancel rule (paid bookings: full refund before the cutoff). */
const draftBooking = (row: RedeemRow, course: Booking["course"]): Booking => ({
    id: "draft",
    course,
    date: BAY.date,
    time: BAY.time,
    players: 2,
    holes: 18,
    status: "upcoming",
    activity: { name: row.line.title, bay: "Bay 1", minutes: row.line.minutes ?? 60, punches: row.punches, cardName: row.pick?.card.name, paid: row.charged || undefined },
});

/**
 * Checkout with punch cards as a way to pay (Reviews › Dec 2; MOB-227). Dec 1 option 2 on the iPhone:
 * lines show the result, and each card that can pay is a row in Pay with that opens "Use punches on".
 * Covered lines start ticked; unticking one pays for it instead. A $0 order completes without a card.
 * Activities hold their punches when reserved, with the Nov 30 cancel rule.
 */
export const RedeemCheckoutScreen = ({
    lines,
    cards: cardsProp = REDEEM_CARDS,
    punchEnabled = true,
    initialChoice,
    initialSheetCardId,
    title = "Cart",
    backLabel = "Back",
}: RedeemCheckoutScreenProps) => {
    const stack = useStack();
    const { course } = useCourse();
    const { addBooking } = useBookings();
    const store = useGolferPunchCards();
    const cards = punchEnabled ? cardsProp : [];
    const [choice, setChoice] = useState<RedeemChoice>(() => initialChoice ?? allTicked(lines, cards));
    const [sheetCardId, setSheetCardId] = useState<string | undefined>(punchEnabled ? initialSheetCardId : undefined);
    const [paying, setPaying] = useState(false);

    const rows = useMemo(() => redeem(lines, cards, choice), [lines, cards, choice]);
    const totals = redeemTotals(rows);
    const payWith = payWithCards(rows);
    const sheetCard = payWith.find((p) => p.card.id === sheetCardId)?.card;
    const activities = rows.filter((r) => r.line.kind === "activity");
    const held = activities.reduce((n, r) => n + r.punches, 0);

    const setLine = (id: string, units: number) => setChoice((c) => ({ ...c, [id]: units }));

    const complete = () => {
        setPaying(true);
        window.setTimeout(() => {
            setPaying(false);
            const bay = activities[0];
            if (bay) {
                // Saved to Bookings and the punches held on the card, as the Nov 30 bay flow does.
                const { id: _draft, ...draft } = draftBooking(bay, course);
                const booking = addBooking(draft);
                if (bay.punches > 0 && bay.pick)
                    store.hold(bay.pick.item.id, bay.punches, { title: "Simulator bay", detail: `Held for ${bay.line.detail} · ${draft.activity?.bay}`, ref: booking.id });
                stack.replace("bay-booked", { id: booking.id, booking });
                return;
            }
            const first = rows.find((r) => r.punches > 0);
            const result: OrderResult = {
                orderNumber: "SG-100495",
                cardId: first?.pick?.card.id,
                cardName: first?.pick?.card.name,
                lines: rows.map((r) => ({ title: r.line.title, detail: r.line.detail, qty: r.line.qty, price: r.line.price, covered: r.units })),
                tax: totals.tax,
                total: totals.total,
                punches: totals.punches,
                leftAfter: first?.pick ? `${first.leftAfter} of ${first.pick.item.total} left` : undefined,
            };
            stack.replace("order-complete", { result });
        }, 900);
    };

    const footer =
        totals.total > 0 ? (
            <Button size="lg" fullWidth iconLeading={Lock01} isLoading={paying} onPress={complete}>
                Pay {currency(totals.total)}
            </Button>
        ) : (
            <Button size="lg" fullWidth iconLeading={CheckCircle} isLoading={paying} onPress={complete}>
                Complete order
            </Button>
        );

    return (
        <Screen nav={<NavigationBar backLabel={backLabel} onBack={stack.pop} title={title} titleAlign="center" />} footer={footer}>
            <div className="space-y-6 pt-4">
                <Section title="Items">
                    <div className="flex flex-col gap-3">
                        {rows.map((row) => {
                            const after = nextCard(row, cards);
                            return <LineCard key={row.line.id} row={row} tag={<LineResultTag row={row} />} notes={[roundUpNote(row), after && REDEEM_COPY.usedAfter(after)]} />;
                        })}
                    </div>
                </Section>

                <SummarySection totals={totals} />

                <Section title="Pay with">
                    <div className="flex flex-col gap-3">
                        {payWith.map((p) => (
                            <PunchPaymentRow key={p.card.id} {...p} onPress={() => setSheetCardId(p.card.id)} isDisabled={paying} />
                        ))}
                        <SavedCardRow total={totals.total} withPunchCard={payWith.length > 0} />
                    </div>
                </Section>

                {activities.length > 0 && (
                    <div className="px-gutter">
                        {held > 0 ? (
                            <Notice tone="info" title={REDEEM_COPY.held(held)}>
                                {REDEEM_COPY.cancelRule(held, cancelWindowHours(course))}
                            </Notice>
                        ) : (
                            <CancelPolicyNotice booking={draftBooking(activities[0], course)} />
                        )}
                    </div>
                )}
            </div>

            {sheetCard && <UsePunchesSheet isOpen={!!sheetCardId} onOpenChange={(o) => !o && setSheetCardId(undefined)} card={sheetCard} rows={rows} cards={cards} onChange={setLine} />}
        </Screen>
    );
};

