import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check } from "@untitledui/icons";
import type { ClubProfile } from "@/data/club-profiles";
import { paletteRamp } from "@/data/club-themes";
import { courseById } from "@/data/crane";
import { lookMark, punchDesignById, type PunchCardLook, type PunchMarkId } from "@/data/punch-card-designs";
import { punchSlots, punchesLeft, type PunchItem, type PunchSlotState } from "@/data/punch-card-use";
import { ClubLogo, clubName } from "@/screens/club/club-home-header";
import { heroFallbackPhotos, objectPosition } from "@/screens/club/hero-guardrails";
import { RAMP_STEPS } from "@/utils/color-ramp";
import { cx } from "@/utils/cx";
import dimpleTexture from "./textures/dimple.webp";
import loungeTexture from "./textures/lounge.webp";
import paperTexture from "./textures/paper.webp";
import topoTexture from "./textures/topo.webp";

/**
 * BrandedPunchCard: a club's punch card face in one of five designs (src/data/punch-card-designs.ts).
 *
 * Modular on purpose. The design sets the layout and texture, the punch style draws each punch, and the
 * club's profile supplies the palette, logo, name and hero photo. The punches come from the card item
 * through `punchSlots`, the same helper PunchDots uses, so used, held, this booking and left always
 * match the rest of the app.
 *
 * The palette's ramp is set on the card itself as `--pc-25` … `--pc-950`, not read from the page's brand
 * tokens, so a card looks the same in light and Warm Dark, inside or outside a <ClubTheme>, and a Buck
 * page can preview any palette. Sizes are in container units, so it scales to any width.
 */

export interface BrandedPunchCardProps {
    profile: ClubProfile;
    look: PunchCardLook;
    /** The card item to draw punches for (one line of the card: "Any round", "Large Range Bucket"). */
    item: PunchItem;
    /** The card's name, e.g. "Golf & Range Card" or "20-Round Green Fee Card". */
    title: string;
    /** Card number, shown as "#19581". */
    number?: string;
    /** Punches this booking would hold (drawn after the held ones). */
    pending?: number;
    /** Overrides the club's palette (Buck previews, the gallery). */
    paletteId?: string;
    /** Fixed width in px; omit to fill the container. */
    width?: number;
    className?: string;
}

/* ------------------------------------------------------------------ */
/* Palette + size helpers                                              */
/* ------------------------------------------------------------------ */

const rampVars = (paletteId: string): CSSProperties => {
    const r = paletteRamp(paletteId);
    return Object.fromEntries(RAMP_STEPS.map((s) => [`--pc-${s}`, r[s]])) as CSSProperties;
};

const cq = (n: number) => `${n}cqw`;

/** The card's rendered width, for the one thing container units can't size: the logo tile. */
const useWidth = (fallback: number) => {
    const ref = useRef<HTMLDivElement>(null);
    const [w, setW] = useState(fallback);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const ro = new ResizeObserver(([e]) => setW(e.contentRect.width || fallback));
        ro.observe(el);
        return () => ro.disconnect();
    }, [fallback]);
    return [ref, w] as const;
};

/* ------------------------------------------------------------------ */
/* One punch                                                           */
/* ------------------------------------------------------------------ */

type Surface = "light" | "dark";

interface MarkProps {
    state: PunchSlotState;
    mark: PunchMarkId;
    surface: Surface;
    /** Diameter (or bar width) in cqw. */
    size: number;
    /** Bar height in cqw (meter only). */
    height?: number;
    /** Scorecard cells: a punch still on the card is just the empty box. */
    quietLeft?: boolean;
}

const CheckMark = ({ size, className }: { size: number; className?: string }) => (
    <Check aria-hidden="true" strokeWidth={3.2} className={cx("shrink-0", className)} style={{ width: cq(size), height: cq(size) }} />
);

/** Ink: white on dark designs, the palette's 700 on light ones. */
const ink = (s: Surface) => (s === "dark" ? "white" : "var(--pc-700)");

const ballFace = (base: string): CSSProperties => ({
    backgroundImage: `radial-gradient(circle at 34% 28%, rgba(255,255,255,0.85), rgba(255,255,255,0) 45%), url(${dimpleTexture}), ${base}`,
    backgroundSize: "100% 100%, 240% 240%, 100% 100%",
    backgroundPosition: "center",
    // Soft light keeps the dimples as shading, so a white ball stays white.
    backgroundBlendMode: "normal, soft-light, normal",
});

