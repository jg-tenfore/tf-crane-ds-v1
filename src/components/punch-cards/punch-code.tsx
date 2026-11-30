import { useState, type ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { ChevronRight, Copy01 } from "@untitledui/icons";
import { Button } from "@/components/base/button";
import { QRCode } from "@/components/base/qr-code";
import { useToast } from "@/components/feedback/toast";
import { UpcBarcode } from "@/components/gift-cards/upc-barcode";
import { BottomSheet } from "@/components/overlays/bottom-sheet";
import { formatRegisterCode, punchQrValue, punchRegisterCode, punchesLeft, type GolferPunchCard } from "@/data/punch-card-use";
import { cx } from "@/utils/cx";

/** "Any round: 17 of 20 left · Large Range Bucket: 8 of 10 left": every item on the card, short. */
export const punchCardSummary = (card: GolferPunchCard) => card.items.map((i) => `${i.label}: ${punchesLeft(i)} of ${i.total} left`).join(" · ");

/** Copy the card's register code, with a toast. */
const useCopyCode = (card: GolferPunchCard) => {
    const toast = useToast();
    return () => {
        const code = punchRegisterCode(card);
        void navigator.clipboard?.writeText(code).catch(() => {});
        toast.show({ title: `Code ${formatRegisterCode(code)} copied`, icon: Copy01 });
    };
};

const CopyChip = ({ card }: { card: GolferPunchCard }) => {
    const copy = useCopyCode(card);
    return (
        <AriaButton
            onPress={copy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black/[0.06] px-2.5 py-1 text-ios-footnote font-semibold text-black outline-none data-[focus-visible]:ring-4 data-[focus-visible]:ring-brand-300/60 data-[pressed]:bg-black/[0.12]"
        >
            <Copy01 className="size-3.5" aria-hidden="true" />
            Copy
        </AriaButton>
    );
};

/**
 * The card's fixed register code: UPC-A barcode, QR (the same 12 digits) and the digits in fours
 * with Copy. Always black on white, in both modes, with a quiet zone so a scanner reads it — on
 * screen, as a screenshot, or printed. Same layout as the gift card's ScanCodes.
 */
export const PunchScanCodes = ({ card, className }: { card: GolferPunchCard; className?: string }) => {
    const code = punchRegisterCode(card);
    return (
        <div className={cx("rounded-ios-card bg-white px-5 pt-5 pb-4 text-black shadow-ios-card ring-1 ring-secondary/60", className)}>
            {/* 260pt wide leaves the 9-module quiet zone either side inside the card's padding. */}
            <UpcBarcode value={code} className="mx-auto h-[80px] w-[260px] text-black" />
            <div className="mt-4 flex items-center gap-4 border-t border-black/10 pt-4">
                <QRCode value={punchQrValue(card)} size={104} className="shrink-0 text-black" />
                <div className="min-w-0 flex-1">
                    <div className="text-ios-footnote font-medium tracking-[0.02em] text-black/55 uppercase">Punch card code</div>
                    <div className="font-mono text-[21px] leading-7 font-semibold tracking-wide tabular-nums">{formatRegisterCode(code)}</div>
                    <div className="mt-1">
                        <CopyChip card={card} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export interface PunchCodeSheetProps {
    card: GolferPunchCard;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    /** What it's for here: "Show this when you check in." */
    note?: ReactNode;
}

/**
 * Show code — a full white sheet for the counter: a big QR, the barcode and the digits. The sheet
 * stays white in Warm Dark too, the closest a web prototype gets to turning the brightness up.
 */
export const PunchCodeSheet = ({ card, isOpen, onOpenChange, note }: PunchCodeSheetProps) => {
    const code = punchRegisterCode(card);
    return (
        <BottomSheet isOpen={isOpen} onOpenChange={onOpenChange} title={card.name} detent="full" className="bg-white text-black [&_h2]:text-black">
            <div className="flex flex-col items-center gap-5 px-6 pt-5 pb-8 text-center text-black">
                <p className="text-ios-subheadline text-black/60">{note ?? "Show this at the Pro Shop. They scan it or key in the code."}</p>
                <QRCode value={punchQrValue(card)} size={220} className="text-black" />
                <UpcBarcode value={code} className="h-[84px] w-[280px] text-black" />
                <div className="flex flex-col items-center gap-2">
                    <div className="font-mono text-[30px] leading-9 font-semibold tracking-wider tabular-nums">{formatRegisterCode(code)}</div>
                    <CopyChip card={card} />
                </div>
                <div className="text-ios-footnote text-black/55">
                    #{card.number} · {punchCardSummary(card)}
                </div>
                <p className="text-ios-footnote text-black/50">Works printed or as a screenshot. Turn your brightness up if it won't scan.</p>
                <Button color="gray" size="md" onPress={() => onOpenChange(false)} className="bg-black/[0.06] text-black">
                    Done
                </Button>
            </div>
        </BottomSheet>
    );
};

export interface PunchCodeRowProps {
    card: GolferPunchCard;
    /** "Show this when you check in". */
    title: ReactNode;
    /** "Golf & Range Card · 17 of 20 rounds left". */
    detail?: ReactNode;
    /** Note at the top of the code sheet. */
    sheetNote?: ReactNode;
    /** Open the code sheet on mount (stories). */
    initialOpen?: boolean;
    className?: string;
}

/** Compact receipt row: a small QR, what it's for, the code, and a tap to the full code sheet. */
export const PunchCodeRow = ({ card, title, detail, sheetNote, initialOpen = false, className }: PunchCodeRowProps) => {
    const [open, setOpen] = useState(initialOpen);
    return (
        <>
            <AriaButton
                onPress={() => setOpen(true)}
                className={cx(
                    "press-scale flex w-full cursor-pointer items-center gap-3 rounded-ios-card bg-primary p-3 text-left shadow-ios-card ring-1 ring-secondary/60 outline-none transition duration-100 ease-linear data-[focus-visible]:ring-4 data-[focus-visible]:ring-brand-300/60",
                    className,
                )}
            >
                <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-white p-1 ring-1 ring-secondary">
                    <QRCode value={punchQrValue(card)} size={48} className="text-black" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block text-ios-headline text-primary">{title}</span>
                    {detail && <span className="block text-ios-footnote text-tertiary">{detail}</span>}
                    <span className="block font-mono text-ios-footnote font-semibold text-secondary tabular-nums">{formatRegisterCode(punchRegisterCode(card))}</span>
                </span>
                <span className="flex items-center gap-0.5 text-ios-subheadline font-semibold text-brand-secondary">
                    Show
                    <ChevronRight className="size-4" aria-hidden="true" />
                </span>
            </AriaButton>
            <PunchCodeSheet card={card} isOpen={open} onOpenChange={setOpen} note={sheetNote} />
        </>
    );
};
