import { QrCode01 } from "@untitledui/icons";
import { Button } from "@/components/base/button";
import { useStack } from "@/components/prototype/stack-navigator";
import { KIOSK_TEE_TIME } from "@/data/kiosk-check-in";

export interface KioskCheckInCardProps {
    /** Today's tee time, e.g. "10:30 AM". */
    time?: string;
    /** Defaults to pushing Kiosk Sign-In on the current stack. */
    onShowCode?: () => void;
}

/**
 * Option A (Dec 9 review): on a day with a tee time, Home leads with the kiosk code, so it's one tap from
 * unlocking the phone instead of Profile › Sign in to Kiosk. Shown all day whenever there's a tee time today,
 * with no location permission (Justin, Dec 9). Same brand card as Profile's Wallet Pass.
 */
export const KioskCheckInCard = ({ time = KIOSK_TEE_TIME.time, onShowCode }: KioskCheckInCardProps) => {
    const stack = useStack();
    return (
        <div className="relative overflow-hidden rounded-ios-card bg-brand-solid shadow-ios-card">
            {/* Darken toward the left, like the Wallet Pass card on Profile. */}
            <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-black/30 via-black/10 to-white/5" />
            <div className="relative p-4">
                <p className="text-ios-subheadline font-semibold text-white/80">Tee time today · {time}</p>
                <h2 className="mt-0.5 text-ios-title2 text-white">Check in at the kiosk</h2>
                <Button
                    size="lg"
                    color="tinted"
                    fullWidth
                    iconLeading={QrCode01}
                    onPress={onShowCode ?? (() => stack.push("kiosk-sign-in"))}
                    className="mt-3 bg-primary text-brand-secondary data-[pressed]:bg-primary_hover"
                >
                    Show my kiosk code
                </Button>
            </div>
        </div>
    );
};