export const PunchMark = ({ state, mark, surface, size, height, quietLeft }: MarkProps) => {
    const box: CSSProperties = { width: cq(size), height: cq(mark === "bar" ? (height ?? size * 0.6) : size) };
    const ring = (w: number, color: string, dashed = false): CSSProperties => ({ border: `${cq(w)} ${dashed ? "dashed" : "solid"} ${color}` });
    const round = mark === "bar" ? "rounded-[0.9cqw]" : "rounded-full";
    const c = ink(surface);
    const check = size * 0.55;

    if (state === "left" && quietLeft) return <span style={box} />;

    switch (mark) {
        case "stamp":
            if (state === "used")
                return (
                    <span className={cx("flex items-center justify-center rounded-full opacity-90", surface === "dark" ? "text-(--pc-700)" : "text-white")} style={{ ...box, background: c, transform: "rotate(-9deg)", boxShadow: `inset 0 0 0 ${cq(size * 0.07)} ${surface === "dark" ? "var(--pc-200)" : "var(--pc-500)"}` }}>
                        <CheckMark size={check} />
                    </span>
                );
            if (state === "held") return <span className={round} style={{ ...box, ...ring(size * 0.09, c) }} />;
            if (state === "pending") return <span className={round} style={{ ...box, ...ring(size * 0.08, c, true) }} />;
            return <span className={round} style={{ ...box, ...ring(size * 0.05, surface === "dark" ? "rgba(255,255,255,0.35)" : "color-mix(in oklab, var(--pc-700) 28%, transparent)") }} />;

        case "hole":
            if (state === "used")
                return (
                    <span
                        className="flex items-center justify-center rounded-full text-white/85"
                        style={{ ...box, background: surface === "dark" ? "rgba(0,0,0,0.42)" : "color-mix(in oklab, var(--pc-950) 78%, transparent)", boxShadow: `inset 0 ${cq(size * 0.12)} ${cq(size * 0.22)} rgba(0,0,0,0.55)` }}
                    >
                        <CheckMark size={check * 0.85} />
                    </span>
                );
            if (state === "held") return <span className={round} style={{ ...box, ...ring(size * 0.11, c), boxShadow: `inset 0 0 0 ${cq(size * 0.16)} ${surface === "dark" ? "rgba(255,255,255,0.18)" : "var(--pc-100)"}` }} />;
            if (state === "pending") return <span className={round} style={{ ...box, ...ring(size * 0.09, c, true) }} />;
            return <span className={round} style={{ ...box, ...ring(size * 0.08, surface === "dark" ? "rgba(255,255,255,0.85)" : "color-mix(in oklab, var(--pc-700) 45%, transparent)") }} />;

        case "ball": {
            const shadow = `0 ${cq(size * 0.06)} ${cq(size * 0.14)} rgba(0,0,0,0.28)`;
            if (state === "used")
                return (
                    <span className="flex items-center justify-center rounded-full text-white" style={{ ...box, ...ballFace("radial-gradient(circle at 40% 35%, var(--pc-300), var(--pc-800))"), boxShadow: `${shadow}, 0 0 0 ${cq(size * 0.045)} rgba(255,255,255,0.6)` }}>
                        <CheckMark size={check} />
                    </span>
                );
            const white = ballFace("radial-gradient(circle at 40% 35%, #ffffff 30%, #dfe2e6)");
            if (state === "held") return <span className="rounded-full" style={{ ...box, ...white, boxShadow: `${shadow}, 0 0 0 ${cq(size * 0.09)} ${surface === "dark" ? "var(--pc-200)" : "var(--pc-600)"}` }} />;
            if (state === "pending") return <span className="rounded-full opacity-60" style={{ ...box, ...white, ...ring(size * 0.07, surface === "dark" ? "var(--pc-100)" : "var(--pc-600)", true) }} />;
            return <span className="rounded-full" style={{ ...box, ...white, boxShadow: shadow }} />;
        }

        case "chip":
            if (state === "used")
                return (
                    <span className={cx("flex items-center justify-center rounded-full", surface === "dark" ? "bg-white text-(--pc-800)" : "bg-(--pc-700) text-white")} style={{ ...box, boxShadow: `0 ${cq(size * 0.05)} ${cq(size * 0.16)} rgba(0,0,0,0.25)` }}>
                        <CheckMark size={check} />
                    </span>
                );
            if (state === "held") return <span className={cx(round, "backdrop-blur-sm", surface === "dark" ? "bg-white/15" : "bg-(--pc-50)")} style={{ ...box, ...ring(size * 0.08, c) }} />;
            if (state === "pending") return <span className={cx(round, surface === "dark" ? "bg-white/10" : "bg-(--pc-50)")} style={{ ...box, ...ring(size * 0.07, c, true) }} />;
            return <span className={cx(round, "backdrop-blur-md", surface === "dark" ? "bg-white/22" : "bg-black/5")} style={{ ...box, ...ring(size * 0.035, surface === "dark" ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.1)") }} />;

        case "bar": {
            const lit = surface === "dark" ? "var(--pc-300)" : "var(--pc-600)";
            if (state === "used") return <span className={round} style={{ ...box, background: lit, boxShadow: surface === "dark" ? `0 0 ${cq(2.2)} color-mix(in oklab, var(--pc-400) 70%, transparent)` : undefined }} />;
            if (state === "held") return <span className={round} style={{ ...box, ...ring(0.45, lit), boxShadow: surface === "dark" ? `0 0 ${cq(1.4)} color-mix(in oklab, var(--pc-400) 45%, transparent)` : undefined }} />;
            if (state === "pending") return <span className={round} style={{ ...box, ...ring(0.4, lit, true) }} />;
            return <span className={round} style={{ ...box, background: surface === "dark" ? "rgba(255,255,255,0.11)" : "rgba(0,0,0,0.07)" }} />;
        }
    }
};

/* ------------------------------------------------------------------ */
/* A row (or two) of punches                                           */
/* ------------------------------------------------------------------ */

/**
 * Lays the punches out in up to two rows across `span` cqw: one row up to 10, then two. Golf balls go
 * five to a row while there are ten or fewer, so they stay big enough to read as balls.
 */
const PunchRows = ({ slots, mark, surface, span, maxSize, barHeight }: { slots: PunchSlotState[]; mark: PunchMarkId; surface: Surface; span: number; maxSize: number; barHeight?: number }) => {
    const n = slots.length;
    const cols = mark === "ball" && n <= 10 ? Math.min(n, 5) : n <= 10 ? n : Math.ceil(n / 2);
    const rows = Math.ceil(n / cols);
    const gap = mark === "bar" ? 1.1 : Math.min(1.6, span / cols / 5);
    const size = Math.min(maxSize, (span - gap * (cols - 1)) / cols);
    const h = mark === "bar" ? (barHeight ?? 7) / (rows > 1 ? 1.5 : 1) : undefined;
    return (
        <div className="grid justify-start" style={{ gridTemplateColumns: `repeat(${cols}, ${cq(size)})`, gap: cq(gap) }}>
            {slots.map((s, i) => (
                <PunchMark key={i} state={s} mark={mark} surface={surface} size={size} height={h} />
            ))}
        </div>
    );
};

/** "3 used · 1 held · 16 left", in the card's own colours. */
/** `inline`: inside a footer row, which sets its own size. */
const Counts = ({ slots, inline, className }: { slots: PunchSlotState[]; inline?: boolean; className?: string }) => {
    const n = (s: PunchSlotState) => slots.filter((x) => x === s).length;
    const parts = [`${n("used")} used`, n("held") && `${n("held")} held`, n("pending") && `${n("pending")} this booking`, `${n("left")} left`].filter(Boolean);
    return (
        <p className={cx("truncate tabular-nums", className)} style={inline ? undefined : { fontSize: cq(2.1), marginTop: cq(1) }}>
            {parts.join(" · ")}
        </p>
    );
};

/* ------------------------------------------------------------------ */
/* The five designs                                                    */
/* ------------------------------------------------------------------ */

interface FaceProps {
    profile: ClubProfile;
    name: string;
    title: string;
    item: PunchItem;
    number?: string;
    slots: PunchSlotState[];
    left: number;
    mark: PunchMarkId;
    /** Rendered card width in px (for the logo tile). */
    w: number;
}

const Logo = ({ profile, w, size, className }: { profile: ClubProfile; w: number; size: number; className?: string }) => (
    <ClubLogo profile={profile} size={Math.max(16, Math.round((w * size) / 100))} className={cx("shrink-0 rounded-[24%] shadow-none", className)} />
);

const Scorecard = ({ profile, name, title, item, number, slots, left, mark, w }: FaceProps) => {
    const cols = Math.min(5, slots.length);
    const rows = Math.ceil(slots.length / cols);
    const size = rows <= 2 ? 5.4 : rows === 3 ? 4.6 : 4;
    return (
        <div className="absolute inset-0 flex flex-col bg-[#f4eedf] text-(--pc-800)" style={{ backgroundImage: `url(${paperTexture})`, backgroundSize: "cover", padding: `${cq(4.6)} ${cq(5)}` }}>
            <div className="flex items-center" style={{ gap: cq(2.4) }}>
                <Logo profile={profile} w={w} size={8.5} className="ring-(--pc-800)/25" />
                <span className="self-stretch border-l border-(--pc-800)/30" />
                <div className="min-w-0 flex-1 font-serif">
                    <p className="truncate font-semibold tracking-[0.16em] uppercase" style={{ fontSize: cq(3) }}>
                        {name}
                    </p>
                    <p className="tracking-[0.3em] uppercase opacity-70" style={{ fontSize: cq(1.8), marginTop: cq(0.4) }}>
                        Punch card{number ? ` · No. ${number}` : ""}
                    </p>
                </div>
            </div>
            <p className="truncate border-t border-(--pc-800)/35 text-center font-serif font-semibold tracking-[0.2em] uppercase" style={{ fontSize: cq(2.6), marginTop: cq(2.2), paddingTop: cq(1.8) }}>
                {title} · {item.label}
            </p>
            <div className="grid flex-1 bg-(--pc-800)/55" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: cq(0.25), padding: cq(0.25), marginTop: cq(1.8) }}>
                {slots.map((s, i) => (
                    <div key={i} className="flex items-center justify-between bg-[#f6f1e4]" style={{ padding: `0 ${cq(1.4)}` }}>
                        <span className="font-serif tabular-nums" style={{ fontSize: cq(2.5) }}>
                            {i + 1}
                        </span>
                        <PunchMark state={s} mark={mark} surface="light" size={size} quietLeft={mark === "stamp"} />
                    </div>
                ))}
                {/* Blank paper to finish the last row (8 punches leave two empty boxes). */}
                {Array.from({ length: rows * cols - slots.length }).map((_, i) => (
                    <div key={`blank-${i}`} className="bg-[#f6f1e4]" />
                ))}
            </div>
            <div className="flex items-baseline justify-between font-serif" style={{ marginTop: cq(1.6), fontSize: cq(2.2) }}>
                <Counts slots={slots} inline />
                <span className="font-semibold tracking-[0.12em] uppercase">
                    {left} of {item.total} left
                </span>
            </div>
        </div>
    );
};

