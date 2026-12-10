import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { UNSAFE_PortalProvider } from "react-aria";
import { cx } from "@/utils/cx";
import { StatusBar, type StatusBarProps } from "./status-bar";
import deviceFrameUrl from "./images/iphone-18-pro-frame.png";
import glassMaskUrl from "./images/iphone-18-pro-glass-mask.png";

/** iPhone 17 logical resolution (pt). Every Crane screen is authored at this size. */
export const IPHONE_17 = {
    width: 402,
    height: 874,
    safeTop: 62,
    safeBottom: 34,
    cornerRadius: 55,
    island: { width: 126, height: 37, top: 11 },
} as const;

/**
 * The real device for `variant="device"`: ls.graphics "iPhone 18 Pro Isolated, Scene 13" (mockup
 * 6b0734d2c3f5e537fef5f705), rendered once with a magenta screen and the magenta cut out
 * (scripts/device-cutout.mjs, from TF JackRabbit's Dec 9 review). That gives a frame PNG with a hole the exact
 * shape of the glass, and an alpha mask of the glass. The live 402 × 874 screen sits BEHIND the frame, scaled to
 * cover the glass and trimmed by the mask, so the bezel, its corners and the device's own Dynamic Island cover the
 * edge: flush by construction, no radius matched by hand.
 */
const REAL_DEVICE = {
    frame: { width: 1169, height: 2387 },
    glass: { x: 55, y: 46, width: 1060, height: 2292 },
} as const;
/** Device px per screen pt: the screen covers the glass at 1:1, so text stays crisp at 402 × 874. */
const DEVICE_COVER = Math.max(REAL_DEVICE.glass.width / IPHONE_17.width, REAL_DEVICE.glass.height / IPHONE_17.height);
const toPt = (px: number) => px / DEVICE_COVER;

/** Outer size (pt) of `variant="device"`: the iPhone 18 Pro body around the 402 × 874 screen. */
export const IPHONE_DEVICE = { width: toPt(REAL_DEVICE.frame.width), height: toPt(REAL_DEVICE.frame.height) } as const;

/** Safe-area insets (pt) for the screen being rendered. */
export interface SafeArea {
    top: number;
    bottom: number;
}
const SafeAreaContext = createContext<SafeArea>({ top: IPHONE_17.safeTop, bottom: IPHONE_17.safeBottom });

/**
 * Insets for the current screen: iPhone 17's 62 / 34 inside the Storybook frame, or the real
 * device's `env(safe-area-inset-*)` when the prototype runs full-screen on a phone.
 */
export const useSafeArea = () => useContext(SafeAreaContext);

/** Lets the screen on top ask for a status bar tone (e.g. light over a dark photo). */
const StatusBarToneContext = createContext<(tone: StatusBarProps["tone"] | null) => void>(() => {});

/**
 * Call from a screen that needs a different status bar than the frame's (white icons over a hero photo).
 * The frame's own tone comes back when the screen unmounts.
 */
export const useStatusBarTone = (tone: StatusBarProps["tone"]) => {
    const set = useContext(StatusBarToneContext);
    useEffect(() => {
        set(tone);
        return () => set(null);
    }, [set, tone]);
};

/** Reads env(safe-area-inset-*) via a hidden probe element. */
const useEnvSafeArea = (enabled: boolean): SafeArea | null => {
    const [area, setArea] = useState<SafeArea | null>(null);
    useLayoutEffect(() => {
        if (!enabled) return;
        const probe = document.createElement("div");
        probe.style.cssText = "position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)";
        document.body.appendChild(probe);
        const read = () => {
            const cs = getComputedStyle(probe);
            setArea({ top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0 });
        };
        read();
        window.addEventListener("resize", read);
        return () => {
            window.removeEventListener("resize", read);
            probe.remove();
        };
    }, [enabled]);
    return area;
};

export interface IPhoneFrameProps {
    children: ReactNode;
    /**
     * `device` puts the screen in a real iPhone 18 Pro (ls.graphics), the default for presentations and reviews.
     * `bare` renders just the 402×874 screen (side-by-side comparisons, tight grids).
     * `fullscreen` fills its parent with no simulated hardware and uses the real device's
     * safe areas — for running the prototype on an actual phone.
     */
    variant?: "device" | "bare" | "fullscreen";
    /** Status bar foreground. `dark` = black glyphs on light screens. */
    statusBar?: StatusBarProps["tone"] | "hidden";
    statusBarTime?: string;
    /** Draw the home indicator bar along the bottom edge. */
    homeIndicator?: boolean;
    /** Home indicator colour, independent of the status bar (a hero photo up top doesn't mean a dark bottom). */
    homeIndicatorTone?: "dark" | "light";
    /** Render the screen in the dark theme. */
    dark?: boolean;
    className?: string;
}

