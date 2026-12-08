import { Checkbox as AriaCheckbox } from "react-aria-components";
import { Check } from "@untitledui/icons";
import { Button } from "@/components/base/button";
import { KeyValueRow } from "@/components/lists/list";
import { BottomSheet } from "@/components/overlays/bottom-sheet";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { currency } from "@/data/crane";
import type { GolferPunchCard } from "@/data/punch-card-use";
import { REDEEM_COPY, punchWord, type RedeemRow } from "@/data/punch-redeem";
import { PunchStepper } from "../multi-punch/punch-stepper";
import { nextCard, roundUpNote } from "./redeem-parts";
export interface UsePunchesSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    card: GolferPunchCard;
    rows: RedeemRow[];
    /** Every card in play, for "… is used after this card". */
    cards: GolferPunchCard[];
    /** Set the units ticked on one line (0 = pay for it). */
    onChange: (lineId: string, units: number) => void;
}

/**
 * "Use punches on" (Dec 1 option 2's sheet): a white card per line this card pays for (Justin Dec 8,
 * option B "line cards"). The title runs full width with the check on the right; Punches / Covers /
 * Left on the card are label and value rows with the card line's dots; the stepper and notes sit last.
 * Every fact is its own full-width row, so larger text grows the card's height instead of squeezing.
 */
export const UsePunchesSheet = ({ isOpen, onOpenChange, card, rows, cards, onChange }: UsePunchesSheetProps) => {
    const mine = rows.filter((r) => r.pick?.card.id === card.id && r.max > 0);
    const punches = mine.reduce((n, r) => n + r.punches, 0);
    const credit = mine.reduce((n, r) => n + r.credit, 0);
    return (
        <BottomSheet
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            title="Use punches on"
            footer={
                <div className="flex flex-col gap-3">
                    <div className="flex items-baseline justify-between text-ios-subheadline tabular-nums">
                        <span className="text-tertiary">{punches ? REDEEM_COPY.coverTotal(punches, credit) : "No punches"}</span>
                        <span className="font-semibold text-brand-secondary">{credit ? `−${currency(credit)}` : currency(0)}</span>
                    </div>
                    <Button size="lg" fullWidth onPress={() => onOpenChange(false)}>
                        Done
                    </Button>
                </div>
            }
        >
            <div className="flex flex-col gap-3 px-5 pt-4 pb-5">
                <div>
                    <div className="text-ios-headline text-primary">{REDEEM_COPY.payWithTitle(card)}</div>
                    <p className="text-ios-footnote text-tertiary">{REDEEM_COPY.payWithHint}</p>
                </div>
                {mine.map((r) => {
                    const item = r.pick!.item;
                    const on = r.units > 0;
                    const after = nextCard(r, cards);
                    const notes = [roundUpNote(r), after ? `${REDEEM_COPY.usedAfter(after)}.` : undefined].filter(Boolean) as string[];
                    const stepper = on && r.max > 1;
                    return (
                        <div key={r.line.id} className="rounded-ios-card bg-primary ring-1 ring-secondary">
                            <AriaCheckbox
                                isSelected={on}
                                onChange={(v) => onChange(r.line.id, v ? r.max : 0)}
                                className="group flex w-full cursor-pointer items-start gap-3 px-4 pt-3.5 pb-3 text-left outline-none disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <span className="flex min-w-0 flex-1 flex-col">
                                    <span className="text-ios-headline text-primary">{r.line.title}</span>
                                    <span className="text-ios-footnote text-tertiary">{r.line.detail}</span>
                                </span>
                                <span className="mt-px flex size-[24px] shrink-0 items-center justify-center rounded-full bg-primary ring-1 ring-primary transition duration-100 ease-linear group-data-[focus-visible]:ring-4 group-data-[focus-visible]:ring-brand-300/60 group-data-[selected]:bg-brand-solid group-data-[selected]:ring-0">
                                    <Check className="size-3.5 text-white opacity-0 group-data-[selected]:opacity-100" strokeWidth={3} aria-hidden="true" />
                                </span>
                            </AriaCheckbox>
                            <div className="border-t border-secondary px-4 py-1">
                                <KeyValueRow label={on ? "Punches" : "Card on file"} value={on ? punchWord(r.punches) : `Pay ${currency(r.charged)}`} />
                                {on && <KeyValueRow label="Covers" value={`−${currency(r.credit)}`} />}
                                <KeyValueRow label="Left on the card" value={`${r.leftAfter} of ${item.total}`} />
                                <PunchDots item={item} pending={r.punches} size="sm" legend={false} className="pb-2.5" />
                            </div>
                            {(stepper || notes.length > 0) && (
                                <div className="flex flex-col gap-2 border-t border-secondary px-4 py-3">
                                    {stepper && <PunchStepper value={r.units} max={r.max} onChange={(n) => onChange(r.line.id, n)} aria-label={`Punches on ${r.line.title}`} />}
                                    {notes.map((n) => (
                                        <p key={n} className="text-ios-footnote text-tertiary">
                                            {n}
                                        </p>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </BottomSheet>
    );
};