const Topo = ({ profile, name, title, item, number, slots, left, mark, w }: FaceProps) => (
    <div className="absolute inset-0 flex flex-col justify-between bg-(--pc-700) text-white" style={{ padding: cq(5.4) }}>
        <img src={topoTexture} alt="" className="pointer-events-none absolute inset-0 size-full object-cover opacity-25 mix-blend-screen" />
        <span className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/12 via-transparent to-black/30" />
        <div className="relative flex items-center" style={{ gap: cq(2.4) }}>
            <Logo profile={profile} w={w} size={9} className="ring-white/40" />
            <span className="self-stretch border-l border-white/35" />
            <p className="line-clamp-2 min-w-0 flex-1 font-semibold tracking-[0.14em] uppercase" style={{ fontSize: cq(2.3), lineHeight: 1.25 }}>
                {name}
            </p>
            {number && (
                <span className="font-mono text-white/70 tabular-nums" style={{ fontSize: cq(2.1) }}>
                    #{number}
                </span>
            )}
        </div>
        <div className="relative">
            <p className="font-bold tracking-[-0.01em] uppercase" style={{ fontSize: cq(6.6), lineHeight: 1 }}>
                {title}
            </p>
            <div style={{ marginTop: cq(3) }}>
                <PunchRows slots={slots} mark={mark} surface="dark" span={89} maxSize={6.6} />
            </div>
            <div className="flex items-baseline justify-between font-semibold tracking-[0.12em] uppercase" style={{ marginTop: cq(2.6), fontSize: cq(2.3) }}>
                <span className="truncate">
                    {item.label} · {left} left
                </span>
                <Counts slots={slots} inline className="font-medium tracking-normal normal-case text-white/75" />
            </div>
        </div>
    </div>
);

