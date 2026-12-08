/**
 * Pieces for Reviews › Dec 2 – Redeem punch cards at checkout (Crane Web, MOB-228).
 *
 * The Dec 1 option 2 layout ("Choose at payment", src/screens/web/checkout/multi-punch/multi-punch-cart.tsx)
 * retyped for the Dec 2 model (src/data/punch-redeem.ts): the line row with its result badge, the
 * Pay with panel (one punch card block per card, a checklist of its lines, then the card on file) and
 * the order summary. Words come from REDEEM_COPY so Fox and the iPhone app read the same.
 */
import type { ReactNode } from "react";
import { Check, Monitor01, ShoppingBag01, Ticket01 } from "@untitledui/icons";
import { Checkbox as AriaCheckbox } from "react-aria-components";
import { cx } from "@/utils/cx";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { punchesLeft, type GolferPunchCard } from "@/data/punch-card-use";
import { BAY, bayLine, byCard, coveringLines, punchesPerUnit, punchWord, REDEEM_COPY, type RedeemLine, type RedeemRow } from "@/data/punch-redeem";
import { Panel } from "@/components/web/web-layout";
import { itemsLabel, money, paymentLabel, SAVED_PAYMENTS } from "../checkout/checkout-data";
import { BrandChip, HelpTip, LinePrice, SummaryRow } from "../checkout/checkout-ui";
import { PunchStepper } from "../checkout/multi-punch/multi-punch-parts";
import { CLINICS, fmtMinutes, IMAGES } from "../events/events-data";

export const CARD_ON_FILE = SAVED_PAYMENTS[0];

/* ---------- Activity lengths (the Nov 30 duration choices) ---------- */

export const BAY_LENGTHS = [
    { minutes: 60, label: "1 hr" },
    { minutes: 90, label: "1.5 hr" },
    { minutes: 120, label: "2 hr" },
    { minutes: 180, label: "3 hr" },
] as const;

export const lengthLabel = (minutes: number) => BAY_LENGTHS.find((l) => l.minutes === minutes)?.label ?? `${minutes} min`;

/** 6:00 PM start, from BAY.time. */
export const BAY_START = 18 * 60;

/** "6:00 – 7:30 PM". */
export const bayWindow = (minutes: number) => `${fmtMinutes(BAY_START).replace(/ (AM|PM)$/, "")} – ${fmtMinutes(BAY_START + minutes)}`;

/** Bay price by length: BAY.prices for 60 and 90, the same hourly rate for the others. */
export const bayPrice = (minutes: number) => BAY.prices[minutes] ?? Math.round((BAY.prices[60] / 60) * minutes);

/** The booking line for any length (bayLine for 60 and 90). */
export const bayLineFor = (minutes: number): RedeemLine =>
    minutes === 60 || minutes === 90 ? bayLine(minutes) : { ...bayLine(60), id: `bay-${minutes}`, detail: `Sun, Dec 13 · ${BAY.time} · ${minutes} min`, price: bayPrice(minutes), minutes };

/** "$60" for whole dollars, "$17.99" otherwise (as in the Dec 1 cart). */
export const dollars = (n: number) => (Number.isInteger(n) ? `$${n}` : money(n));

/* ---------- Counting across lines that share a card line ---------- */

/** Punches this order takes from a card line, across every row on it (PunchDots' `pending`). */
export const pendingOn = (rows: RedeemRow[], itemId: string) => rows.filter((r) => r.pick?.item.id === itemId).reduce((n, r) => n + r.punches, 0);

/** Punches left on the row's card line before this order. */
export const leftBefore = (rows: RedeemRow[], row: RedeemRow) => row.leftAfter + pendingOn(rows, row.pick!.item.id);

/** Another card that also covers the line (WEB-1577: used after the picked one). */
export const usedAfterCard = (cards: GolferPunchCard[], row: RedeemRow) =>
    row.pick ? coveringLines(cards, row.line).find((c) => c.card.id !== row.pick!.card.id && punchesLeft(c.item) >= punchesPerUnit(c.item, row.line))?.card : undefined;

/** "90 min on a 60-min line rounds up to 2 punches." when a booking takes more than one punch. */
export const roundUpText = (row: RedeemRow) =>
    row.pick && row.perUnit > 1 && row.line.minutes && row.pick.item.minutes ? REDEEM_COPY.roundUp(row.line.minutes, row.pick.item.minutes, row.perUnit) : null;

