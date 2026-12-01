/**
 * One punch card, several items in the cart (Reviews › Dec 1 – Punch cards on several items › Crane Web).
 *
 * Justin, Dec 1: "I want to use it for the range bucket but I don't want to use it on a lesson. The
 * toggle of use punch card as a whole will not work." Three ways to choose per item, on the same cart
 * and the same math (src/data/punch-cart.ts):
 *
 * 1. A switch on each item: every covered line has its own "Use a punch" switch, on by default, with a
 *    stepper when the line has more than one unit.
 * 2. Choose at payment: the lines only show the result; the punch card is a payment method with a
 *    checklist of the lines it covers.
 * 3. Ask for the big ones: everyday items apply on their own (with a switch to turn them off), lessons
 *    ask in the line, and "Punch card settings" sets what each item does. "Pro Shop only" items are
 *    paid online and the punches are kept for the counter.
 */
import { useMemo, useRef, useState, type Ref } from "react";
import { ArrowLeft, Check, Lock01, Settings01, Ticket01 } from "@untitledui/icons";
import { Button as AriaButton, Checkbox as AriaCheckbox } from "react-aria-components";
import { cx } from "@/utils/cx";
import { Button } from "@/components/base/button";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { PageHeader, Panel, WebPage } from "@/components/web/web-layout";
import { WebLink } from "@/components/web/web-router";
import {
    allOn,
    applyPunches,
    byRules,
    linesToAsk,
    matchLine,
    MULTI_ITEM_CART,
    MULTI_ITEM_CARDS,
    PUNCH_AUTO_RULES,
    punchCartTotals,
    punchCount,
    ruleFor,
    type PunchAutoRule,
    type PunchCartLine,
    type PunchChoice,
    type PunchedLine,
    type PunchRules,
} from "@/data/punch-cart";
import type { GolferPunchCard } from "@/data/punch-card-use";
import { WebShell } from "../../web-shell";
import { itemsLabel, money, paymentLabel, SAVED_PAYMENTS } from "../checkout-data";
import { BrandChip, focusRing } from "../checkout-ui";
import { dollars, leftBefore, LineRow, pendingOn, PunchLineSwitch, PunchStepper, PunchTotals, punchNoun, punchNouns } from "./multi-punch-parts";
import { PunchSettingsDialog } from "./punch-settings-dialog";

export type MultiPunchOption = 1 | 2 | 3;

export interface MultiPunchCartProps {
    option: MultiPunchOption;
    lines?: PunchCartLine[];
    cards?: GolferPunchCard[];
    /** Punches per line to start with (default: everything on for 1 and 2, by rules for 3). */
    initialChoice?: PunchChoice;
    /** Option 3: the golfer's rules by card item id (default: buckets automatic, lessons ask). */
    initialRules?: PunchRules;
    /** Option 3: lines whose question is already answered. */
    initialAnswered?: string[];
    /** Option 3: start with Punch card settings open. */
    settingsOpen?: boolean;
}

const CARD_ON_FILE = SAVED_PAYMENTS[0];
const ruleLabel = (id: PunchAutoRule) => PUNCH_AUTO_RULES.find((r) => r.id === id)?.label ?? id;

/* ---------- Option 2: the punch card as a payment method ---------- */

const ResultBadge = ({ row }: { row: PunchedLine }) =>
    row.applied > 0 ? (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-success-primary px-2 py-1 text-xs font-medium text-success-primary">
            <Ticket01 className="size-3.5" aria-hidden="true" /> Punch card · {punchCount(row.applied)}
        </span>
    ) : (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-2 py-1 text-xs font-medium text-tertiary">
            <Ticket01 className="size-3.5" aria-hidden="true" /> {punchCount(row.max)} available
        </span>
    );

const PunchPayRow = ({ row, rows, onChange }: { row: PunchedLine; rows: PunchedLine[]; onChange: (n: number) => void }) => {
    const { line, match, applied, max } = row;
    const item = match!.item;
    const on = applied > 0;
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
                    <span className="block text-xs text-tertiary">
                        {on ? `${item.label} · ${row.leftAfter} of ${item.total} left after this` : `Paying ${money(line.price * line.qty)} · ${leftBefore(rows, row)} of ${item.total} stay on the card`}
                    </span>
                </span>
                {on && <span className="shrink-0 text-sm font-medium text-success-primary tabular-nums">−{money(row.credit)}</span>}
            </AriaCheckbox>
            {on && max > 1 && (
                <div className="ml-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-secondary">
                    Punches
                    <PunchStepper value={applied} max={max} onChange={onChange} label={`Punches on ${line.title}`} />
                    {line.qty - applied > 0 && <span className="text-xs text-tertiary">Paying for {line.qty - applied}</span>}
                </div>
            )}
            {on && <PunchDots item={item} pending={pendingOn(rows, item.id)} size="sm" legend={false} className="ml-8" />}
        </li>
    );
};