const Range = ({ profile, name, item, number, slots, left, mark, w }: FaceProps) => (
    <div className="absolute inset-0 flex flex-col justify-between bg-(--pc-600) text-white" style={{ padding: cq(5) }}>
        <span className="pointer-events-none absolute inset-0 opacity-70 mix-blend-soft-light" style={{ backgroundImage: `url(${dimpleTexture})`, backgroundSize: "34%" }} />
        <span className="pointer-events-none absolute inset-0 bg-radial-[at_30%_20%] from-white/18 via-transparent to-black/30" />
        <div className="relative flex items-start justify-between" style={{ gap: cq(3) }}>
            <div className="min-w-0">
                <p className="truncate font-extrabold tracking-[0.01em] uppercase" style={{ fontSize: cq(5.2), lineHeight: 1.05 }}>
                    {item.label}
                </p>
                <div className="flex items-center text-white/85" style={{ gap: cq(1.4), marginTop: cq(1.4) }}>
                    <Logo profile={profile} w={w} size={5.6} className="ring-white/40" />
                    <span className="truncate font-medium" style={{ fontSize: cq(2.2) }}>
                        {name}
                        {number ? ` · #${number}` : ""}
                    </span>
                </div>
            </div>
            <span className="shrink-0 rounded-full font-extrabold whitespace-nowrap uppercase tabular-nums" style={{ fontSize: cq(2.8), padding: `${cq(0.9)} ${cq(2.4)}`, border: `${cq(0.45)} solid white` }}>
                {left} left
            </span>
        </div>
        <div className="relative">
            <PunchRows slots={slots} mark={mark} surface="dark" span={90} maxSize={10.5} />
            <Counts slots={slots} className="font-medium text-white/80" />
        </div>
    </div>
);

