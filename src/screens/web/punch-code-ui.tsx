import { useEffect, useState, type ReactNode } from "react";
import { Check, Copy01 } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { cx } from "@/utils/cx";
import { UpcBarcode } from "@/components/gift-cards/upc-barcode";
import { formatRegisterCode, punchRegisterCode, type GolferPunchCard } from "@/data/punch-card-use";

/**
 * A punch card's code at the register (Nov 30 follow-up, the same formula as Fox): one fixed
 * 12-digit code per card, as a UPC-A barcode and the digits in fours. One scannable code only: no QR
 * next to the barcode (Justin, Dec 1). It works printed or as a screenshot; the Pro Shop scans it or keys it in. Like the gift card's
 * code it's always black on white, in both modes, so a scanner reads it.
 */

const focusRing = "outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60";

/** Copy the code's digits; says "Copied" for a moment. */
export const CopyCodeButton = ({ code, className }: { code: string; className?: string }) => {
    const [copied, setCopied] = useState(false);
    useEffect(() => {
        if (!copied) return;
        const t = window.setTimeout(() => setCopied(false), 2000);
        return () => window.clearTimeout(t);
    }, [copied]);
    return (
        <AriaButton
            onPress={() => {
                void navigator.clipboard?.writeText(code).catch(() => {});
                setCopied(true);
            }}
            aria-label={copied ? "Code copied" : `Copy code ${formatRegisterCode(code)}`}
            className={cx(
                "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black ring-1 ring-black/15 transition duration-100 ease-linear ring-inset hover:bg-black/5",
                focusRing,
                className,
            )}
        >
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy01 className="size-4" aria-hidden="true" />}
            {copied ? "Copied" : "Copy"}
        </AriaButton>
    );
};

/** The full code for the punch card page: the barcode, the digits in large type, Copy. */
export const RegisterCodeFull = ({ card, caption }: { card: GolferPunchCard; caption: ReactNode }) => {
    const code = punchRegisterCode(card);
    return (
        <div className="flex flex-col items-center rounded-xl bg-white px-5 pt-5 pb-4 text-center text-black shadow-xs ring-1 ring-secondary ring-inset">
            {/* 260 wide keeps the quiet zone either side inside the padding. */}
            <UpcBarcode value={code} className="h-[88px] w-[260px] max-w-full text-black" />
            <div className="mt-4 flex w-full flex-col items-center border-t border-black/10 pt-4">
                <p className="text-xs font-medium tracking-[0.02em] text-black/55 uppercase">Punch card code</p>
                <p className="font-mono text-[22px] leading-7 font-semibold tracking-wide whitespace-nowrap tabular-nums">{formatRegisterCode(code)}</p>
                <CopyCodeButton code={code} className="mt-2" />
            </div>
            <p className="mt-3 text-sm text-black/60">{caption}</p>
        </div>
    );
};

/**
 * A smaller code for receipts and booking pages, stacked like the full one (Justin, Dec 8: no side-by-side):
 * the barcode on top, then the card's code in fours, a one-line caption, and Copy. UPC only, no QR.
 */
export const RegisterCodeCompact = ({ card, caption, className }: { card: GolferPunchCard; caption: ReactNode; className?: string }) => {
    const code = punchRegisterCode(card);
    return (
        <div className={cx("flex flex-col items-center rounded-lg bg-white px-4 pt-4 pb-3.5 text-center text-black ring-1 ring-secondary ring-inset", className)}>
            {/* 220 wide keeps the quiet zone either side and about 2px a module: scans from a phone screen. */}
            <UpcBarcode value={code} className="h-[64px] w-[220px] max-w-full text-black" />
            <div className="mt-3 flex w-full flex-col items-center border-t border-black/10 pt-3">
                <p className="text-[11px] font-medium tracking-[0.02em] text-black/55 uppercase">{card.name} code</p>
                <p className="font-mono text-lg font-semibold tracking-wide whitespace-nowrap tabular-nums">{formatRegisterCode(code)}</p>
                <p className="mt-0.5 text-xs text-black/60">{caption}</p>
                <CopyCodeButton code={code} className="mt-2.5" />
            </div>
        </div>
    );
};