const PayWithPanel = ({ rows, total, setLine }: { rows: PunchedLine[]; total: number; setLine: (id: string, n: number) => void }) => {
    const covered = rows.filter((r) => r.match && r.max > 0);
    const cards = [...new Map(covered.map((r) => [r.match!.card.id, r.match!.card])).values()];
    return (
        <Panel title="Pay with">
            <div className="flex flex-col gap-4 px-5 py-5">
                {cards.map((card) => {
                    const mine = covered.filter((r) => r.match!.card.id === card.id);
                    const punches = mine.reduce((n, r) => n + r.applied, 0);
                    const credit = mine.reduce((s, r) => s + r.credit, 0);
                    return (
                        <section key={card.id} aria-label={`${card.name} #${card.number}`} className="rounded-xl ring-1 ring-secondary ring-inset">
                            <header className="flex items-center gap-3 border-b border-secondary px-4 py-3">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-primary_alt text-fg-brand-primary">
                                    <Ticket01 className="size-[18px]" aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-primary">
                                        {card.name} #{card.number}
                                    </span>
                                    <span className="block text-xs text-tertiary">Pick what it pays for</span>
                                </span>
                            </header>
                            <ul className="divide-y divide-secondary px-4">
                                {mine.map((r) => (
                                    <PunchPayRow key={r.line.id} row={r} rows={rows} onChange={(n) => setLine(r.line.id, n)} />
                                ))}
                            </ul>
                            <div className="flex items-center justify-between gap-3 border-t border-secondary px-4 py-3 text-sm">
                                <span className="font-semibold text-primary">{punches > 0 ? `${punchCount(punches)} cover ${money(credit)}` : "Not using this card"}</span>
                            </div>
                        </section>
                    );
                })}
                <div className="flex items-center gap-3 rounded-xl px-4 py-3 ring-1 ring-secondary ring-inset">
                    <BrandChip brand={CARD_ON_FILE.brand} />
                    <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-primary">{total > 0 ? `Card on file pays ${money(total)}` : "Nothing left to pay by card"}</span>
                        <span className="block text-xs text-tertiary">{paymentLabel(CARD_ON_FILE)}</span>
                    </span>
                </div>
            </div>
        </Panel>
    );
};

/* ---------- Option 3: the inline question and its answer ---------- */

const LessonQuestion = ({ row, rows, onAnswer, questionRef }: { row: PunchedLine; rows: PunchedLine[]; onAnswer: (use: boolean) => void; questionRef?: Ref<HTMLDivElement> }) => {
    const item = row.match!.item;
    const left = leftBefore(rows, row);
    return (
        <div ref={questionRef} role="group" aria-label={`Use a ${punchNoun(item)}?`} className="rounded-lg bg-brand-primary_alt px-4 py-3 ring-1 ring-brand ring-inset">
            <div className="flex items-start gap-3">
                <Ticket01 className="mt-0.5 size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-primary">Use a {punchNoun(item)}?</p>
                    <p className="text-sm text-secondary">
                        You have {left} of {item.total} left on your {row.match!.card.name}.
                    </p>
                    <PunchDots item={item} size="sm" legend={false} className="mt-2" />
                </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 pl-8">
                <Button size="web-sm" iconLeading={Ticket01} onPress={() => onAnswer(true)}>
                    Use {punchCount(Math.min(row.line.qty, row.max))}
                </Button>
                <Button size="web-sm" color="outline" onPress={() => onAnswer(false)}>
                    Pay {dollars(row.line.price * row.line.qty)}
                </Button>
            </div>
        </div>
    );
};

const ChangeLink = ({ onPress, label }: { onPress: () => void; label: string }) => (
    <AriaButton onPress={onPress} aria-label={label} className={cx("shrink-0 cursor-pointer rounded text-sm font-semibold text-brand-secondary hover:underline", focusRing)}>
        Change
    </AriaButton>
);

