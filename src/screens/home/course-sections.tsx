import { ChevronRight, Plus, Ticket01 } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { Tag } from "@/components/base/badge";
import { Button } from "@/components/base/button";
import { Card, IconTile } from "@/components/base/card";
import { useToast } from "@/components/feedback/toast";
import { useStack } from "@/components/prototype/stack-navigator";
import { BAY_RATE_PER_HOUR, STORE_ITEMS, dayLabel, durationLabel, type StoreItem } from "@/data/activity-bookings";
import { currency } from "@/data/crane";
import { punchForActivity, punchForProduct, punchesLeft } from "@/data/punch-card-use";
import { bayLine, pickLine } from "@/data/punch-redeem";
import { useBookings } from "@/screens/bookings/bookings-store";
import { useGolferPunchCards } from "@/screens/profile/punch-cards-store";
import { useAppCart } from "./app-cart-store";
import simulatorBay from "./images/simulator-bay.webp";

/* ---------- Store ---------- */

const StoreRow = ({ item }: { item: StoreItem }) => {
    const cart = useAppCart();
    const stack = useStack();
    const toast = useToast();
    const { cards } = useGolferPunchCards();
    const covered = punchForProduct(cards, item.id);
    return (
        <div className="flex items-center gap-3 px-4 py-3">
            {item.src ? <img src={item.src} alt="" className="size-14 shrink-0 rounded-lg bg-secondary object-cover ring-1 ring-secondary" /> : <IconTile icon={Ticket01} size="lg" />}
            <div className="min-w-0 flex-1">
                <div className="text-ios-headline text-primary">{item.title}</div>
                <div className="text-ios-footnote text-tertiary">
                    {item.detail} · {currency(item.price)}
                </div>
                {covered && (
                    <Tag tone="brand" variant="soft" icon={Ticket01} className="mt-1">
                        Punch card · {punchesLeft(covered.item)} left
                    </Tag>
                )}
            </div>
            <Button
                color="tinted"
                size="sm"
                iconLeading={Plus}
                aria-label={`Add ${item.title}`}
                onPress={() => {
                    cart.add(item.id);
                    toast.show({ title: `Added ${item.title}`, action: { label: "Cart", onPress: () => stack.push("cart") } });
                }}
            >
                Add
            </Button>
        </div>
    );
};

/** Home › Store: range buckets, ball sleeves and punch cards, each added to the cart. */
export const StoreSection = () => {
    const groups = [...new Set(STORE_ITEMS.map((i) => i.group))];
    return (
        <div className="space-y-5 px-gutter pt-3">
            {groups.map((g) => (
                <section key={g}>
                    <h2 className="mb-2 text-ios-title3 font-bold text-primary">{g}</h2>
                    <Card padding="none" className="divide-y divide-border-secondary">
                        {STORE_ITEMS.filter((i) => i.group === g).map((i) => (
                            <StoreRow key={i.id} item={i} />
                        ))}
                    </Card>
                </section>
            ))}
        </div>
    );
};

/* ---------- Activities ---------- */

/** Home › Activities: simulator bays, the golfer's activity punches, and reservations already made. */
export const ActivitiesSection = () => {
    const stack = useStack();
    const { cards } = useGolferPunchCards();
    const { bookings } = useBookings();
    // Dec 2: the card a bay comes off first (a simulator-only line before "Any activity", then the soonest expiry).
    const match = pickLine(cards, bayLine(60)) ?? punchForActivity(cards);
    const upcoming = bookings.filter((b) => b.status === "upcoming" && b.activity);

    return (
        <div className="space-y-5 px-gutter pt-3">
            <Card padding="none" className="overflow-hidden">
                <img src={simulatorBay} alt="" className="h-[150px] w-full object-cover" />
                <div className="space-y-3 p-4">
                    <div>
                        <h2 className="text-ios-title3 text-primary">Simulator Bays</h2>
                        <p className="text-ios-subheadline text-tertiary">
                            3 bays · up to 4 players · {currency(BAY_RATE_PER_HOUR)} an hour
                        </p>
                    </div>
                    {match && (
                        <div className="flex items-center gap-2 text-ios-subheadline text-secondary">
                            <Ticket01 className="size-4 text-fg-brand-primary" aria-hidden="true" />
                            {match.card.name} · {punchesLeft(match.item)} of {match.item.total} left
                        </div>
                    )}
                    <Button size="lg" fullWidth onPress={() => stack.push("book-bay")}>
                        Book a bay
                    </Button>
                </div>
            </Card>

            {upcoming.length > 0 && (
                <section>
                    <h2 className="mb-2 text-ios-title3 font-bold text-primary">Your reservations</h2>
                    <Card padding="none" className="divide-y divide-border-secondary">
                        {upcoming.map((b) => (
                            <AriaButton
                                key={b.id}
                                onPress={() => stack.push("bay-details", { id: b.id })}
                                className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-none transition duration-100 ease-linear data-[focus-visible]:bg-primary_hover data-[pressed]:bg-primary_hover"
                            >
                                <span className="min-w-0 flex-1">
                                    <span className="block text-ios-headline text-primary">
                                        {dayLabel(b.date)} · {b.time}
                                    </span>
                                    <span className="block text-ios-subheadline text-tertiary">
                                        {b.activity?.bay} · {durationLabel(b.activity?.minutes ?? 60)}
                                    </span>
                                </span>
                                {(b.activity?.punches ?? 0) > 0 ? <Tag tone="brand" variant="soft">Punch held</Tag> : <Tag tone="gray" variant="soft">Paid</Tag>}
                                <ChevronRight className="size-5 text-fg-quaternary" aria-hidden="true" />
                            </AriaButton>
                        ))}
                    </Card>
                </section>
            )}
        </div>
    );
};
