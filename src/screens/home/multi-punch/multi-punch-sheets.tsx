import { Checkbox as AriaCheckbox } from "react-aria-components";
import { Check } from "@untitledui/icons";
import { Button } from "@/components/base/button";
import { SegmentedControl } from "@/components/base/segmented-control";
import { BottomSheet } from "@/components/overlays/bottom-sheet";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { currency } from "@/data/crane";
import { PUNCH_AUTO_RULES, punchCount, ruleFor, type PunchAutoRule, type PunchedLine, type PunchRules } from "@/data/punch-cart";
import { punchesLeft, type GolferPunchCard } from "@/data/punch-card-use";
import { LineThumb } from "./multi-punch-parts";
import { PunchStepper } from "./punch-stepper";

/* ---------- Option 2: Use punches on ---------- */

export interface UsePunchesSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    card: GolferPunchCard;
    rows: PunchedLine[];
    /** Set the punches on one line (0 = pay for it). */
    onChange: (lineId: string, punches: number) => void;
}

/** A checklist of the lines the card covers. Each has a check, a stepper for qty > 1, and what's left after. */
export const UsePunchesSheet = ({ isOpen, onOpenChange, card, rows, onChange }: UsePunchesSheetProps) => {
    const covered = rows.filter((r) => r.match?.card.id === card.id);
    const punches = covered.reduce((n, r) => n + r.applied, 0);
    const credit = covered.reduce((n, r) => n + r.credit, 0);
    return (
        <BottomSheet
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            title="Use punches on"
            footer={
                <div className="flex flex-col gap-3">
                    <div className="flex items-baseline justify-between text-ios-subheadline tabular-nums">
                        <span className="text-tertiary">{punches ? punchCount(punches) : "No punches"}</span>
                        <span className="font-semibold text-brand-secondary">{credit ? `−${currency(credit)}` : currency(0)}</span>
                    </div>
                    <Button size="lg" fullWidth onPress={() => onOpenChange(false)}>
                        Done
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-3 px-5 pt-4 pb-5">
                <p className="text-ios-footnote text-tertiary">
                    {card.name} · #{card.number}. Uncheck anything you'd rather pay for.
                </p>
                {covered.map((r) => {
                    const item = r.match!.item;
                    const on = r.applied > 0;
                    return (
                        <div key={r.line.id} className="rounded-ios-card bg-secondary px-3.5 py-3">
                            <AriaCheckbox
                                isSelected={on}
                                isDisabled={r.max === 0}
                                onChange={(v) => onChange(r.line.id, v ? r.max : 0)}
                                className="group flex cursor-pointer items-center gap-3 outline-none disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <span className="flex size-[24px] shrink-0 items-center justify-center rounded-full bg-primary ring-1 ring-primary transition duration-100 ease-linear group-data-[focus-visible]:ring-4 group-data-[focus-visible]:ring-brand-300/60 group-data-[selected]:bg-brand-solid group-data-[selected]:ring-0">
                                    <Check className="size-3.5 text-white opacity-0 group-data-[selected]:opacity-100" strokeWidth={3} aria-hidden="true" />
                                </span>
                                <LineThumb line={r.line} size="md" />
                                <span className="min-w-0 flex-1">
                                    <span className="block text-ios-headline text-primary">{r.line.title}</span>
                                    <span className="block text-ios-footnote text-tertiary tabular-nums">
                                        {on ? `${punchCount(r.applied)} · −${currency(r.credit)}` : `Pay ${currency(r.charged)}`}
                                    </span>
                                </span>
                            </AriaCheckbox>
                            <div className="mt-3 flex flex-col gap-2 pl-9">
                                {on && r.max > 1 && <PunchStepper value={r.applied} max={r.max} onChange={(n) => onChange(r.line.id, n)} aria-label={`Punches on ${r.line.title}`} />}
                                <PunchDots item={item} pending={r.applied} size="sm" legend={false} />
                                <p className="text-ios-footnote text-tertiary tabular-nums">
                                    {item.label !== r.line.title && `${item.label} · `}<span className="font-semibold text-primary">{on ? r.leftAfter : punchesLeft(item)}</span> of {item.total} left{on ? " after this" : ""}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </BottomSheet>
    );
};

/* ---------- Option 3: Punch card settings ---------- */

export interface PunchSettingsSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    card: GolferPunchCard;
    rules: PunchRules;
    onRuleChange: (itemId: string, rule: PunchAutoRule) => void;
}

/** Per card item, what checkout does: apply it automatically, ask first, or keep it for the Pro Shop. */
export const PunchSettingsSheet = ({ isOpen, onOpenChange, card, rules, onRuleChange }: PunchSettingsSheetProps) => (
    <BottomSheet
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        title="Punch card settings"
        footer={
            <Button size="lg" fullWidth onPress={() => onOpenChange(false)}>
                Done
            </Button>
        }
    >
        <div className="flex flex-col gap-4 px-5 pt-4 pb-5">
            <p className="text-ios-footnote text-tertiary">
                {card.name} · #{card.number}. Choose what checkout does with each item. Changes apply to this cart too.
            </p>
            {card.items.map((item) => {
                const rule = ruleFor(item, rules);
                return (
                    <div key={item.id} className="flex flex-col gap-2.5 rounded-ios-card bg-secondary px-3.5 py-3">
                        <div className="flex items-baseline justify-between gap-3">
                            <span className="text-ios-headline text-primary">{item.label}</span>
                            <span className="shrink-0 text-ios-footnote text-tertiary tabular-nums">
                                <span className="font-semibold text-primary">{punchesLeft(item)}</span> of {item.total} left
                            </span>
                        </div>
                        <SegmentedControl
                            aria-label={`At checkout, ${item.label}`}
                            options={PUNCH_AUTO_RULES.map((r) => ({ id: r.id, label: r.label }))}
                            value={rule}
                            onChange={(id) => onRuleChange(item.id, id as PunchAutoRule)}
                        />
                        <p className="text-ios-footnote text-tertiary">{PUNCH_AUTO_RULES.find((r) => r.id === rule)?.blurb}</p>
                    </div>
                );
            })}
        </div>
    </BottomSheet>
);
