import { Checkbox as AriaCheckbox } from "react-aria-components";
import { Check } from "@untitledui/icons";
import { Button } from "@/components/base/button";
import { BottomSheet } from "@/components/overlays/bottom-sheet";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { currency } from "@/data/crane";
import type { GolferPunchCard } from "@/data/punch-card-use";
import { REDEEM_COPY, punchWord, type RedeemRow } from "@/data/punch-redeem";
import { PunchStepper } from "../multi-punch/punch-stepper";
import { LineThumb, nextCard, roundUpNote } from "./redeem-parts";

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
 * "Use punches on" (Dec 1 option 2's sheet): a checklist of the lines this card pays for. Each has a
 * check, a stepper when there's more than one, the card line's dots and what's left after.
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
                    const roundUp = roundUpNote(r);
                    return (
                        <div key={r.line.id} className="rounded-ios-card bg-secondary px-3.5 py-3">
                            <AriaCheckbox
                                isSelected={on}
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
                                        {on ? `${punchWord(r.punches)} · −${currency(r.credit)}` : `Pay ${currency(r.charged)}`}
                                    </span>
                                </span>
                            </AriaCheckbox>
                            <div className="mt-3 flex flex-col gap-2 pl-9">
                                {on && r.max > 1 && <PunchStepper value={r.units} max={r.max} onChange={(n) => onChange(r.line.id, n)} aria-label={`Punches on ${r.line.title}`} />}
                                <PunchDots item={item} pending={r.punches} size="sm" legend={false} />
                                <p className="text-ios-footnote text-tertiary tabular-nums">
                                    {on ? REDEEM_COPY.rowOn(item, r.leftAfter) : REDEEM_COPY.rowOff(r.charged, r.leftAfter, item.total)}
                                </p>
                                {roundUp && <p className="text-ios-footnote text-tertiary">{roundUp}</p>}
                                {after && <p className="text-ios-footnote text-tertiary">{REDEEM_COPY.usedAfter(after)}</p>}
                            </div>
                        </div>
                    );
                })}
            </div>
        </BottomSheet>
    );
};