const AnsweredNote = ({ row, rows, onChange }: { row: PunchedLine; rows: PunchedLine[]; onChange: () => void }) => {
    const { card, item } = row.match!;
    const used = row.applied > 0;
    return (
        <div className={cx("flex items-start gap-3 rounded-lg px-3 py-2.5 ring-1 ring-inset", used ? "bg-success-primary ring-transparent" : "bg-primary ring-secondary")}>
            <Ticket01 className={cx("mt-0.5 size-5 shrink-0", used ? "text-fg-success-secondary" : "text-fg-quaternary")} aria-hidden="true" />
            <div className="min-w-0 flex-1">
                <p className={cx("text-sm font-semibold", used ? "text-success-primary" : "text-primary")}>{used ? `Punch card · ${punchCount(row.applied)}` : `Paying ${dollars(row.line.price * row.line.qty)}`}</p>
                <p className="text-xs text-tertiary">
                    {used ? `${card.name} · ${row.leftAfter} of ${item.total} left after this` : `Your ${punchNouns(item, leftBefore(rows, row))} stay on your ${card.name}.`}
                </p>
            </div>
            <ChangeLink onPress={onChange} label={`Change how you pay for ${row.line.title}`} />
        </div>
    );
};

const ProShopOnlyNote = ({ row, rows }: { row: PunchedLine; rows: PunchedLine[] }) => (
    <div className="flex items-start gap-3 rounded-lg bg-secondary px-3 py-2.5">
        <Lock01 className="mt-0.5 size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
        <div className="min-w-0">
            <p className="text-sm font-semibold text-primary">{ruleLabel("never")} · show your card at the counter</p>
            <p className="text-xs text-tertiary">
                Paid online. Your {punchNouns(row.match!.item, leftBefore(rows, row))} stay on your {row.match!.card.name}.
            </p>
        </div>
    </div>
);

/* ---------- The page ---------- */