const Photo = ({ profile, name, title, item, slots, left, mark, w }: FaceProps) => {
    const own = profile.heroPhoto;
    const src = own ?? heroFallbackPhotos()[0];
    return (
        <div className="absolute inset-0 bg-(--pc-900) text-white">
            <img src={src} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: objectPosition(own ? profile.heroFocus : undefined) }} />
            <span className="pointer-events-none absolute inset-x-0 top-0 h-2/5 bg-linear-to-b from-black/45 to-transparent" />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] bg-linear-to-t from-(--pc-900) via-(--pc-900)/70 to-transparent" />
            <div className="absolute flex items-center" style={{ top: cq(4.6), left: cq(5), right: cq(5), gap: cq(2) }}>
                <Logo profile={profile} w={w} size={8.4} className="ring-white/50" />
                <span className="truncate font-semibold drop-shadow-sm" style={{ fontSize: cq(2.6) }}>
                    {name}
                </span>
            </div>
            <div className="absolute" style={{ left: cq(5), right: cq(5), bottom: cq(4.6) }}>
                <div className="flex items-baseline justify-between" style={{ gap: cq(2) }}>
                    <p className="truncate font-bold" style={{ fontSize: cq(4.8), lineHeight: 1.1 }}>
                        {title}
                    </p>
                    <span className="shrink-0 font-semibold tracking-[0.1em] whitespace-nowrap uppercase tabular-nums text-white/90" style={{ fontSize: cq(2.3) }}>
                        {left} of {item.total} left
                    </span>
                </div>
                <div style={{ marginTop: cq(2.4) }}>
                    <PunchRows slots={slots} mark={mark} surface="dark" span={90} maxSize={7.4} />
                </div>
                <Counts slots={slots} className="font-medium text-white/80" />
            </div>
        </div>
    );
};

