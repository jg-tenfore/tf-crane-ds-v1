import { useMemo, useRef, useState, type Ref } from "react";
import { Button as AriaButton } from "react-aria-components";
import { CheckCircle, ChevronRight, HelpCircle, Lock01, Ticket01 } from "@untitledui/icons";
import { Button } from "@/components/base/button";
import { Card, IconTile, Section } from "@/components/base/card";
import { Screen } from "@/components/device/screen";
import { NavigationBar } from "@/components/navigation/navigation-bar";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { useStack } from "@/components/prototype/stack-navigator";
import { currency } from "@/data/crane";
import {
    MULTI_ITEM_CARDS,
    MULTI_ITEM_CART,
    PUNCH_AUTO_RULES,
    allOn,
    applyPunches,
    byRules,
    linesToAsk,
    matchLine,
    punchCartTotals,
    punchCount,
    ruleFor,
    type PunchAutoRule,
    type PunchCartLine,
    type PunchChoice,
    type PunchedLine,
    type PunchRules,
} from "@/data/punch-cart";
import { punchesLeft, type GolferPunchCard } from "@/data/punch-card-use";
import { cx } from "@/utils/cx";
import type { OrderResult } from "../cart-screen";
import { LineCard, LineResultTag, PunchCardSection, PunchSwitchRow, SavedCardRow, SummarySection, itemsInCart, leftLine } from "./multi-punch-parts";
import { PunchSettingsSheet, UsePunchesSheet } from "./multi-punch-sheets";

export type MultiPunchOption = 1 | 2 | 3;

/** Option 3: how the golfer answered a line's question. */
export type PunchAnswer = "use" | "pay";

export interface MultiPunchCartScreenProps {
    /** 1 = a switch on each item · 2 = choose at payment · 3 = ask for the big ones. */
    option: MultiPunchOption;
    lines?: PunchCartLine[];
    cards?: GolferPunchCard[];
    /** Options 1 and 2: punches per line to start with (default: everything on). */
    initialChoice?: PunchChoice;
    /** Option 2: open "Use punches on". */
    initialSheetOpen?: boolean;
    /** Option 3: lines already answered, by line id. */
    initialAnswers?: Record<string, PunchAnswer>;
    /** Option 3: the golfer's rules by card item id (default: buckets automatic, lessons ask). */
    initialRules?: PunchRules;
    /** Option 3: open Punch card settings. */
    initialSettingsOpen?: boolean;
}

/** The card's items that don't apply on their own: "Any pro · 45 min lesson: Ask me". */
const rulesSummary = (card: GolferPunchCard | undefined, rules: PunchRules) => {
    const odd = (card?.items ?? []).filter((i) => ruleFor(i, rules) !== "always");
    if (!odd.length) return `Everything: ${PUNCH_AUTO_RULES[0].label}`;
    return odd.map((i) => `${i.label}: ${PUNCH_AUTO_RULES.find((r) => r.id === ruleFor(i, rules))?.label}`).join(" · ");
};

/**
 * Cart with one punch card covering several items (Reviews › Dec 1). No order-level "Use punch card"
 * switch: each option lets the golfer use the card on the range buckets and pay for the lesson.
 *
 * 1. A switch on each covered line ("Use a punch"), with a stepper when there's more than one.
 * 2. Lines show the result; the card is a payment row in Pay with that opens a "Use punches on" checklist.
 * 3. Rules per card item: buckets apply on their own (with a switch), lessons ask inline first, and an
 *    item set to Pro Shop only stays paid online. Punch card settings changes the rules and the cart.
 */
