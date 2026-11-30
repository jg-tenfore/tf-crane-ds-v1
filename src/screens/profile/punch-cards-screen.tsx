import { Ticket01 } from "@untitledui/icons";
import { Screen } from "@/components/device/screen";
import { EmptyState } from "@/components/feedback/empty-state";
import type { GolferPunchCard } from "@/data/punch-card-use";
import { useStack } from "@/components/prototype/stack-navigator";
import { ProfileNav } from "./profile-shared";
import { useGolferPunchCards } from "./punch-cards-store";
import { GolferPunchCardItem } from "./wallet-cards";

export interface PunchCardsScreenProps {
    /** Defaults to the golfer's cards (GOLFER_PUNCH_CARDS, live in the prototype). Pass [] for the empty state (IMG_2187). */
    cards?: GolferPunchCard[];
}

/** Punch Cards — each card with a row of dots per item: used, held by an upcoming booking, and left. */
export const PunchCardsScreen = ({ cards: cardsProp }: PunchCardsScreenProps) => {
    const store = useGolferPunchCards();
    const stack = useStack();
    const cards = cardsProp ?? store.cards;
    return (
        <Screen nav={<ProfileNav title="Punch Cards" />}>
            {cards.length === 0 ? (
                <EmptyState icon={Ticket01} title="No punch cards found" />
            ) : (
                <div className="flex flex-col gap-3 px-gutter pt-4">
                    {cards.map((c) => (
                        <GolferPunchCardItem key={c.id} card={c} onPress={() => stack.push("punch-card", { id: c.id })} />
                    ))}
                    <p className="px-1 text-ios-footnote text-tertiary">Rounds are punched when you check in. Bay reservations hold a punch until you play.</p>
                </div>
            )}
        </Screen>
    );
};
