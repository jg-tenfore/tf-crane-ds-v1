/**
 * Shared pieces for the Dec 1 "punch cards on several items" cart (Crane Web): the line row, the
 * per-line switch (options 1 and 3), the small punch stepper and the order summary.
 */
import type { ReactNode } from "react";
import { GraduationHat01, Minus, Plus, Ticket01 } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { cx } from "@/utils/cx";
import { Tag } from "@/components/base/badge";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { punchCount, type PunchCartLine, type PunchCartTotals, type PunchedLine } from "@/data/punch-cart";
import type { PunchItem } from "@/data/punch-card-use";
import { itemsLabel, money } from "../checkout-data";
import { focusRing, HelpTip, LinePrice, SummaryRow, WebSwitch } from "../checkout-ui";

/** "$90" for whole dollars, "$17.99" otherwise. */
export const dollars = (n: number) => (Number.isInteger(n) ? `$${n}` : money(n));

/** "lesson punch" / "clinic punch" / "Large Range Bucket punch". */
export const punchNoun = (item: PunchItem) => (item.kind === "lesson" ? "lesson punch" : item.kind === "clinic" ? "clinic punch" : `${item.label} punch`);

/** "3 lesson punches" / "1 lesson punch". */
export const punchNouns = (item: PunchItem, n: number) => `${n} ${punchNoun(item)}${n === 1 ? "" : "es"}`;

/** Punches this order takes from a card item, across every line on it (for PunchDots' `pending`). */
export const pendingOn = (rows: PunchedLine[], itemId: string) => rows.filter((r) => r.match?.item.id === itemId).reduce((n, r) => n + r.applied, 0);

/** Punches left on an item before this order. */
export const leftBefore = (rows: PunchedLine[], row: PunchedLine) => row.leftAfter + pendingOn(rows, row.match!.item.id);

/* ---------- Thumbnail: product photo, or an icon tile for lessons ---------- */

export const LineThumb = ({ line, size = "lg" }: { line: PunchCartLine; size?: "md" | "lg" }) => (
    <div className={cx("flex shrink-0 items-center justify-center overflow-hidden bg-secondary ring-1 ring-secondary ring-inset", size === "lg" ? "size-16 rounded-xl @tablet:size-20" : "size-12 rounded-lg")}>
        {line.src ? (
            <img src={line.src} alt="" className="size-full object-contain p-1.5" loading="lazy" />
        ) : (
            <GraduationHat01 className={cx("text-fg-brand-primary", size === "lg" ? "size-8" : "size-5")} aria-hidden="true" />
        )}
    </div>
);

/* ---------- Small stepper with a min and a max ---------- */

export const PunchStepper = ({ value, min = 1, max, onChange, label }: { value: number; min?: number; max: number; onChange: (n: number) => void; label: string }) => {
    const btn = cx(
        "flex size-7 cursor-pointer items-center justify-center rounded-full bg-primary text-fg-secondary ring-1 ring-primary ring-inset transition duration-100 ease-linear hover:bg-primary_hover disabled:cursor-not-allowed disabled:opacity-50",
        focusRing,
    );
    return (
        <div role="group" aria-label={label} className="flex items-center gap-2">
            <AriaButton aria-label="One fewer punch" isDisabled={value <= min} onPress={() => onChange(value - 1)} className={btn}>
                <Minus className="size-3.5" aria-hidden="true" />
            </AriaButton>
            <span className="w-5 text-center text-sm font-semibold text-primary tabular-nums" aria-live="polite">
                {value}
            </span>
            <AriaButton aria-label="One more punch" isDisabled={value >= max} onPress={() => onChange(value + 1)} className={btn}>
                <Plus className="size-3.5" aria-hidden="true" />
            </AriaButton>
        </div>
    );
};

/* ---------- One cart line ---------- */