export const MultiPunchCartScreen = ({
    option,
    lines = MULTI_ITEM_CART,
    cards = MULTI_ITEM_CARDS,
    initialChoice,
    initialSheetOpen,
    initialAnswers = {},
    initialRules = {},
    initialSettingsOpen,
}: MultiPunchCartScreenProps) => {
    const stack = useStack();
    const [paying, setPaying] = useState(false);

    /* Options 1 and 2: the choice itself. */
    const [choice, setChoice] = useState<PunchChoice>(() => initialChoice ?? allOn(lines, cards));
    const [sheetOpen, setSheetOpen] = useState(!!initialSheetOpen);

    /* Option 3: rules, answers and per-line switches on top of the rules. */
    const [rules, setRules] = useState<PunchRules>(initialRules);
    const [answers, setAnswers] = useState<Record<string, PunchAnswer>>(initialAnswers);
    const [overrides, setOverrides] = useState<PunchChoice>({});
    const [settingsOpen, setSettingsOpen] = useState(!!initialSettingsOpen);
    const [flash, setFlash] = useState(false);
    const askRef = useRef<HTMLDivElement>(null);

    const full = useMemo(() => allOn(lines, cards), [lines, cards]);

    const effective = useMemo<PunchChoice>(() => {
        if (option !== 3) return choice;
        const base = byRules(lines, cards, rules);
        const out: PunchChoice = { ...base };
        for (const l of lines) {
            const m = matchLine(cards, l);
            const rule = m ? ruleFor(m.item, rules) : undefined;
            if (rule === "never") out[l.id] = 0;
            else if (rule === "ask" && answers[l.id]) out[l.id] = answers[l.id] === "use" ? (overrides[l.id] ?? full[l.id] ?? 0) : 0;
            else if (rule === "always" && l.id in overrides) out[l.id] = overrides[l.id];
        }
        return out;
    }, [option, choice, lines, cards, rules, answers, overrides, full]);

    const rows = useMemo(() => applyPunches(lines, cards, effective), [lines, cards, effective]);
    const totals = punchCartTotals(rows);
    const toAsk = option === 3 ? linesToAsk(rows, rules, Object.keys(answers)) : [];
    const card = rows.find((r) => r.match)?.match?.card;

    const setLine = (id: string, n: number) => (option === 3 ? setOverrides((o) => ({ ...o, [id]: n })) : setChoice((c) => ({ ...c, [id]: n })));

    /** A rule change resets that item's lines: their switches and answers start over from the new rule. */
    const changeRule = (itemId: string, rule: PunchAutoRule) => {
        setRules((r) => ({ ...r, [itemId]: rule }));
        const ids = lines.filter((l) => matchLine(cards, l)?.item.id === itemId).map((l) => l.id);
        const drop = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).filter(([k]) => !ids.includes(k)));
        setOverrides(drop);
        setAnswers(drop);
    };

    const answer = (id: string, a: PunchAnswer | undefined) =>
        setAnswers((prev) => {
            const next = { ...prev };
            if (a) next[id] = a;
            else delete next[id];
            return next;
        });

    const goToQuestion = () => {
        askRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        setFlash(true);
        window.setTimeout(() => setFlash(false), 1400);
    };

    const complete = () => {
        setPaying(true);
        window.setTimeout(() => {
            const first = itemsInCart(rows).find((i) => i.applied > 0);
            const result: OrderResult = {
                orderNumber: "SG-100490",
                cardId: card?.id,
                cardName: card?.name,
                lines: rows.map((r) => ({ title: r.line.title, detail: r.line.detail, qty: r.line.qty, price: r.line.price, covered: r.applied })),
                tax: totals.tax,
                total: totals.total,
                punches: totals.punches,
                leftAfter: first ? `${first.leftAfter} of ${first.item.total} left` : undefined,
            };
            setPaying(false);
            stack.replace("order-complete", { result });
        }, 900);
    };

    const nav = <NavigationBar backLabel="Home" onBack={stack.pop} title="Cart" />;

    const footer =
        toAsk.length > 0 ? (
            <Button size="lg" fullWidth iconLeading={HelpCircle} onPress={goToQuestion}>
                Answer {toAsk.length === 1 ? "1 question" : `${toAsk.length} questions`}
            </Button>
        ) : totals.total > 0 ? (
            <Button size="lg" fullWidth iconLeading={Lock01} isLoading={paying} onPress={complete}>
                Pay {currency(totals.total)}
            </Button>
        ) : (
            <Button size="lg" fullWidth iconLeading={CheckCircle} isLoading={paying} onPress={complete}>
                Complete order
            </Button>
        );

    /** The control under a line, per option. */
    const control = (row: PunchedLine) => {
        if (!row.match) return undefined;
        if (option === 1) return <PunchSwitchRow row={row} onChange={(n) => setLine(row.line.id, n)} isDisabled={paying} />;
        if (option !== 3) return undefined;
        const rule = ruleFor(row.match.item, rules);
        if (rule === "never") return <ProShopOnly row={row} />;
        if (rule === "always") return <PunchSwitchRow row={row} onChange={(n) => setLine(row.line.id, n)} isDisabled={paying} />;
        if (row.max === 0) return <PunchSwitchRow row={row} onChange={() => {}} />;
        const a = answers[row.line.id];
        if (!a)
            return (
                <AskCard
                    ref={toAsk[0]?.line.id === row.line.id ? askRef : undefined}
                    row={row}
                    flash={flash && toAsk[0]?.line.id === row.line.id}
                    onUse={() => answer(row.line.id, "use")}
                    onPay={() => answer(row.line.id, "pay")}
                />
            );
        return <Answered row={row} onChange={() => answer(row.line.id, undefined)} />;
    };

    return (
        <Screen nav={nav} footer={footer}>
            <div className="space-y-6 pt-4">
                <Section title="Items">
                    <div className="flex flex-col gap-3">
                        {rows.map((row) => (
                            <LineCard key={row.line.id} row={row} tag={option === 2 ? <LineResultTag row={row} /> : undefined}>
                                {control(row)}
                            </LineCard>
                        ))}
                    </div>
                </Section>

                {option !== 2 && <PunchCardSection rows={rows} onSettings={option === 3 ? () => setSettingsOpen(true) : undefined} settingsSummary={option === 3 ? rulesSummary(card, rules) : undefined} />}

                <SummarySection totals={totals} />

                <Section title="Pay with">
                    <div className="flex flex-col gap-3">
                        {option === 2 && card && <PunchPaymentRow rows={rows} card={card} onPress={() => setSheetOpen(true)} />}
                        <SavedCardRow total={totals.total} />
                    </div>
                </Section>
            </div>

            {option === 2 && card && <UsePunchesSheet isOpen={sheetOpen} onOpenChange={setSheetOpen} card={card} rows={rows} onChange={setLine} />}
            {option === 3 && card && <PunchSettingsSheet isOpen={settingsOpen} onOpenChange={setSettingsOpen} card={card} rules={rules} onRuleChange={changeRule} />}
        </Screen>
    );
};