/**
 * IPhoneFrame — a pixel-accurate iPhone 17 viewport (402 × 874 pt).
 *
 * Overlays (sheets, alerts, drawers) portal into the screen rather than <body>, so a
 * modal opened inside a story stays clipped to the phone just like it would on device.
 */
export const IPhoneFrame = ({
    children,
    variant = "device",
    statusBar = "dark",
    statusBarTime = "9:41",
    homeIndicator = true,
    dark = false,
    homeIndicatorTone = dark ? "light" : "dark",
    className,
}: IPhoneFrameProps) => {
    const screenRef = useRef<HTMLDivElement>(null);
    const fullscreen = variant === "fullscreen";
    const env = useEnvSafeArea(fullscreen);
    // In a browser tab the OS bars sit outside the page (env = 0), so keep a little breathing room.
    const safeArea: SafeArea = fullscreen ? { top: Math.max(env?.top ?? 0, 14), bottom: Math.max(env?.bottom ?? 0, 12) } : { top: IPHONE_17.safeTop, bottom: IPHONE_17.safeBottom };
    // Re-render once mounted so the portal container exists before any overlay opens.
    const [, setMounted] = useState(false);
    const [toneOverride, setToneOverride] = useState<StatusBarProps["tone"] | null>(null);

    const screen = (
        <div
            ref={(node) => {
                if (node && !screenRef.current) {
                    screenRef.current = node;
                    setMounted(true);
                }
            }}
            data-device-screen
            className={cx(
                "relative isolate overflow-hidden bg-secondary font-body text-primary antialiased",
                dark && "dark-mode",
                variant === "bare" && "rounded-ios-device shadow-ios-float",
            )}
            style={{
                width: fullscreen ? "100%" : IPHONE_17.width,
                height: fullscreen ? "100%" : IPHONE_17.height,
                // In the real device the glass mask shapes the corners.
                borderRadius: variant === "bare" ? IPHONE_17.cornerRadius : 0,
                // Lets descendants use `absolute` overlays and `transform` without escaping the screen.
                transform: "translateZ(0)",
            }}
        >
            <SafeAreaContext.Provider value={safeArea}>
                <StatusBarToneContext.Provider value={setToneOverride}>
                    <UNSAFE_PortalProvider getContainer={() => screenRef.current}>{children}</UNSAFE_PortalProvider>
                </StatusBarToneContext.Provider>
            </SafeAreaContext.Provider>

            {!fullscreen && statusBar !== "hidden" && <StatusBar tone={toneOverride ?? statusBar} time={statusBarTime} />}

            {/* Dynamic Island: the real device's frame draws its own. */}
            {variant === "bare" && <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 z-[100] -translate-x-1/2 rounded-full bg-black"
                style={{ top: IPHONE_17.island.top, width: IPHONE_17.island.width, height: IPHONE_17.island.height }}
            />}

            {homeIndicator && !fullscreen && (
                <div
                    aria-hidden="true"
                    className={cx(
                        "pointer-events-none absolute bottom-2 left-1/2 z-[100] h-[5px] w-[139px] -translate-x-1/2 rounded-full",
                        homeIndicatorTone === "light" ? "bg-white" : "bg-black",
                    )}
                />
            )}
        </div>
    );

    if (variant === "bare") return <div className={className}>{screen}</div>;
    if (fullscreen) return <div className={cx("h-full w-full", className)}>{screen}</div>;

    // Real device: the glass box in pt, with the screen centred in it (it covers the glass, so a couple of pt overhang).
    const glass = { left: toPt(REAL_DEVICE.glass.x), top: toPt(REAL_DEVICE.glass.y), width: toPt(REAL_DEVICE.glass.width), height: toPt(REAL_DEVICE.glass.height) };
    return (
        <div className={cx("relative inline-block shrink-0 drop-shadow-[0_24px_40px_rgba(16,24,40,0.22)]", className)} style={{ width: IPHONE_DEVICE.width, height: IPHONE_DEVICE.height }}>
            <div
                className="absolute overflow-hidden"
                style={{ ...glass, maskImage: `url(${glassMaskUrl})`, WebkitMaskImage: `url(${glassMaskUrl})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }}
            >
                <div className="absolute" style={{ left: (glass.width - IPHONE_17.width) / 2, top: (glass.height - IPHONE_17.height) / 2 }}>
                    {screen}
                </div>
            </div>
            <img src={deviceFrameUrl} alt="" aria-hidden="true" draggable={false} className="pointer-events-none absolute inset-0 size-full select-none" />
        </div>
    );
};