/** Thumb, title, detail, quantity, the option's punch control under it, and the price on the right. */
export const LineRow = ({ row, children }: { row: PunchedLine; children?: ReactNode }) => {
    const { line } = row;
    return (
        <li className="py-5">
            <div className="flex gap-4">
                <LineThumb line={line} />
                <div className="min-w-0 flex-1">
                    <p className="text-md font-semibold text-primary">{line.title}</p>
                    <p className="mt-0.5 text-sm text-tertiary">{line.detail}</p>
                    <p className="mt-0.5 text-sm text-tertiary">{line.qty > 1 ? `Qty ${line.qty} · ${money(line.price)} each` : "Qty 1"}</p>
                </div>
                <LinePrice amount={line.price * line.qty} credit={row.credit} className="text-md" />
            </div>
            {/* Full width on phones; under the title from tablet up (thumb 80 + gap 16). */}
            {children && <div className="mt-3 @tablet:ml-24 @tablet:max-w-md">{children}</div>}
        </li>
    );
};

/* ---------- Options 1 and 3: a switch on the line ---------- */

/**
 * "Use a punch" on one line: on shows "Punch card · 2 punches", the card and item, what's left after and
 * the dots; with more than one unit a stepper picks how many to punch. Off says what's paid instead.
 */
export const PunchLineSwitch = ({ row, rows, onChange, automatic }: { row: PunchedLine; rows: PunchedLine[]; onChange: (n: number) => void; /** Option 3: the item applies on its own. */ automatic?: boolean }) => {
    const { line, match, applied, max } = row;
    const { card, item } = match!;
    const on = applied > 0;
    const paying = line.qty - applied;
    return (
        <div className={cx("rounded-lg ring-1 ring-inset transition duration-100 ease-linear", on ? "bg-success-primary ring-transparent" : "bg-primary ring-secondary")}>
            <div className="flex items-start gap-3 px-3 py-2.5">
                <Ticket01 className={cx("mt-0.5 size-5 shrink-0", on ? "text-fg-success-secondary" : "text-fg-quaternary")} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                    <p className={cx("flex flex-wrap items-center gap-2 text-sm font-semibold", on ? "text-success-primary" : "text-primary")}>
                        {on ? `Punch card · ${punchCount(applied)}` : "Use a punch"}
                        {automatic && on && (
                            <Tag tone="gray" variant="soft">
                                Automatic
                            </Tag>
                        )}
                    </p>
                    <p className="text-xs text-tertiary">
                        {on
                            ? `${card.name} · ${item.label} · ${row.leftAfter} of ${item.total} left after this`
                            : `${punchCount(max)} available on your ${card.name} · ${item.label}. You're paying ${money(line.price * line.qty)}.`}
                    </p>
                    {on && <PunchDots item={item} pending={pendingOn(rows, item.id)} size="sm" legend={false} className="mt-2" />}
                </div>
                <WebSwitch isSelected={on} onChange={(v) => onChange(v ? max : 0)} label={`Use a punch for ${line.title}`} />
            </div>
            {on && max > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-secondary px-3 py-2">
                    <span className="flex items-center gap-3 text-sm text-secondary">
                        Punches on this line
                        <PunchStepper value={applied} max={max} onChange={onChange} label={`Punches on ${line.title}`} />
                    </span>
                    {paying > 0 && <span className="text-xs text-tertiary">Paying for {paying} ({money(line.price * paying)})</span>}
                </div>
            )}
        </div>
    );
};

/* ---------- Order summary ---------- */

export const PunchTotals = ({ totals, count }: { totals: PunchCartTotals; count: number }) => (
    <div className="flex flex-col gap-3">
        <SummaryRow label={`Subtotal · ${itemsLabel(count)}`} value={money(totals.subtotal)} />
        {totals.credit > 0 && <SummaryRow label={`Punch card · ${punchCount(totals.punches)}`} value={`−${money(totals.credit)}`} tone="success" />}
        <SummaryRow label="Tax" value={money(totals.tax)} help={<HelpTip label="About tax">Sales tax on what you pay for. Lessons and punched items aren't taxed.</HelpTip>} />
        <div className="mt-1 flex items-baseline justify-between border-t border-secondary pt-4">
            <span className="text-lg font-semibold text-primary">Total</span>
            <span className="text-xl font-bold text-brand-secondary tabular-nums">{money(totals.total)}</span>
        </div>
    </div>
);
