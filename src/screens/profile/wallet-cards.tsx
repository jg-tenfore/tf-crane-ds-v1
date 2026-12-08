import type { ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { Award03, ChevronRight, Gift01 } from "@untitledui/icons";
import { StatusBadge, type StatusTone } from "@/components/base/badge";
import { IconTile } from "@/components/base/card";
import { ProgressBar } from "@/components/base/progress-bar";
import { currency, formatDate, walletStatus, type GiftCard, type Membership, type PunchCard, type RainCheck, type WalletStatus } from "@/data/crane";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { COURSE_CANCEL_WINDOW_HOURS, punchesLeft, type GolferPunchCard } from "@/data/punch-card-use";
import { cx } from "@/utils/cx";
import { GiftThumb, NewPill } from "./gift-card-parts";

const STATUS: Record<WalletStatus, { label: string; tone: StatusTone }> = {
    active: { label: "Active", tone: "success" },
    available: { label: "Available", tone: "success" },
    "used-up": { label: "Used Up", tone: "gray" },
    expired: { label: "Expired", tone: "error" },
    "expiring-soon": { label: "Expiring Soon", tone: "warning" },
};

const Status = ({ status }: { status: WalletStatus }) => <StatusBadge tone={STATUS[status].tone}>{STATUS[status].label}</StatusBadge>;

/** Available · Used Up · Expired · Expiring Soon, as every wallet item shows it. */
export const WalletStatusBadge = Status;

/** White card with a title row (title, expiry, status) over a hairline and a body. */
const ItemCard = ({ title, subtitle, status, children }: { title: ReactNode; subtitle: ReactNode; status: WalletStatus; children: ReactNode }) => (
    <article className="overflow-hidden rounded-ios-card bg-primary shadow-ios-card ring-1 ring-secondary/60">
        <header className="flex items-start gap-3 px-4 pt-3.5 pb-3">
            <div className="min-w-0 flex-1">
                <h2 className="text-ios-headline text-primary">{title}</h2>
                <p className="text-ios-footnote text-tertiary">{subtitle}</p>
            </div>
            <Status status={status} />
        </header>
        <div className="border-t border-secondary px-4 pt-3.5 pb-4">{children}</div>
    </article>
);

/** Punch card: one progress bar per punchable product. */
export const PunchCardItem = ({ card }: { card: PunchCard }) => {
    const remaining = card.items.some((i) => i.used < i.total);
    const status = walletStatus({ expires: card.expires, used: remaining ? 0 : 1, total: 1 });
    return (
        <ItemCard title={`Punch Card #${card.number}`} subtitle={`Expires: ${formatDate(card.expires)}`} status={status}>
            <div className="flex flex-col gap-4">
                {card.items.map((i) => (
                    <ProgressBar key={i.name} label={i.name} value={i.used} max={i.total} valueLabel={`${i.used}/${i.total} used`} />
                ))}
            </div>
        </ItemCard>
    );
};

/**
 * Golfer punch card (Buck's multi-item card): one row of dots per item — used, held by an upcoming
 * reservation, and left — with Buck's wording ("Any round", "Any activity").
 */
export const GolferPunchCardItem = ({ card, onPress }: { card: GolferPunchCard; onPress?: () => void }) => {
    const remaining = card.items.some((i) => punchesLeft(i) > 0 || (i.held ?? 0) > 0);
    const status = walletStatus({ expires: card.expires, used: remaining ? 0 : 1, total: 1 });
    const item = (
        <ItemCard title={card.name} subtitle={`#${card.number} · Expires ${formatDate(card.expires)}`} status={status}>
            <div className="flex flex-col gap-4">
                {card.items.map((i) => (
                    <div key={i.id} className="flex flex-col gap-2">
                        <div className="flex items-baseline justify-between gap-3">
                            <span className="text-ios-body text-primary">{i.label}</span>
                            <span className="text-ios-subheadline text-tertiary tabular-nums">
                                {punchesLeft(i)} of {i.total} left
                            </span>
                        </div>
                        <PunchDots item={i} size="sm" />
                        {(i.held ?? 0) > 0 && (
                            <p className="text-ios-footnote text-tertiary">
                                {i.held} held for an upcoming booking. Cancel {COURSE_CANCEL_WINDOW_HOURS} hours ahead to get {i.held === 1 ? "it" : "them"} back.
                            </p>
                        )}
                    </div>
                ))}
                {onPress && (
                    <span className="flex items-center justify-between border-t border-secondary pt-3 text-ios-subheadline font-semibold text-brand-secondary">
                        Code for the register and history
                        <ChevronRight className="size-5" aria-hidden="true" />
                    </span>
                )}
            </div>
        </ItemCard>
    );
    if (!onPress) return item;
    // The whole card opens the detail: a full-size button sits over it (headings can't go inside a button).
    return (
        <div className="relative">
            {item}
            <AriaButton
                aria-label={`Open ${card.name}`}
                onPress={onPress}
                className="absolute inset-0 cursor-pointer rounded-ios-card outline-none transition duration-100 ease-linear data-[focus-visible]:ring-4 data-[focus-visible]:ring-brand-300/60 data-[pressed]:bg-black/[0.04] dark:data-[pressed]:bg-white/[0.06]"
            />
        </div>
    );
};

/** Rain check: remaining balance with how much has been spent. */
export const RainCheckItem = ({ check }: { check: RainCheck }) => {
    const status = walletStatus({ expires: check.expires, used: check.used, total: check.amount });
    return (
        <ItemCard title={`Rain Check #${check.number}`} subtitle={`Expires: ${formatDate(check.expires)}`} status={status}>
            <ProgressBar
                label={`Balance: ${currency(check.amount - check.used)} of ${currency(check.amount)}`}
                value={check.used}
                max={check.amount}
                valueLabel={`${currency(check.used)} used`}
            />
        </ItemCard>
    );
};

/** The gift card's wallet status: Available, Used Up or Expired. */
export const giftCardStatus = (card: GiftCard): WalletStatus => {
    const s = walletStatus({ expires: card.expires, used: card.used, total: card.amount });
    return s === "active" || s === "expiring-soon" ? "available" : s;
};

export interface GiftCardItemProps {
    /** `designId` shows the card's art instead of the gift icon; `isNew` adds the green "New" pill. */
    card: GiftCard & { designId?: string; isNew?: boolean };
    /** Opens the card (detail with the barcode). Adds a chevron. */
    onPress?: () => void;
}

/** Gift card: code, balance, what it can be spent on. Expired/used cards are dimmed. */
export const GiftCardItem = ({ card, onPress }: GiftCardItemProps) => {
    const status = giftCardStatus(card);
    const dim = status !== "available";
    const body = (
        <>
            {card.designId ? <GiftThumb designId={card.designId} className={cx("mt-1", dim && "opacity-60")} /> : <IconTile icon={Gift01} size="lg" className={cx("self-start", dim && "opacity-60")} />}
            <div className="min-w-0 flex-1">
                <div className="flex items-start gap-2">
                    <div className={cx("min-w-0 flex-1", dim && "opacity-60")}>
                        <h2 className="flex items-center gap-2 text-ios-headline text-primary">
                            Gift Card
                            {card.isNew && <NewPill />}
                        </h2>
                        <p className="truncate text-ios-subheadline text-tertiary">Code: {card.code}</p>
                    </div>
                    <Status status={status} />
                </div>
                <div className={cx(dim && "opacity-60")}>
                    <p className="mt-1.5 text-ios-body text-secondary">
                        Balance: <span className="text-ios-title3 font-bold text-brand-secondary tabular-nums">{currency(card.amount - card.used)}</span>
                    </p>
                    {card.used > 0 && (
                        <p className="text-ios-footnote text-tertiary tabular-nums">
                            Original: <span className="font-semibold text-secondary">{currency(card.amount)}</span> | Used:{" "}
                            <span className="font-semibold text-secondary">{currency(card.used)}</span>
                        </p>
                    )}
                    <ul aria-label="Can be used for" className="mt-2.5 flex flex-wrap gap-1.5">
                        {card.categories.map((c) => (
                            <li key={c} className="rounded-md bg-tertiary px-2 py-0.5 text-ios-caption1 text-secondary">
                                {c}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </>
    );

    if (!onPress) return <article className="flex gap-3 rounded-ios-card bg-primary p-4 shadow-ios-card ring-1 ring-secondary/60">{body}</article>;

    // The whole card opens the detail: a full-size button sits over it (headings and lists can't go inside a button).
    return (
        <article className="relative flex gap-3 rounded-ios-card bg-primary p-4 pr-3 shadow-ios-card ring-1 ring-secondary/60">
            {body}
            <ChevronRight className="size-5 shrink-0 self-center text-fg-quaternary" aria-hidden="true" />
            <AriaButton
                aria-label={`Open gift card ${card.code.slice(-4)}, balance ${currency(card.amount - card.used)}`}
                onPress={onPress}
                className="absolute inset-0 cursor-pointer rounded-ios-card outline-none transition duration-100 ease-linear data-[focus-visible]:ring-4 data-[focus-visible]:ring-brand-300/60 data-[pressed]:bg-black/[0.04] dark:data-[pressed]:bg-white/[0.06]"
            />
        </article>
    );
};

/** Membership: name, member ID and expiry; flags memberships ending within 30 days. */
export const MembershipItem = ({ membership: m }: { membership: Membership }) => (
    <article className="flex gap-3 rounded-ios-card bg-primary p-4 shadow-ios-card ring-1 ring-secondary/60">
        <IconTile icon={Award03} size="lg" />
        <div className="min-w-0 flex-1">
            <div className="flex items-start gap-2">
                <h2 className="min-w-0 flex-1 text-ios-headline text-primary">{m.name}</h2>
                <Status status={walletStatus({ expires: m.expires })} />
            </div>
            <p className="text-ios-subheadline text-tertiary">ID: {m.memberId}</p>
            <p className="mt-1.5 text-ios-subheadline text-tertiary">
                Expires: <span className="font-semibold text-primary">{formatDate(m.expires)}</span>
            </p>
        </div>
    </article>
);