/* ---------- Thumbnail ---------- */

const PRODUCT_SRC: Record<string, string> = {
    "ball-range-bucket-large": "shop-images/balls/range-bucket-large.jpg",
    "ball-titleist-pro-v1-sleeve": "shop-images/balls/titleist-pro-v1-sleeve.jpg",
};
const CLINIC_IMAGE = CLINICS.find((c) => c.focus === "Short game")?.image;

/** Product photo; the lounge photo for bays and the clinic art for clinics (cover). */
export const RedeemThumb = ({ line }: { line: RedeemLine }) => {
    const cover = line.kind === "activity" ? IMAGES.simLounge : line.kind === "clinic" ? CLINIC_IMAGE : undefined;
    const src = cover ?? PRODUCT_SRC[line.targetId];
    const Icon = line.kind === "activity" ? Monitor01 : ShoppingBag01;
    return (
        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary ring-1 ring-secondary ring-inset @tablet:size-20">
            {src ? <img src={src} alt="" className={cx("size-full", cover ? "object-cover" : "object-contain p-1.5")} loading="lazy" /> : <Icon className="size-8 text-fg-quaternary" aria-hidden="true" />}
        </div>
    );
};

/* ---------- One line (left column) ---------- */

/** Option 2's result under a line: "Punch card · 2 punches", or "2 punches available" when unticked. */
export const ResultBadge = ({ row }: { row: RedeemRow }) =>
    row.units > 0 ? (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-success-primary px-2 py-1 text-xs font-medium text-success-primary">
            <Ticket01 className="size-3.5" aria-hidden="true" /> Punch card · {punchWord(row.punches)}
        </span>
    ) : (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-2 py-1 text-xs font-medium text-tertiary">
            <Ticket01 className="size-3.5" aria-hidden="true" /> {punchWord(row.max * row.perUnit)} available
        </span>
    );

/** Thumb, title, detail, quantity and the price (struck when a punch pays). */
export const RedeemLineRow = ({ row, children }: { row: RedeemRow; children?: ReactNode }) => {
    const { line } = row;
    return (
        <li className="py-5">
            <div className="flex gap-4">
                <RedeemThumb line={line} />
                <div className="min-w-0 flex-1">
                    <p className="text-md font-semibold text-primary">{line.title}</p>
                    <p className="mt-0.5 text-sm text-tertiary">{line.detail}</p>
                    <p className="mt-0.5 text-sm text-tertiary">{line.qty > 1 ? `Qty ${line.qty} · ${money(line.price)} each` : "Qty 1"}</p>
                </div>
                <LinePrice amount={line.price * line.qty} credit={row.credit} className="text-md" />
            </div>
            {children && <div className="mt-3 @tablet:ml-24 @tablet:max-w-md">{children}</div>}
        </li>
    );
};

/* ---------- Pay with: the punch card checklist ---------- */

const PayRow = ({ row, rows, cards, onChange }: { row: RedeemRow; rows: RedeemRow[]; cards: GolferPunchCard[]; onChange: (units: number) => void }) => {
    const { line, max, units } = row;
    const item = row.pick!.item;
    const on = units > 0;
    const after = usedAfterCard(cards, row);
    return (
        <li className="flex flex-col gap-2 py-3">
            <AriaCheckbox isSelected={on} onChange={(v) => onChange(v ? max : 0)} className="group flex cursor-pointer items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-primary ring-1 ring-primary ring-inset transition duration-100 ease-linear group-data-[focus-visible]:ring-4 group-data-[focus-visible]:ring-brand-300/60 group-data-[selected]:bg-brand-solid group-data-[selected]:ring-0">
                    <Check className="size-3.5 text-white opacity-0 group-data-[selected]:opacity-100" strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-primary">
                        {line.qty > 1 ? `${line.qty}× ` : ""}
                        {line.title}
                    </span>
                    <span className="block text-xs text-tertiary">{on ? REDEEM_COPY.rowOn(item, row.leftAfter) : REDEEM_COPY.rowOff(line.price * line.qty, leftBefore(rows, row), item.total)}</span>
                </span>
                {on && <span className="shrink-0 text-sm font-medium text-success-primary tabular-nums">−{money(row.credit)}</span>}
            </AriaCheckbox>
            {on && max > 1 && (
                <div className="ml-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-secondary">
                    Punches
                    <PunchStepper value={units} max={max} onChange={onChange} label={`Punches on ${line.title}`} />
                    {line.qty - units > 0 && <span className="text-xs text-tertiary">Paying for {line.qty - units}</span>}
                </div>
            )}
            {on && <PunchDots item={item} pending={pendingOn(rows, item.id)} size="sm" legend={false} className="ml-8" />}
            {roundUpText(row) && <p className="ml-8 text-xs text-quaternary">{roundUpText(row)}</p>}
            {after && <p className="ml-8 text-xs text-quaternary">{REDEEM_COPY.usedAfter(after)}</p>}
        </li>
    );
};

