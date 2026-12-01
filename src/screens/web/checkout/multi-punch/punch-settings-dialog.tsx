/**
 * Option 3's "Punch card settings": per card item, what checkout does with it (PUNCH_AUTO_RULES:
 * apply automatically, ask each time, or Pro Shop only). Changes apply to the cart as they're made.
 */
import { Button } from "@/components/base/button";
import { SegmentedControl } from "@/components/base/segmented-control";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { WebDialog } from "@/components/web/web-dialog";
import { PUNCH_AUTO_RULES, ruleFor, type PunchAutoRule, type PunchRules } from "@/data/punch-cart";
import { punchesLeft, type GolferPunchCard } from "@/data/punch-card-use";

export interface PunchSettingsDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    /** The cards that cover something in the cart. */
    cards: GolferPunchCard[];
    rules: PunchRules;
    onRuleChange: (itemId: string, rule: PunchAutoRule) => void;
    /** Punches this order takes, by card item id (drawn as "this booking" dots). */
    pending?: Record<string, number>;
}

export const PunchSettingsDialog = ({ isOpen, onOpenChange, cards, rules, onRuleChange, pending = {} }: PunchSettingsDialogProps) => (
    <WebDialog
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        title="Punch card settings"
        description="Choose what checkout does with each item. Your cart updates as you go."
        size="lg"
        footer={
            <Button size="web-md" onPress={() => onOpenChange(false)}>
                Done
            </Button>
        }
    >
        <div className="flex flex-col gap-6">
            {cards.map((card) => (
                <section key={card.id} className="flex flex-col gap-3">
                    <h3 className="text-md font-semibold text-primary">
                        {card.name} <span className="font-normal text-tertiary">#{card.number}</span>
                    </h3>
                    <ul className="flex flex-col divide-y divide-secondary rounded-xl ring-1 ring-secondary ring-inset">
                        {card.items.map((item) => {
                            const rule = ruleFor(item, rules);
                            const blurb = PUNCH_AUTO_RULES.find((r) => r.id === rule)?.blurb;
                            return (
                                <li key={item.id} className="flex flex-col gap-3 px-4 py-4">
                                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-primary">{item.label}</p>
                                            <p className="text-xs text-tertiary">
                                                {punchesLeft(item)} of {item.total} left
                                            </p>
                                        </div>
                                        <PunchDots item={item} pending={pending[item.id] ?? 0} size="sm" legend={false} className="pt-1" />
                                    </div>
                                    <SegmentedControl
                                        aria-label={`What checkout does with ${item.label}`}
                                        options={PUNCH_AUTO_RULES.map((r) => ({ id: r.id, label: r.label }))}
                                        value={rule}
                                        onChange={(id) => onRuleChange(item.id, id as PunchAutoRule)}
                                    />
                                    {blurb && <p className="text-xs text-tertiary">{blurb}</p>}
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
        </div>
    </WebDialog>
);
