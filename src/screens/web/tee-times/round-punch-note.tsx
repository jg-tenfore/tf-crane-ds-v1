import { Ticket01 } from "@untitledui/icons";
import { cx } from "@/utils/cx";
import { WebLink } from "@/components/web/web-router";
import { punchesLeft, punchForRounds } from "@/data/punch-card-use";
import { usePunchCards } from "../punch-cards-store";
import { RegisterCodeCompact } from "../punch-code-ui";
import { focusRing } from "./tee-times-ui";

/**
 * Punch cards on tee times (Nov 30): nothing is redeemed online. Booking only reminds the golfer
 * they have rounds on a card; the pro shop uses a punch when they check in. Renders nothing when
 * no card has an "Any round" punch left.
 *
 * - `banner`: the tee sheet and My Rounds.
 * - `inline`: checkout's summary and the confirmation's payment details.
 */
export const RoundPunchNote = ({ variant = "banner", withCode, className }: { variant?: "banner" | "inline"; /** Inline only: the card's register code for check-in (confirmation). */ withCode?: boolean; className?: string }) => {
    const match = punchForRounds(usePunchCards().cards);
    if (!match) return null;
    const { card, item } = match;
    const left = `${punchesLeft(item)} of ${item.total} rounds left`;

    if (variant === "inline") {
        const n = punchesLeft(item);
        return (
            <div className={cx("flex flex-col gap-3 rounded-lg bg-success-primary px-3.5 py-3", className)}>
                <div className="flex items-start gap-2.5">
                    <Ticket01 className="mt-0.5 size-5 shrink-0 text-fg-success-secondary" aria-hidden="true" />
                    <div className="min-w-0 text-sm">
                        <p className="font-semibold text-success-primary">Use your punch card at check-in</p>
                        <p className="text-tertiary">
                            {card.name} · {left}, {n - 1} after this round. The pro shop takes the punch when you check in. Nothing is used online.
                        </p>
                    </div>
                </div>
                {withCode && <RegisterCodeCompact card={card} caption={`Show this when you check in. The pro shop punches 1 round. ${left}.`} />}
            </div>
        );
    }

    return (
        <div className={cx("flex flex-col gap-2 rounded-xl bg-success-primary px-4 py-3 @tablet:flex-row @tablet:items-center @tablet:gap-3", className)}>
            <span className="flex min-w-0 flex-1 items-start gap-2.5 @tablet:items-center">
                <Ticket01 className="mt-0.5 size-5 shrink-0 text-fg-success-secondary @tablet:mt-0" aria-hidden="true" />
                <span className="text-sm text-secondary">
                    <span className="font-semibold text-success-primary">
                        {card.name} · {left}.
                    </span>{" "}
                    Book as usual. The pro shop uses a punch when you check in.
                </span>
            </span>
            <WebLink href="/account/wallet" className={cx("ml-7.5 shrink-0 rounded text-sm font-semibold text-brand-secondary hover:underline @tablet:ml-0", focusRing)}>
                See your card
            </WebLink>
        </div>
    );
};
