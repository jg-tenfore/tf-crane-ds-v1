import type { ReactNode } from "react";
import { Ticket01 } from "@untitledui/icons";
import { punchesLeft, type PunchItem } from "@/data/punch-card-use";
import { cx } from "@/utils/cx";

type DotState = "used" | "held" | "pending" | "left";

const dotClass: Record<DotState, string> = {
    used: "bg-quaternary",
    held: "border-2 border-dashed border-fg-brand-primary bg-primary",
    pending: "border-2 border-fg-brand-primary bg-brand-primary_alt",
    left: "bg-fg-brand-primary",
};

const LegendDot = ({ state }: { state: DotState }) => <span aria-hidden="true" className={cx("inline-block size-2.5 shrink-0 rounded-full", dotClass[state])} />;

export interface PunchDotsProps {
    item: PunchItem;
    /** Punches this booking would hold, drawn on top of the ones left. */
    pending?: number;
    size?: "sm" | "md";
    /** Show the Used · Held · Left key under the dots. */
    legend?: boolean;
    className?: string;
}

/**
 * PunchDots — one dot per punch on a card item: used (gray), held by an upcoming reservation
 * (dashed), this booking (outlined) and left (solid green).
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
    const label = `${item.used} used, ${held} held${pend ? `, ${pend} for this booking` : ""}, ${left - pend} left`;

    return (
        <div className={cx("flex flex-col gap-2", className)}>
            <div role="img" aria-label={label} className={cx("flex flex-wrap", size === "md" ? "gap-1.5" : "gap-1")}>
                {states.map((s, i) => (
                    <span key={i} className={cx("shrink-0 rounded-full", size === "md" ? "size-[18px]" : "size-3", dotClass[s])} />
                ))}
            </div>
            {legend && (
                <div aria-hidden="true" className="flex flex-wrap gap-x-3 gap-y-1 text-ios-footnote text-tertiary tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                        <LegendDot state="used" />
                        {item.used} used
                    </span>
                    {held > 0 && (
                        <span className="inline-flex items-center gap-1.5">
                            <LegendDot state="held" />
                            {held} held
                        </span>
                    )}
                    {pend > 0 && (
                        <span className="inline-flex items-center gap-1.5">
                            <LegendDot state="pending" />
                            {pend} this booking
                        </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 font-semibold text-secondary">
                        <LegendDot state="left" />
                        {left - pend} left
                    </span>
                </div>
            )}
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
