import { motion } from "motion/react";

/*
 * Option B's icons, from TF JackRabbit's faster check-in review (tf-jackrabbit-ds-v1
 * src/reviews/faster-check-in/hf-icons.tsx). Generated as SVG with Higgsfield on Dec 9, then hand-wired:
 * colours are currentColor, strokes keep their weight at any size, and the parts that move (the waves,
 * the check) are separate paths so they can animate. New to Crane: none of these is in @untitledui/icons.
 */

type IconProps = { className?: string };

/** The club crest on the member pass: badge ring, two pines, flag on a green. */
export const ClubCrest = ({ className }: IconProps) => (
    <svg viewBox="0 0 1024 1024" fill="none" className={className} aria-hidden="true">
        <circle cx="512" cy="512" r="430" stroke="currentColor" strokeWidth="56" />
        <g fill="currentColor">
            <path d="M296 351Q302 341 308 351L390 478Q397 490 383 490H360L413 571Q421 585 405 585H371L439 687Q447 701 430 701H322V769H282V701H174Q157 701 165 687L233 585H199Q183 585 191 571L244 490H221Q207 490 214 478Z" />
            <path d="M718 437Q724 427 730 437L797 536Q805 549 789 549H769L815 614Q823 628 807 628H780L835 701Q845 715 827 715H743V773H705V715H621Q603 715 613 701L668 628H641Q625 628 633 614L679 549H659Q643 549 651 536Z" />
            <rect x="488" y="218" width="40" height="554" rx="20" />
            <path d="M517 253C596 226 648 327 746 319Q760 319 748 334C667 430 620 344 517 410Z" />
            <path d="M278 760C329 725 416 714 510 714C610 714 701 730 748 762C774 780 769 802 739 818C687 847 599 859 510 859C417 859 329 846 280 818C249 800 250 779 278 760Z" />
        </g>
    </svg>
);

/** The app's notification glyph: flag on a pin, ball at its foot. */
export const AppGlyph = ({ className }: IconProps) => (
    <svg viewBox="0 0 1024 1024" fill="currentColor" className={className} aria-hidden="true">
        <path d="M416 838V138a35 35 0 0 1 70 0v25c62-9 103 9 153 39 66 39 134 69 212 61 26-4 40 24 23 44-49 56-116 92-188 95-40 2-77-5-117 4-31 6-59 19-83 38v394a35 35 0 0 1-70 0Z" />
        <circle cx="624" cy="797" r="67" />
    </svg>
);

const WAVES = ["M555 441A132 132 0 0 1 555 639", "M630 364A235 235 0 0 1 630 716", "M700 280A347 347 0 0 1 700 800"];

/** Phone and three waves. With `animate`, the waves light up outward on a loop: "keep holding, it's reading". */
export const TapWaves = ({ className, stroke = 2.5, animate = true }: IconProps & { stroke?: number; animate?: boolean }) => (
    <svg viewBox="180 210 664 664" overflow="visible" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
        <rect x="208" y="301" width="266" height="476" rx="58" strokeWidth={stroke} vectorEffect="non-scaling-stroke" />
        <path d="M307 351H375" strokeWidth={stroke} vectorEffect="non-scaling-stroke" />
        {WAVES.map((d, i) =>
            animate ? (
                <motion.path
                    key={d}
                    d={d}
                    strokeWidth={stroke}
                    vectorEffect="non-scaling-stroke"
                    initial={{ opacity: 0.25 }}
                    animate={{ opacity: [0.25, 1, 0.25] }}
                    transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.22, ease: "easeInOut" }}
                />
            ) : (
                <path key={d} d={d} strokeWidth={stroke} vectorEffect="non-scaling-stroke" />
            ),
        )}
    </svg>
);

/** The success mark: the ring draws round, then the check draws in. Plays once on mount. */
export const DoneCheck = ({ className, stroke = 5, animate = true }: IconProps & { stroke?: number; animate?: boolean }) => {
    const draw = (delay: number) => (animate ? { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] as const } } : {});
    return (
        <svg viewBox="0 0 1024 1024" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
            <motion.path d="M 928,512 A 416,416 0 1 1 96,512 A 416,416 0 1 1 928,512 Z" strokeWidth={stroke} vectorEffect="non-scaling-stroke" {...draw(0)} />
            <motion.path d="M 304,536 440,672 728,384" strokeWidth={stroke * 1.3} vectorEffect="non-scaling-stroke" {...draw(0.35)} />
        </svg>
    );
};