/**
 * Pay with (Dec 1 option 2): one block per punch card that covers a line, each a checklist of its
 * lines, then the card on file. With the flag off (`punchEnabled` false) only the card on file shows.
 */
export const RedeemPayWith = ({ rows, cards, total, setUnits }: { rows: RedeemRow[]; cards: GolferPunchCard[]; total: number; setUnits: (lineId: string, units: number) => void }) => {
    const covered = rows.filter((r) => r.pick && r.max > 0);
    const blocks = [...new Map(covered.map((r) => [r.pick!.card.id, r.pick!.card])).values()];
    const used = byCard(rows);
    return (
        <Panel title="Pay with">
            <div className="flex flex-col gap-4 px-5 py-5">
                {blocks.map((card) => {
                    const mine = covered.filter((r) => r.pick!.card.id === card.id);
                    const sum = used.find((u) => u.card.id === card.id);
                    const held = mine.filter((r) => r.line.kind === "activity" && r.units > 0).reduce((n, r) => n + r.punches, 0);
                    return (
                        <section key={card.id} aria-label={REDEEM_COPY.payWithTitle(card)} className="rounded-xl ring-1 ring-secondary ring-inset">
                            <header className="flex items-center gap-3 border-b border-secondary px-4 py-3">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-primary_alt text-fg-brand-primary">
                                    <Ticket01 className="size-[18px]" aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-primary">{REDEEM_COPY.payWithTitle(card)}</span>
                                    <span className="block text-xs text-tertiary">{REDEEM_COPY.payWithHint}</span>
                                </span>
                            </header>
                            <ul className="divide-y divide-secondary px-4">
                                {mine.map((r) => (
                                    <PayRow key={r.line.id} row={r} rows={rows} cards={cards} onChange={(n) => setUnits(r.line.id, n)} />
                                ))}
                            </ul>
                            <div className="flex flex-col gap-1 border-t border-secondary px-4 py-3">
                                <span className="text-sm font-semibold text-primary">{sum ? REDEEM_COPY.coverTotal(sum.punches, sum.credit) : "Not using this card"}</span>
                                {held > 0 && (
                                    <span className="text-xs text-tertiary">
                                        {REDEEM_COPY.held(held)} {REDEEM_COPY.cancelRule(held)}
                                    </span>
                                )}
                            </div>
                        </section>
                    );
                })}
                <div className="flex items-center gap-3 rounded-xl px-4 py-3 ring-1 ring-secondary ring-inset">
                    <BrandChip brand={CARD_ON_FILE.brand} />
                    <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-primary">{total > 0 ? REDEEM_COPY.cardPays(total) : REDEEM_COPY.nothingToPay}</span>
                        <span className="block text-xs text-tertiary">{paymentLabel(CARD_ON_FILE)}</span>
                    </span>
                </div>
            </div>
        </Panel>
    );
};

/* ---------- Order summary ---------- */

export interface RedeemTotalsValue {
    subtotal: number;
    credit: number;
    punches: number;
    tax: number;
    total: number;
}

export const RedeemTotals = ({ totals, count }: { totals: RedeemTotalsValue; count: number }) => (
    <div className="flex flex-col gap-3">
        <SummaryRow label={`Subtotal · ${itemsLabel(count)}`} value={money(totals.subtotal)} />
        {totals.credit > 0 && <SummaryRow label={`Punch card · ${punchWord(totals.punches)}`} value={`−${money(totals.credit)}`} tone="success" />}
        <SummaryRow label="Tax" value={money(totals.tax)} help={<HelpTip label="About tax">Sales tax on what you pay for. Activities, clinics and punched items aren't taxed.</HelpTip>} />
        <div className="mt-1 flex items-baseline justify-between border-t border-secondary pt-4">
            <span className="text-lg font-semibold text-primary">Total</span>
            <span className="text-xl font-bold text-brand-secondary tabular-nums">{money(totals.total)}</span>
        </div>
    </div>
);
