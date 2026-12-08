/**
 * Booking, clinic and product checkout with punch cards (Reviews › Dec 2 – Redeem punch cards at
 * checkout › Crane Web, MOB-228). The Dec 1 option 2 layout: lines on the left; on the right Pay with
 * (one punch card block per card, a checklist of what it pays for, ticked to start), the card on file,
 * then the order summary. Unticking a line pays for it instead. With the course flag
 * `course-punch-card-items` off (`punchEnabled` false) it's a normal checkout with no punch UI.
 */
import { useMemo, useState } from "react";
import { ArrowLeft } from "@untitledui/icons";
import { cx } from "@/utils/cx";
import { Button } from "@/components/base/button";
import { PageHeader, Panel, WebPage } from "@/components/web/web-layout";
import { WebLink } from "@/components/web/web-router";
import { cancelWindowHours } from "@/data/crane";
import type { GolferPunchCard } from "@/data/punch-card-use";
import { allTicked, punchWord, redeem, redeemTotals, REDEEM_COPY, REDEEM_CARDS, type RedeemChoice, type RedeemLine, type RedeemRow } from "@/data/punch-redeem";
import { useWebSession, WebShell } from "../web-shell";
import { itemsLabel, money, paymentLabel } from "../checkout/checkout-data";
import { focusRing } from "../checkout/checkout-ui";
import { CARD_ON_FILE, RedeemLineRow, RedeemPayWith, RedeemTotals, ResultBadge, roundUpText } from "./redeem-parts";

export type RedeemCheckoutKind = "activity" | "clinic" | "product";

export interface RedeemCheckoutPageProps {
    kind: RedeemCheckoutKind;
    lines: RedeemLine[];
    /** The golfer's punch cards (default: Golf & Range Card + Simulator Membership). */
    cards?: GolferPunchCard[];
    /** Units ticked per line to start with (default: every covered line ticked, `allTicked`). */
    initialChoice?: RedeemChoice;
    /** Course flag `course-punch-card-items`. Off: no punch card anywhere. */
    punchEnabled?: boolean;
    /** Where the back link goes (activities: the search results). */
    backHref?: string;
    /** The prototype: book or place the order with these rows. Storybook leaves it out. */
    onConfirm?: (rows: RedeemRow[]) => void;
}

const HEAD: Record<RedeemCheckoutKind, { section: "activities" | "clinics" | "shop"; back: string; backHref: string; eyebrow: string; title: string }> = {
    activity: { section: "activities", back: "Activities", backHref: "/activities", eyebrow: "Your booking", title: "Book simulator bay" },
    clinic: { section: "clinics", back: "Clinics", backHref: "/clinics", eyebrow: "Your booking", title: "Reserve your spot" },
    product: { section: "shop", back: "Continue Shopping", backHref: "/shop", eyebrow: "Your order", title: "Your Cart" },
};

export const RedeemCheckoutPage = ({ kind, lines, cards = REDEEM_CARDS, initialChoice, punchEnabled = true, backHref, onConfirm }: RedeemCheckoutPageProps) => {
    const { course } = useWebSession();
    const usable = punchEnabled ? cards : [];
    const [choice, setChoice] = useState<RedeemChoice>(() => initialChoice ?? allTicked(lines, usable));
    const rows = useMemo(() => redeem(lines, usable, choice), [lines, usable, choice]);
    const totals = redeemTotals(rows);
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const head = HEAD[kind];
    const setUnits = (id: string, units: number) => setChoice((c) => ({ ...c, [id]: units }));

    const allPunched = totals.total === 0 && totals.punches > 0;
    const label =
        // Existing Crane Web labels only (no new conventions): the bay page's "Book with 1 punch" / "Book bay",
        // the clinic page's "Reserve your spot", and checkout's "Complete order" / "Pay now · $X".
        kind === "activity"
            ? allPunched
                ? `Book with ${punchWord(totals.punches)}`
                : "Book bay"
            : kind === "clinic"
              ? "Reserve your spot"
              : totals.total === 0
                ? "Complete order"
                : `Pay now · ${money(totals.total)}`;
    const note =
        kind === "activity"
            ? totals.punches > 0
                ? REDEEM_COPY.cancelRule(totals.punches, cancelWindowHours(course))
                : REDEEM_COPY.freeCancel(cancelWindowHours(course))
            : totals.total > 0
              ? `${paymentLabel(CARD_ON_FILE)} pays ${money(totals.total)}.`
              : "Your punch card covers this order. No card needed.";

    const back = (
        <WebLink href={backHref ?? head.backHref} className={cx("inline-flex items-center gap-1.5 rounded text-sm font-semibold text-brand-secondary hover:underline", focusRing)}>
            <ArrowLeft className="size-4" aria-hidden="true" /> {head.back}
        </WebLink>
    );
    const subtitle = kind === "product" ? "Review your items before you place your order." : `${lines[0]?.title} · ${lines[0]?.detail}`;

    return (
        <WebShell active={head.section}>
            <WebPage width="content">
                <PageHeader back={back} eyebrow={head.eyebrow} title={head.title} subtitle={subtitle} />

                <div className="mt-8 grid grid-cols-1 gap-6 @desktop:grid-cols-[minmax(0,1fr)_380px] @desktop:gap-8">
                    {/* Left: lines, each with the result of the checklist */}
                    <div className="flex min-w-0 flex-col gap-4">
                        <Panel title={itemsLabel(count)}>
                            <ul className="divide-y divide-secondary px-5">
                                {rows.map((r) => {
                                    const roundUp = roundUpText(r);
                                    return (
                                        <RedeemLineRow key={r.line.id} row={r}>
                                            {r.pick && r.max > 0 && (
                                                <div className="flex flex-col items-start gap-1.5">
                                                    <ResultBadge row={r} />
                                                    {roundUp && <p className="text-xs text-quaternary">{roundUp}</p>}
                                                </div>
                                            )}
                                        </RedeemLineRow>
                                    );
                                })}
                            </ul>
                        </Panel>
                    </div>

                    {/* Right: Pay with, then the summary */}
                    <aside className="flex flex-col gap-4 @desktop:sticky @desktop:top-[140px] @desktop:self-start">
                        <RedeemPayWith rows={rows} cards={usable} total={totals.total} setUnits={setUnits} />
                        <Panel title={kind === "product" ? "Order summary" : "Booking summary"}>
                            <div className="px-5 py-5">
                                <RedeemTotals totals={totals} count={count} />
                            </div>
                        </Panel>
                        <div className="hidden flex-col gap-3 @desktop:flex">
                            <Button size="web-lg" fullWidth className="caps text-[13px]" onPress={() => onConfirm?.(rows)}>
                                {label}
                            </Button>
                            <p className="text-center text-sm text-tertiary">{note}</p>
                        </div>
                    </aside>
                </div>

                {/* Mobile / tablet: sticky bar */}
                <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-secondary bg-primary px-4 pt-3 pb-4 @tablet:-mx-8 @tablet:px-8 @desktop:hidden">
                    <div className="mb-2 flex items-baseline justify-between text-sm">
                        <span className="text-tertiary">{`Total · ${itemsLabel(count)}${totals.punches ? ` · ${punchWord(totals.punches)}` : ""}`}</span>
                        <span className="text-lg font-bold text-brand-secondary tabular-nums">{money(totals.total)}</span>
                    </div>
                    <Button size="web-lg" fullWidth className="caps text-[13px]" onPress={() => onConfirm?.(rows)}>
                        {label}
                    </Button>
                </div>
            </WebPage>
        </WebShell>
    );
};
