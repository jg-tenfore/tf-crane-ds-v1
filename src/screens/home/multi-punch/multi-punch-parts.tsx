import type { ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { ChevronRight, CreditCard02, GraduationHat01, Settings01, Ticket01 } from "@untitledui/icons";
import { Tag } from "@/components/base/badge";
import { Card, IconTile, Section } from "@/components/base/card";
import { Switch } from "@/components/base/switch";
import { Notice } from "@/components/feedback/notice";
import { KeyValueRow } from "@/components/lists/list";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { APP_PAY_CARD } from "@/data/activity-bookings";
import { currency } from "@/data/crane";
import { punchCount, type PunchCartLine, type PunchCartTotals, type PunchedLine } from "@/data/punch-cart";
import { punchesLeft, type GolferPunchCard, type PunchItem } from "@/data/punch-card-use";
import { cx } from "@/utils/cx";
import { PunchStepper } from "./punch-stepper";

/* ---------- Line pieces ---------- */

/** Product photo, or a graduation-hat tile for lessons (they have no photo). */
export const LineThumb = ({ line, size = "lg" }: { line: PunchCartLine; size?: "md" | "lg" }) =>
    line.src ? (
        <img src={line.src} alt="" className={cx("shrink-0 rounded-lg bg-secondary object-cover ring-1 ring-secondary", size === "lg" ? "size-14" : "size-10")} />
    ) : (
        <IconTile icon={line.kind === "lesson" ? GraduationHat01 : Ticket01} size={size} />
    );

/** Right column: the full price struck through when punches cover some of it, then what's charged. */
export const LinePrice = ({ row }: { row: PunchedLine }) => (
    <div className="shrink-0 text-right tabular-nums">
        {row.credit > 0 && <div className="text-ios-footnote text-quaternary line-through">{currency(row.line.price * row.line.qty)}</div>}
        <div className={cx("text-ios-headline", row.credit > 0 ? "text-brand-secondary" : "text-primary")}>{currency(row.charged)}</div>
    </div>
);

/** Option 2's result tag: "Punch card · 1 punch", or a grey "1 punch available" when it's off. */
export const LineResultTag = ({ row }: { row: PunchedLine }) => {
    if (row.applied > 0)
        return (
            <Tag tone="brand" variant="soft" icon={Ticket01} className="mt-1.5">
                Punch card · {punchCount(row.applied)}
            </Tag>
        );
    if (row.match && row.max > 0)
        return (
            <Tag tone="gray" variant="soft" icon={Ticket01} className="mt-1.5">
                {punchCount(row.max)} available
            </Tag>
        );
    return null;
};

export interface LineCardProps {
    row: PunchedLine;
    /** Under the title: a result tag. */
    tag?: ReactNode;
    /** Below a hairline inside the card: the line's punch control. */
    children?: ReactNode;
    className?: string;
}

/** One cart line in its own card, with room for a punch control underneath. */
export const LineCard = ({ row, tag, children, className }: LineCardProps) => (
    <Card padding="none" className={cx("overflow-hidden", className)}>
        <div className="flex gap-3 px-4 py-3">
            <LineThumb line={row.line} />
            <div className="min-w-0 flex-1">
                <div className="text-ios-headline text-primary">{row.line.title}</div>
                <div className="text-ios-footnote text-tertiary">
                    {row.line.detail} · Qty {row.line.qty}
                </div>
                {tag}
            </div>
            <LinePrice row={row} />
        </div>
        {children && <div className="border-t border-secondary px-4 py-3">{children}</div>}
    </Card>
);

/** "Golf & Range Card · 2 of 4 left after this" (on) or "… · 3 of 4 left" (off). */
export const leftLine = (row: PunchedLine) => {
    if (!row.match) return "";
    const { card, item } = row.match;
    return row.applied > 0 ? `${card.name} · ${row.leftAfter} of ${item.total} left after this` : `${card.name} · ${punchesLeft(item)} of ${item.total} left`;
};

export interface PunchSwitchRowProps {
    row: PunchedLine;
    onChange: (punches: number) => void;
    isDisabled?: boolean;
}

/**
 * Options 1 and 3: "Use a punch" with a switch, the card and what's left underneath. A line with more
 * than one of the item adds a stepper while it's on, so the golfer can punch 1 of 2 buckets.
 */
export const PunchSwitchRow = ({ row, onChange, isDisabled }: PunchSwitchRowProps) => {
    const on = row.applied > 0;
    const none = row.max === 0;
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                    <div className="text-ios-body text-primary">Use a punch</div>
                    <div className="text-ios-footnote text-tertiary">{none ? `${row.match?.card.name} · No punches left` : leftLine(row)}</div>
                </div>
                <Switch aria-label={`Use a punch on ${row.line.title}`} isSelected={on} isDisabled={isDisabled || none} onChange={(v) => onChange(v ? row.max : 0)} />
            </div>
            {on && row.max > 1 && <PunchStepper value={row.applied} max={row.max} onChange={onChange} aria-label={`Punches on ${row.line.title}`} isDisabled={isDisabled} />}
        </div>
    );
};

