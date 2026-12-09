import type { ReactNode } from "react";
import { motion } from "motion/react";
import { TODAY, USER } from "@/data/crane";
import { KIOSK_MEMBER_NUMBER, KIOSK_NAME, KIOSK_TEE_TIME } from "@/data/kiosk-check-in";
import { useCourse } from "@/screens/chrome/course-context";
import { AppGlyph, ClubCrest, DoneCheck, TapWaves } from "./kiosk-icons";

/*
 * Option B (Dec 9 review): the iPhone lock screen with the club's member pass raised near the kiosk.
 * NEW to Crane: an iOS system surface, not an app screen, and Crane has no lock screen or Wallet pass yet.
 * Stories show it in IPhoneFrame with light status bar glyphs and a light home indicator.
 */

/** The lock-screen date and clock: a very large, heavy rounded numeral. */
const LockClock = ({ time }: { time: string }) => (
    <div className="pt-[62px] text-center text-white">
        <p className="text-ios-title3 text-white/90">{TODAY.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
        <p className="font-rounded text-[104px] leading-[104px] font-bold tracking-[-2px] tabular-nums">{time}</p>
    </div>
);

/** The club's member pass, the way Wallet shows it raised: a card, not an app screen. */
export const MemberPass = ({ done = false }: { done?: boolean }) => {
    const { course } = useCourse();
    return (
        <div className="relative overflow-hidden rounded-ios-card bg-brand-solid text-white shadow-ios-float">
            <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-black/30" />
            <div className="relative px-5 pt-4 pb-5">
                <div className="flex items-center gap-2">
                    <ClubCrest className="size-8" />
                    <span className="text-ios-footnote font-semibold tracking-[0.6px] uppercase">{course.name}</span>
                </div>
                <div className="mt-6 flex items-end justify-between">
                    <div>
                        <p className="text-ios-caption1 text-white/70 uppercase">Member</p>
                        <p className="text-ios-title2">
                            {USER.firstName} {USER.lastName}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-ios-caption1 text-white/70 uppercase">Today</p>
                        <p className="text-ios-headline tabular-nums">{KIOSK_TEE_TIME.time}</p>
                    </div>
                </div>
                <div className="mt-4 flex justify-between border-t border-white/20 pt-3 text-ios-footnote text-white/75">
                    <span>{KIOSK_MEMBER_NUMBER}</span>
                    <span>
                        {KIOSK_TEE_TIME.course} · {KIOSK_TEE_TIME.players} players
                    </span>
                </div>
            </div>
            {done && (
                <motion.div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
                    <DoneCheck className="size-[76px]" stroke={4.5} />
                    <p className="mt-2 text-ios-headline">Done</p>
                </motion.div>
            )}
        </div>
    );
};

/** The contactless prompt Wallet shows under a raised pass. */
const HoldNearReader = () => (
    <div className="mt-8 flex flex-col items-center text-white">
        <span className="relative flex size-[96px] items-center justify-center">
            {/* A ring breathing outward: the phone is looking for the reader. */}
            <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full ring-2 ring-white/50"
                animate={{ scale: [0.7, 1.15], opacity: [0.8, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
            />
            <span className="absolute inset-[10px] rounded-full bg-white/10 ring-1 ring-white/30" />
            <TapWaves className="relative size-[54px]" />
        </span>
        <p className="mt-3 text-ios-headline">Hold Near Reader</p>
        <p className="mt-1 text-ios-subheadline text-white/70">{KIOSK_NAME}</p>
    </div>
);

/** Crane's check-in notification, in the system banner shape: app icon, title, time, one line. On Liquid Glass. */
const CheckedInNotification = () => (
    <motion.div
        role="status"
        className="glass mt-6 flex gap-3 rounded-[22px] p-3 text-primary"
        initial={{ opacity: 0, y: -16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
        <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[9px] bg-brand-solid text-white">
            <AppGlyph className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
                <p className="text-ios-subheadline font-semibold">You're checked in</p>
                <p className="text-ios-footnote text-tertiary">now</p>
            </div>
            <p className="text-ios-subheadline text-secondary">
                {KIOSK_TEE_TIME.time} on {KIOSK_TEE_TIME.course}. Be at the first tee by {KIOSK_TEE_TIME.firstTee}. Your cart is at the bag drop.
            </p>
        </div>
    </motion.div>
);

export interface LockScreenProps {
    /** `raised`: the pass is up, waiting for the reader. `checked-in`: the tap went through. */
    state?: "raised" | "checked-in";
    /** Lock-screen clock. */
    time?: string;
    children?: ReactNode;
}

/**
 * LockScreen: club-green wallpaper, the date and clock, and the member pass raised near the kiosk. Fills the
 * 402 × 874 frame; the frame draws the status bar and home indicator.
 */
export const LockScreen = ({ state = "raised", time = "10:12" }: LockScreenProps) => (
    <div className="relative h-full overflow-hidden bg-brand-section">
        <div aria-hidden="true" className="absolute inset-0 bg-radial-[at_50%_0%] from-white/15 via-transparent to-black/60" />
        <div className="relative">
            <LockClock time={time} />
            <div className="px-5 pt-[96px]">
                <MemberPass done={state === "checked-in"} />
                {state === "raised" ? <HoldNearReader /> : <CheckedInNotification />}
            </div>
        </div>
    </div>
);
