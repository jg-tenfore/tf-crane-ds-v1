import { CheckCircle, CreditCard02, Ticket01 } from "@untitledui/icons";
import { Tag } from "@/components/base/badge";
import { Button } from "@/components/base/button";
import { Card, IconTile, Section } from "@/components/base/card";
import { Screen } from "@/components/device/screen";
import { KeyValueRow } from "@/components/lists/list";
import { NavigationBar } from "@/components/navigation/navigation-bar";
import { useStack } from "@/components/prototype/stack-navigator";
import { APP_PAY_CARD } from "@/data/activity-bookings";
import { currency } from "@/data/crane";
import type { OrderResult } from "./cart-screen";

/** The $0 order: one Large Range Bucket on the Golf & Range Card. */
export const SAMPLE_ZERO_ORDER: OrderResult = {
    lines: [{ title: "Large Range Bucket", detail: "100–110 balls", qty: 1, price: 14, covered: 1 }],
    tax: 0,
    total: 0,
    punches: 1,
    cardName: "Golf & Range Card",
    leftAfter: "7 of 10 left",
};

/** Order complete — what was bought, the punch used, and what was paid (if anything). */
export const OrderCompleteScreen = ({ result = SAMPLE_ZERO_ORDER }: { result?: OrderResult }) => {
    const stack = useStack();
    return (
        <Screen
            nav={<NavigationBar title="Order Complete" titleAlign="center" />}
            footer={
                <Button size="lg" fullWidth onPress={stack.popToRoot}>
                    Done
                </Button>
            }
        >
            <div className="flex flex-col items-center px-gutter pt-6 pb-5 text-center">
                <CheckCircle className="size-12 fill-fg-brand-primary text-white" aria-hidden="true" />
                <h2 className="mt-2 text-ios-title2 text-primary">{result.total > 0 ? "Paid" : "All set"}</h2>
                <p className="text-ios-subheadline text-tertiary">Order #4243391 · Pick up at the pro shop</p>
            </div>
            <div className="space-y-6">
                {result.punches > 0 && (
                    <Section>
                        <Card className="flex items-center gap-3">
                            <IconTile icon={Ticket01} shape="circle" />
                            <div className="min-w-0 flex-1">
                                <div className="text-ios-headline text-primary">
                                    {result.punches} {result.punches === 1 ? "punch" : "punches"} used
                                </div>
                                <div className="text-ios-footnote text-tertiary">
                                    {result.cardName} · {result.leftAfter}
                                </div>
                            </div>
                        </Card>
                    </Section>
                )}
                <Section title="Items">
                    <Card padding="none" className="divide-y divide-border-secondary">
                        {result.lines.map((l) => (
                            <div key={l.title} className="flex justify-between gap-3 px-4 py-3">
                                <div className="min-w-0">
                                    <div className="text-ios-headline text-primary">{l.title}</div>
                                    <div className="text-ios-footnote text-tertiary">
                                        {l.detail} · Qty {l.qty}
                                    </div>
                                    {l.covered > 0 && (
                                        <Tag tone="brand" variant="soft" icon={Ticket01} className="mt-1.5">
                                            Punch card · {l.covered} {l.covered === 1 ? "punch" : "punches"}
                                        </Tag>
                                    )}
                                </div>
                                <div className="text-ios-headline text-primary tabular-nums">{currency((l.qty - l.covered) * l.price)}</div>
                            </div>
                        ))}
                    </Card>
                </Section>
                <Section title="Payment">
                    <Card className="py-1">
                        <KeyValueRow label="Tax" value={currency(result.tax)} />
                        <KeyValueRow
                            label={
                                result.total > 0 ? (
                                    <span className="inline-flex items-center gap-1.5">
                                        <CreditCard02 className="size-4" aria-hidden="true" />
                                        {APP_PAY_CARD.brand} •••• {APP_PAY_CARD.last4}
                                    </span>
                                ) : (
                                    "Nothing charged"
                                )
                            }
                            value={currency(result.total)}
                            tone="brand"
                        />
                    </Card>
                </Section>
            </div>
        </Screen>
    );
};