/* ---------- Punch card section (options 1 and 3) ---------- */

/** Card items with a line in the cart, and the punches this order takes from each. */
export const itemsInCart = (rows: PunchedLine[]) => {
    const map = new Map<string, { card: GolferPunchCard; item: PunchItem; applied: number; leftAfter: number }>();
    for (const r of rows) {
        if (!r.match) continue;
        const cur = map.get(r.match.item.id);
        map.set(r.match.item.id, { card: r.match.card, item: r.match.item, applied: (cur?.applied ?? 0) + r.applied, leftAfter: r.leftAfter });
    }
    return [...map.values()];
};

export interface PunchCardSectionProps {
    rows: PunchedLine[];
    /** Option 3: a row that opens Punch card settings. */
    onSettings?: () => void;
    /** Under the settings row: "Buckets: Automatically · Lessons: Ask me". */
    settingsSummary?: ReactNode;
}

/** The card this order punches: each affected item's dots (this order dashed) and what's left after. */
export const PunchCardSection = ({ rows, onSettings, settingsSummary }: PunchCardSectionProps) => {
    const items = itemsInCart(rows);
    if (!items.length) return null;
    const card = items[0].card;
    const punches = items.reduce((n, i) => n + i.applied, 0);
    return (
        <Section title="Punch card">
            <Card padding="none" className="overflow-hidden">
                <div className="flex items-center gap-3 px-4 pt-3.5 pb-3">
                    <IconTile icon={Ticket01} shape="circle" />
                    <div className="min-w-0 flex-1">
                        <div className="text-ios-headline text-primary">{card.name}</div>
                        <div className="text-ios-footnote text-tertiary">
                            #{card.number} · {punches ? `${punchCount(punches)} on this order` : "Not used on this order"}
                        </div>
                    </div>
                </div>
                <div className="flex flex-col gap-3.5 border-t border-secondary px-4 pt-3 pb-3.5">
                    {items.map(({ item, applied, leftAfter }) => (
                        <div key={item.id} className="flex flex-col gap-2">
                            <div className="flex items-baseline justify-between gap-3">
                                <span className="text-ios-subheadline text-primary">{item.label}</span>
                                <span className="text-ios-footnote text-tertiary tabular-nums">
                                    <span className="font-semibold text-primary">{applied ? leftAfter : punchesLeft(item)}</span> of {item.total} left{applied ? " after this" : ""}
                                </span>
                            </div>
                            <PunchDots item={item} pending={applied} size="sm" legend={false} />
                        </div>
                    ))}
                </div>
                {onSettings && (
                    <AriaButton
                        onPress={onSettings}
                        className="flex w-full cursor-pointer items-center gap-3 border-t border-secondary px-4 py-3 text-left outline-none transition duration-100 ease-linear data-[focus-visible]:bg-primary_hover data-[pressed]:bg-primary_hover"
                    >
                        <IconTile icon={Settings01} size="sm" shape="circle" tone="gray" />
                        <span className="min-w-0 flex-1">
                            <span className="block text-ios-body text-primary">Punch card settings</span>
                            {settingsSummary && <span className="block truncate text-ios-footnote text-tertiary">{settingsSummary}</span>}
                        </span>
                        <ChevronRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                    </AriaButton>
                )}
            </Card>
        </Section>
    );
};

/* ---------- Summary and Pay with ---------- */

export const SummarySection = ({ totals }: { totals: PunchCartTotals }) => (
    <Section title="Summary">
        <Card className="py-1">
            <KeyValueRow label="Subtotal" value={currency(totals.subtotal)} />
            {totals.credit > 0 && <KeyValueRow label={`Punch card (${punchCount(totals.punches)})`} value={<span className="text-brand-secondary">−{currency(totals.credit)}</span>} />}
            <KeyValueRow label="Tax" value={currency(totals.tax)} />
            <div className="border-t border-secondary" />
            <KeyValueRow label="Total" value={currency(totals.total)} tone="brand" />
        </Card>
    </Section>
);

/** The saved card row, or "Nothing to pay" when punches cover the whole order. */
export const SavedCardRow = ({ total }: { total: number }) =>
    total > 0 ? (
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
    );