export const MultiPunchCart = ({ option, lines = MULTI_ITEM_CART, cards = MULTI_ITEM_CARDS, initialChoice, initialRules = {}, initialAnswered = [], settingsOpen = false }: MultiPunchCartProps) => {
    const [rules, setRules] = useState<PunchRules>(initialRules);
    const [choice, setChoice] = useState<PunchChoice>(() => initialChoice ?? (option === 3 ? byRules(lines, cards, initialRules) : allOn(lines, cards)));
    const [answered, setAnswered] = useState<string[]>(initialAnswered);
    const [settings, setSettings] = useState(settingsOpen);
    const questionRef = useRef<HTMLDivElement>(null);

    const rows = useMemo(() => applyPunches(lines, cards, choice), [lines, cards, choice]);
    const totals = punchCartTotals(rows);
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const toAsk = option === 3 ? linesToAsk(rows, rules, answered) : [];
    const asking = toAsk.length;

    const setLine = (id: string, n: number) => setChoice((c) => ({ ...c, [id]: n }));
    const answer = (id: string, use: boolean) => {
        const row = rows.find((r) => r.line.id === id);
        setLine(id, use ? (row?.max ?? 0) : 0);
        setAnswered((a) => [...a.filter((x) => x !== id), id]);
    };
    const reopen = (id: string) => {
        setLine(id, 0);
        setAnswered((a) => a.filter((x) => x !== id));
    };
    /** Option 3 settings: the item's lines follow the new rule right away. */
    const setRule = (itemId: string, rule: PunchAutoRule) => {
        setRules((r) => ({ ...r, [itemId]: rule }));
        const ids = lines.filter((l) => matchLine(cards, l)?.item.id === itemId).map((l) => l.id);
        const on = allOn(lines, cards);
        setChoice((c) => ({ ...c, ...Object.fromEntries(ids.map((id) => [id, rule === "always" ? (on[id] ?? 0) : 0])) }));
        setAnswered((a) => a.filter((x) => !ids.includes(x)));
    };
    const goToQuestion = () => {
        const el = questionRef.current;
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
    };

    /** What sits under a line, per option. */
    const control = (row: PunchedLine) => {
        if (!row.match || row.max === 0) return null;
        if (option === 1) return <PunchLineSwitch row={row} rows={rows} onChange={(n) => setLine(row.line.id, n)} />;
        if (option === 2) return <ResultBadge row={row} />;
        const rule = ruleFor(row.match.item, rules);
        if (rule === "never") return <ProShopOnlyNote row={row} rows={rows} />;
        if (rule === "always") return <PunchLineSwitch row={row} rows={rows} automatic onChange={(n) => setLine(row.line.id, n)} />;
        if (answered.includes(row.line.id)) return <AnsweredNote row={row} rows={rows} onChange={() => reopen(row.line.id)} />;
        return <LessonQuestion row={row} rows={rows} onAnswer={(use) => answer(row.line.id, use)} questionRef={toAsk[0]?.line.id === row.line.id ? questionRef : undefined} />;
    };

    const coveringCards = [...new Map(rows.filter((r) => r.match).map((r) => [r.match!.card.id, r.match!.card])).values()];
    const pending = Object.fromEntries(rows.filter((r) => r.match).map((r) => [r.match!.item.id, pendingOn(rows, r.match!.item.id)]));

    const questionsLabel = `Answer ${asking} ${asking === 1 ? "question" : "questions"}`;
    const primary = (className?: string) =>
        asking > 0 ? (
            <Button size="web-lg" color="outline-brand" fullWidth onPress={goToQuestion} className={className}>
                {questionsLabel}
            </Button>
        ) : (
            <Button size="web-lg" fullWidth className={cx("caps text-[13px]", className)}>
                Place order
            </Button>
        );
    const note = asking > 0 ? "Place order once you've answered." : totals.total > 0 ? `${paymentLabel(CARD_ON_FILE)} pays ${money(totals.total)}.` : "Your punch card covers this order. No card needed.";

    const back = (
        <WebLink href="/shop" className={cx("inline-flex items-center gap-1.5 rounded text-sm font-semibold text-brand-secondary hover:underline", focusRing)}>
            <ArrowLeft className="size-4" aria-hidden="true" /> Continue Shopping
        </WebLink>
    );

    return (
        <WebShell active="shop">
            <WebPage width="content">
                <PageHeader back={back} eyebrow="Your order" title="Your Cart" subtitle="Review your items before you place your order." />

                <div className="mt-8 grid grid-cols-1 gap-6 @desktop:grid-cols-[minmax(0,1fr)_380px] @desktop:gap-8">
                    {/* Left: lines */}
                    <div className="flex min-w-0 flex-col gap-4">
                        <Panel title={itemsLabel(count)}>
                            <ul className="divide-y divide-secondary px-5">
                                {rows.map((r) => (
                                    <LineRow key={r.line.id} row={r}>
                                        {control(r)}
                                    </LineRow>
                                ))}
                            </ul>
                        </Panel>
                    </div>

                    {/* Right: pay with (option 2), summary, settings (option 3) */}
                    <aside className="flex flex-col gap-4 @desktop:sticky @desktop:top-[140px] @desktop:self-start">
                        {option === 2 && <PayWithPanel rows={rows} total={totals.total} setLine={setLine} />}
                        <Panel title="Order summary">
                            <div className="px-5 py-5">
                                <PunchTotals totals={totals} count={count} />
                            </div>
                        </Panel>
                        <div className="hidden flex-col gap-3 @desktop:flex">
                            {primary()}
                            <p className="text-center text-sm text-tertiary">{note}</p>
                        </div>
                        {option === 3 && (
                            <Panel>
                                <div className="flex flex-col gap-3 px-5 py-4">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                                        <Ticket01 className="size-4 text-fg-brand-primary" aria-hidden="true" />
                                        {coveringCards.map((c) => c.name).join(", ")}
                                    </div>
                                    <ul className="flex flex-col gap-1 text-sm">
                                        {coveringCards.flatMap((c) =>
                                            c.items.map((i) => (
                                                <li key={i.id} className="flex justify-between gap-3">
                                                    <span className="truncate text-tertiary">{i.label}</span>
                                                    <span className="shrink-0 font-medium text-secondary">{ruleLabel(ruleFor(i, rules))}</span>
                                                </li>
                                            )),
                                        )}
                                    </ul>
                                    <Button size="web-sm" color="outline" iconLeading={Settings01} onPress={() => setSettings(true)} className="self-start">
                                        Punch card settings
                                    </Button>
                                </div>
                            </Panel>
                        )}
                    </aside>
                </div>

                {/* Mobile / tablet: sticky bar */}
                <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-secondary bg-primary px-4 pt-3 pb-4 @tablet:-mx-8 @tablet:px-8 @desktop:hidden">
                    <div className="mb-2 flex items-baseline justify-between text-sm">
                        <span className="text-tertiary">{asking > 0 ? "Place order once you've answered" : `Total · ${itemsLabel(count)}${totals.punches ? ` · ${punchCount(totals.punches)}` : ""}`}</span>
                        <span className="text-lg font-bold text-brand-secondary tabular-nums">{money(totals.total)}</span>
                    </div>
                    {primary()}
                </div>
            </WebPage>

            {option === 3 && <PunchSettingsDialog isOpen={settings} onOpenChange={setSettings} cards={coveringCards} rules={rules} onRuleChange={setRule} pending={pending} />}
        </WebShell>
    );
};