const Lounge = ({ profile, name, title, item, number, slots, left, mark, w }: FaceProps) => (
    <div className="absolute inset-0 flex flex-col justify-between bg-[#0b0d10] font-mono text-white" style={{ padding: cq(5) }}>
        <img src={loungeTexture} alt="" className="pointer-events-none absolute inset-0 size-full object-cover opacity-90" />
        <span className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60% 75% at 88% 0%, color-mix(in oklab, var(--pc-400) 42%, transparent), transparent 70%)" }} />
        <span className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ boxShadow: `inset 0 0 0 ${cq(0.3)} color-mix(in oklab, var(--pc-300) 45%, transparent)` }} />
        <div className="relative flex items-center justify-between" style={{ gap: cq(2) }}>
            <p className="truncate tracking-[0.3em] uppercase text-white/70" style={{ fontSize: cq(1.9) }}>
                {name}
            </p>
            <Logo profile={profile} w={w} size={6.4} className="ring-white/30" />
        </div>
        <div className="relative">
            <p className="truncate font-semibold tracking-[0.1em] uppercase" style={{ fontSize: cq(5.2), lineHeight: 1.1 }}>
                {title}
            </p>
            <p className="tracking-[0.18em] uppercase text-white/60" style={{ fontSize: cq(1.9), marginTop: cq(0.8) }}>
                {item.label}
                {number ? ` · #${number}` : ""}
            </p>
            <div style={{ marginTop: cq(3) }}>
                <PunchRows slots={slots} mark={mark} surface="dark" span={90} maxSize={mark === "bar" ? 12 : 6.6} barHeight={7.5} />
            </div>
            <div className="flex items-center justify-between" style={{ marginTop: cq(2.6), gap: cq(2), fontSize: cq(2.1) }}>
                <span className="shrink-0 font-semibold tracking-[0.24em] whitespace-nowrap uppercase tabular-nums" style={{ fontSize: cq(2.6), padding: `${cq(0.7)} ${cq(2.2)}`, border: `${cq(0.3)} solid color-mix(in oklab, var(--pc-300) 70%, transparent)`, borderRadius: cq(1) }}>
                    {left} left
                </span>
                <Counts slots={slots} inline className="text-white/65" />
            </div>
        </div>
    </div>
);

const FACES = { scorecard: Scorecard, topo: Topo, range: Range, photo: Photo, lounge: Lounge } satisfies Record<string, (p: FaceProps) => ReactNode>;

/* ------------------------------------------------------------------ */
/* The card                                                            */
/* ------------------------------------------------------------------ */

export const BrandedPunchCard = ({ profile, look, item, title, number, pending = 0, paletteId, width, className }: BrandedPunchCardProps) => {
    const [ref, w] = useWidth(width ?? 360);
    const design = punchDesignById(look.design);
    const mark = lookMark(look);
    const slots = punchSlots(item, pending);
    const left = slots.filter((s) => s === "left").length;
    const name = clubName(profile, courseById(profile.courseId));
    const Face = FACES[design.id];
    const n = (s: PunchSlotState) => slots.filter((x) => x === s).length;
    const label = `${name} ${title}, ${item.label}: ${n("used")} of ${item.total} punches used${n("held") ? `, ${n("held")} held` : ""}${n("pending") ? `, ${n("pending")} for this booking` : ""}, ${punchesLeft(item) - n("pending")} left`;

    return (
        <div ref={ref} className={cx("@container shrink-0", width ? undefined : "w-full", className)} style={width ? { width } : undefined}>
            <div
                role="img"
                aria-label={label}
                data-punch-design={design.id}
                data-punch-mark={mark}
                className="relative isolate aspect-[1.586] w-full overflow-hidden rounded-[4.4cqw] shadow-[0_14px_32px_-8px_rgba(0,0,0,0.35)] ring-1 ring-black/10 select-none"
                style={rampVars(paletteId ?? profile.paletteId)}
            >
                <div aria-hidden="true" className="contents">
                    <Face profile={profile} name={name} title={title} item={item} number={number} slots={slots} left={left} mark={mark} w={w} />
                </div>
            </div>
        </div>
    );
};