/* ---------- Option 2: the punch card as a payment row ---------- */

const PunchPaymentRow = ({ rows, card, onPress }: { rows: PunchedLine[]; card: GolferPunchCard; onPress: () => void }) => {
    const mine = rows.filter((r) => r.match?.card.id === card.id);
    const punches = mine.reduce((n, r) => n + r.applied, 0);
    const credit = mine.reduce((n, r) => n + r.credit, 0);
    const available = mine.reduce((n, r) => n + r.max, 0);
    return (
        <AriaButton
            onPress={onPress}
            aria-label={`${card.name}, ${punches ? `${punchCount(punches)}, minus ${currency(credit)}` : "not used"}. Choose what to use it on.`}
            className="press-scale flex w-full cursor-pointer items-center gap-3 rounded-ios-card bg-primary p-4 text-left shadow-ios-card ring-1 ring-secondary/60 outline-none transition duration-100 ease-linear data-[focus-visible]:ring-4 data-[focus-visible]:ring-brand-300/60 data-[pressed]:bg-primary_hover"
        >
            <IconTile icon={Ticket01} shape="circle" />
            <span className="min-w-0 flex-1">
                <span className="block text-ios-headline text-primary">{card.name}</span>
                <span className="block text-ios-footnote text-tertiary">{punches ? punchCount(punches) : `Not used · ${punchCount(available)} available`}</span>
            </span>
            <span className={cx("shrink-0 text-ios-headline tabular-nums", punches ? "text-brand-secondary" : "text-tertiary")}>{punches ? `−${currency(credit)}` : currency(0)}</span>
            <ChevronRight className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
        </AriaButton>
    );
};

/* ---------- Option 3: question, answer, Pro Shop only ---------- */

interface AskCardProps {
    row: PunchedLine;
    flash?: boolean;
    onUse: () => void;
    onPay: () => void;
    ref?: Ref<HTMLDivElement>;
}

/** "Use a lesson punch? 3 of 4 left" with [Use 1 punch] [Pay $90]. */
const AskCard = ({ row, flash, onUse, onPay, ref }: AskCardProps) => {
    const item = row.match!.item;
    const question = item.kind === "lesson" ? "Use a lesson punch?" : row.max === 1 ? "Use a punch?" : `Use ${row.max} punches?`;
    return (
        <div
            ref={ref}
            className={cx("-mx-1 scroll-mt-24 rounded-ios-control bg-secondary p-3.5 ring-brand transition duration-300 ease-linear ring-inset", flash ? "ring-2" : "ring-1")}
        >
            <div className="flex items-baseline justify-between gap-3">
                <span className="text-ios-headline text-primary">{question}</span>
                <span className="shrink-0 text-ios-footnote text-secondary tabular-nums">
                    <span className="font-semibold text-primary">{punchesLeft(item)}</span> of {item.total} left
                </span>
            </div>
            <p className="text-ios-footnote text-secondary">
                {row.match!.card.name} · {item.label}
            </p>
            <PunchDots item={item} pending={row.max} size="sm" legend={false} className="mt-2.5" />
            <div className="mt-3 flex gap-2">
                <Button size="md" className="flex-1" onPress={onUse}>
                    Use {punchCount(row.max)}
                </Button>
                <Button size="md" color="outline" className="flex-1" onPress={onPay}>
                    Pay {currency(row.line.price * row.line.qty)}
                </Button>
            </div>
        </div>
    );
};

/** After answering: the result, and Change to ask again. */
const Answered = ({ row, onChange }: { row: PunchedLine; onChange: () => void }) => (
    <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
            <div className="text-ios-body text-primary">{row.applied ? `Using ${punchCount(row.applied)}` : `Paying ${currency(row.charged)}`}</div>
            <div className="text-ios-footnote text-tertiary">{leftLine(row)}</div>
        </div>
        <Button size="sm" color="plain" onPress={onChange}>
            Change
        </Button>
    </div>
);

/** A card item set to Pro Shop only: locked, paid online, punches kept for the counter. */
const ProShopOnly = ({ row }: { row: PunchedLine }) => (
    <div className="flex items-start gap-2.5">
        <Lock01 className="mt-0.5 size-4 shrink-0 text-fg-quaternary" aria-hidden="true" />
        <div className="min-w-0 flex-1">
            <div className="text-ios-subheadline text-primary">Pro Shop only · show your card at the counter</div>
            <div className="text-ios-footnote text-tertiary">
                {row.match!.card.name} · {punchesLeft(row.match!.item)} of {row.match!.item.total} left · Paid online today
            </div>
        </div>
    </div>
);
