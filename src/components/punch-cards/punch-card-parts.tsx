import type { ReactNode } from "react";
import { Check, Ticket01 } from "@untitledui/icons";
import { punchesLeft, type PunchItem } from "@/data/punch-card-use";
import { cx } from "@/utils/cx";

type DotState = "used" | "held" | "pending" | "left";

const dotClass: Record<DotState, string> = {
    /** Spent: solid brand with a white check. */
    used: "bg-brand-solid text-white",
    /** Held by an upcoming reservation: a brand ring, hollow inside. */
    held: "border-2 border-fg-brand-primary bg-transparent",
    /** This booking (not made yet): a dashed brand ring on a soft brand fill. */
    pending: "border-2 border-dashed border-fg-brand-primary bg-brand-primary_alt",
    /** Still on the card: plain grey with a hairline so it reads in light and Warm Dark. */
    left: "bg-tertiary ring-1 ring-secondary ring-inset",
};

const Count = ({ n, children }: { n: number; children: ReactNode }) => (
    <span>
        <span className="font-semibold text-primary">{n}</span> {children}
    </span>
);

/** "5 used · 1 held · 2 left": the numbers bold, the words quiet. Same order as the dots. */
export const PunchCounts = ({ used, held = 0, pending = 0, left, className }: { used: number; held?: number; pending?: number; left: number; className?: string }) => {
    const parts = [
        <Count key="u" n={used}>used</Count>,
        held > 0 && <Count key="h" n={held}>held</Count>,
        pending > 0 && <Count key="p" n={pending}>this booking</Count>,
        <Count key="l" n={left}>left</Count>,
    ].filter(Boolean);
    return (
        <p className={cx("text-ios-footnote text-tertiary tabular-nums", className)}>
            {parts.map((p, i) => (
                <span key={i}>
                    {i > 0 && " · "}
                    {p}
                </span>
            ))}
        </p>
    );
};

export interface PunchDotsProps {
    item: PunchItem;
    /** Punches this booking would hold, drawn after the held ones. */
    pending?: number;
    size?: "sm" | "md";
    /** Show the "5 used · 1 held · 2 left" line under the dots. */
    legend?: boolean;
    className?: string;
}

/**
 * PunchDots — one dot per punch on a card item, in order: used (brand, checked), held by an
 * upcoming reservation (brand ring), this booking (dashed ring) and left (grey).
 */
export const PunchDots = ({ item, pending = 0, size = "md", legend = true, className }: PunchDotsProps) => {
    const held = item.held ?? 0;
    const left = punchesLeft(item);
    const pend = Math.min(pending, left);
    const states: DotState[] = [
        ...Array<DotState>(item.used).fill("used"),
        ...Array<DotState>(held).fill("held"),
        ...Array<DotState>(pend).fill("pending"),
        ...Array<DotState>(left - pend).fill("left"),
    ].slice(0, item.total);
    const label = `${item.used} of ${item.total} punches used${held ? `, ${held} held` : ""}${pend ? `, ${pend} for this booking` : ""}, ${left - pend} left`;

    return (
        <div className={cx("flex flex-col gap-2", className)}>
            <div role="img" aria-label={label} className={cx("flex flex-wrap", size === "md" ? "gap-1.5" : "gap-1")}>
                {states.map((s, i) => (
                    <span key={i} className={cx("flex shrink-0 items-center justify-center rounded-full", size === "md" ? "size-5" : "size-3", dotClass[s])}>
                        {s === "used" && <Check className={size === "md" ? "size-3" : "size-[7px]"} strokeWidth={3} aria-hidden="true" />}
                    </span>
                ))}
            </div>
            {legend && <PunchCounts used={item.used} held={held} pending={pend} left={left - pend} />}
        </div>
    );
};

export interface PunchNoteProps {
    /** "Golf & Range Card". */
    title: ReactNode;
    /** "17 of 20 rounds left · use it when you check in". */
    detail?: ReactNode;
    trailing?: ReactNode;
    /** `brand` tinted (default) or `plain` on a white card. */
    tone?: "brand" | "plain";
    className?: string;
}

/** A punch card mentioned inline: ticket icon, card name, what it covers. */
export const PunchNote = ({ title, detail, trailing, tone = "brand", className }: PunchNoteProps) => (
    <div className={cx("flex items-center gap-3 rounded-ios-control px-3.5 py-3", tone === "brand" ? "bg-brand-primary_alt" : "bg-secondary", className)}>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-fg-brand-primary shadow-ios-card">
            <Ticket01 className="size-[18px]" aria-hidden="true" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-ios-subheadline font-semibold text-primary">{title}</span>
            {detail && <span className="text-ios-footnote text-secondary">{detail}</span>}
        </span>
        {trailing}
    </div>
);

/** "Golf & Range Card · 17 of 20 rounds left": the round punches a tee time can use at check-in. */
export const roundsNoteTitle = (cardName: string, item: PunchItem) => `${cardName} · ${punchesLeft(item)} of ${item.total} rounds left`;
