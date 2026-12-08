import type { ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { ChevronRight, CreditCard02, GraduationHat01, Monitor03, ShoppingBag01, Ticket01 } from "@untitledui/icons";
import { Tag } from "@/components/base/badge";
import { Card, IconTile, Section } from "@/components/base/card";
import { Notice } from "@/components/feedback/notice";
import { KeyValueRow } from "@/components/lists/list";
import { APP_PAY_CARD, STORE_ITEMS } from "@/data/activity-bookings";
import { currency } from "@/data/crane";
import type { GolferPunchCard } from "@/data/punch-card-use";
import { REDEEM_COPY, byCard, coveringLines, punchWord, punchesPerUnit, type RedeemLine, type RedeemRow, type redeemTotals } from "@/data/punch-redeem";
import { punchesLeft } from "@/data/punch-card-use";
import { cx } from "@/utils/cx";

/*
 * The Dec 1 option 2 pieces (multi-punch-parts.tsx), typed for the Dec 2 model (RedeemRow).
 * Same markup and tokens: LineCard, LinePrice, LineResultTag, the Pay with punch card row,
 * the saved card row and the Summary.
 */

/* ---------- Line pieces ---------- */

/** Product photo from the Store, or a tile: a bay (Monitor03, as on Bay Reservation) or a clinic (GraduationHat01, as the Dec 1 lesson). */
export const LineThumb = ({ line, size = "lg" }: { line: RedeemLine; size?: "md" | "lg" }) => {
    const src = STORE_ITEMS.find((i) => i.id === line.targetId)?.src;
    if (src) return <img src={src} alt="" className={cx("shrink-0 rounded-lg bg-secondary object-cover ring-1 ring-secondary", size === "lg" ? "size-14" : "size-10")} />;
    const icon = line.kind === "activity" ? Monitor03 : line.kind === "clinic" ? GraduationHat01 : line.kind === "product" ? Ticket01 : ShoppingBag01;
    return <IconTile icon={icon} size={size} />;
};

/** Right column: the full price struck through when punches cover some of it, then what's charged. */
export const LinePrice = ({ row }: { row: RedeemRow }) => (
    <div className="shrink-0 text-right tabular-nums">
        {row.credit > 0 && <div className="text-ios-footnote text-quaternary line-through">{currency(row.line.price * row.line.qty)}</div>}
        <div className={cx("text-ios-headline", row.credit > 0 ? "text-brand-secondary" : "text-primary")}>{currency(row.charged)}</div>
    </div>
);

/** "Punch card · 2 punches", or a grey "2 punches available" when it's unticked. */
export const LineResultTag = ({ row }: { row: RedeemRow }) => {
    if (row.punches > 0)
        return (
            <Tag tone="brand" variant="soft" icon={Ticket01} className="mt-1.5">
                Punch card · {punchWord(row.punches)}
            </Tag>
        );
    if (row.pick && row.max > 0)
        return (
            <Tag tone="gray" variant="soft" icon={Ticket01} className="mt-1.5">
                {punchWord(row.max * row.perUnit)} available
            </Tag>
        );
    return null;
};

/** Another unexpired card that could pay for this line too (two-cards): the one used after this card. */
export const nextCard = (row: RedeemRow, cards: GolferPunchCard[]) =>
    row.pick ? coveringLines(cards, row.line).find(({ card, item }) => card.id !== row.pick!.card.id && punchesLeft(item) >= punchesPerUnit(item, row.line))?.card : undefined;

/** "90 min on a 60-min line rounds up to 2 punches." when one booking takes more than one punch. */
export const roundUpNote = (row: RedeemRow) =>
    row.pick && row.perUnit > 1 && row.line.minutes && row.pick.item.minutes ? REDEEM_COPY.roundUp(row.line.minutes, row.pick.item.minutes, row.perUnit) : undefined;

/** Qty only reads on goods; a booking or a clinic seat is always 1. */
const detailLine = (line: RedeemLine) => (line.kind === "product" || line.kind === "retail" ? `${line.detail} · Qty ${line.qty}` : line.detail);

export interface LineCardProps {
    row: RedeemRow;
    /** Under the title: a result tag. */
    tag?: ReactNode;
    /** Quiet footnotes under the tag (REDEEM_COPY.roundUp, REDEEM_COPY.usedAfter). */
    notes?: (string | undefined)[];
    className?: string;
}

/** One cart line in its own card. */
export const LineCard = ({ row, tag, notes = [], className }: LineCardProps) => (
    <Card padding="none" className={cx("overflow-hidden", className)}>
        <div className="flex gap-3 px-4 py-3">
            <LineThumb line={row.line} />
            <div className="min-w-0 flex-1">
                <div className="text-ios-headline text-primary">{row.line.title}</div>
                <div className="text-ios-footnote text-tertiary">{detailLine(row.line)}</div>
                {tag}
                {notes.filter(Boolean).map((n) => (
                    <p key={n} className="mt-1 text-ios-footnote text-tertiary">
                        {n}
                    </p>
                ))}
            </div>
            <LinePrice row={row} />
        </div>
    </Card>
);

/* ---------- Pay with ---------- */

/** The cards that can pay for something in this cart, in cart order, with what each pays now (0 when unticked). */
export const payWithCards = (rows: RedeemRow[]) => {
    const used = byCard(rows);
    const out: { card: GolferPunchCard; punches: number; credit: number; available: number }[] = [];
    for (const r of rows) {
        if (!r.pick || r.max === 0) continue;
        let e = out.find((x) => x.card.id === r.pick!.card.id);
        if (!e) {
            const u = used.find((x) => x.card.id === r.pick!.card.id);
            e = { card: r.pick.card, punches: u?.punches ?? 0, credit: u?.credit ?? 0, available: 0 };
            out.push(e);
        }
        e.available += r.max * r.perUnit;
    }
    return out;
};

export interface PunchPaymentRowProps {
    card: GolferPunchCard;
    punches: number;
    credit: number;
    available: number;
    onPress: () => void;
    isDisabled?: boolean;
}

/** "Simulator Membership · 2 punches · −$60.00 ›": the punch card as a way to pay. Opens "Use punches on". */
export const PunchPaymentRow = ({ card, punches, credit, available, onPress, isDisabled }: PunchPaymentRowProps) => (
    <AriaButton
        onPress={onPress}
        isDisabled={isDisabled}
        aria-label={`${card.name}, ${punches ? `${punchWord(punches)}, minus ${currency(credit)}` : "not used"}. ${REDEEM_COPY.payWithHint}.`}
        className="press-scale flex w-full cursor-pointer items-center gap-3 rounded-ios-card bg-primary p-4 text-left shadow-ios-card ring-1 ring-secondary/60 outline-none transition duration-100 ease-linear data-[focus-visible]:ring-4 data-[focus-visible]:ring-brand-300/60 data-[pressed]:bg-primary_hover disabled:cursor-not-allowed disabled:opacity-50"
    >
        <IconTile icon={Ticket01} shape="circle" />
        <span className="min-w-0 flex-1">
            <span className="block text-ios-headline text-primary">{card.name}</span>
            <span className="block text-ios-footnote text-tertiary">{punches ? punchWord(punches) : `Not used · ${punchWord(available)} available`}</span>
        </span>
        <span className={cx("shrink-0 text-ios-headline tabular-nums", punches ? "text-brand-secondary" : "text-tertiary")}>{punches ? `−${currency(credit)}` : currency(0)}</span>
        <ChevronRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
    </AriaButton>
);

/** The saved card (with "Card on file pays $X" when a punch card pays part), or "Nothing to pay" at $0. */
export const SavedCardRow = ({ total, withPunchCard }: { total: number; withPunchCard: boolean }) =>
    total > 0 ? (
        <Card className="flex items-center gap-3">
            <IconTile icon={CreditCard02} shape="circle" tone="gray" />
            <div className="flex-1">
                <div className="text-ios-headline text-primary">
                    {APP_PAY_CARD.brand} •••• {APP_PAY_CARD.last4}
                </div>
                <div className="text-ios-footnote text-tertiary">{withPunchCard ? REDEEM_COPY.cardPays(total) : `Exp ${APP_PAY_CARD.exp}`}</div>
            </div>
            <div className="text-ios-headline text-primary tabular-nums">{currency(total)}</div>
        </Card>
    ) : (
        <Notice tone="success">{REDEEM_COPY.nothingToPay}</Notice>
    );

/* ---------- Summary ---------- */

export const SummarySection = ({ totals }: { totals: ReturnType<typeof redeemTotals> }) => (
    <Section title="Summary">
        <Card className="py-1">
            <KeyValueRow label="Subtotal" value={currency(totals.subtotal)} />
            {totals.credit > 0 && <KeyValueRow label={`Punch card (${punchWord(totals.punches)})`} value={<span className="text-brand-secondary">−{currency(totals.credit)}</span>} />}
            <KeyValueRow label="Tax" value={currency(totals.tax)} />
            <div className="border-t border-secondary" />
            <KeyValueRow label="Total" value={currency(totals.total)} tone="brand" />
        </Card>
    </Section>
);
