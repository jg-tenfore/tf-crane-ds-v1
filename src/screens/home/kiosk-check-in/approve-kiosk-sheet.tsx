import { FaceId } from "@untitledui/icons";
import { Button } from "@/components/base/button";
import { BottomSheet } from "@/components/overlays/bottom-sheet";
import { KIOSK_NAME, KIOSK_PAIRING_CODE, formatPairingCode } from "@/data/kiosk-check-in";
import { useCourse } from "@/screens/chrome/course-context";
import { CourseLogo } from "@/screens/chrome/course-logo";

export interface ApproveKioskSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    /** The kiosk's six-character code, shown as "4K7 Q9M". */
    code?: string;
    /** When the kiosk asked, e.g. "just now". */
    when?: string;
    onApprove?: () => void;
    onDecline?: () => void;
}

/** "Sagamore Spring Golf Club" → "Sagamore Spring": the club's name without its golf suffix, for "the … kiosk". */
export const kioskPlace = (courseName: string) => courseName.replace(/\s+(Golf Club|Golf Course|Country Club|Golf Links)$/, "");

/**
 * Option C (Dec 9 review): scanning the kiosk's QR, with Crane or the phone's camera, raises this sheet over
 * whatever Crane was showing. The course's logo says which kiosk it is, the code matches the one on the
 * kiosk's screen, and Face ID approves. The code is new every 2 minutes and works once, at one kiosk.
 */
export const ApproveKioskSheet = ({ isOpen, onOpenChange, code = KIOSK_PAIRING_CODE, when = "just now", onApprove, onDecline }: ApproveKioskSheetProps) => {
    const { course } = useCourse();
    const close = () => onOpenChange(false);
    const place = kioskPlace(course.name);
    return (
        <BottomSheet isOpen={isOpen} onOpenChange={onOpenChange} detent="medium" hideClose aria-label={`Sign in to the ${place} kiosk`}>
            <div className="flex flex-col items-center px-5 pt-6 pb-[30px] text-center">
                <CourseLogo course={course} size={72} className="rounded-ios-control" />
                <h2 className="mt-4 text-ios-title2 text-primary">Sign in to the {place} kiosk?</h2>
                <p className="mt-1.5 text-ios-subheadline text-tertiary">
                    {KIOSK_NAME} · {when}
                </p>
                <p className="mt-1 font-mono text-ios-subheadline tracking-[0.15em] text-secondary">Code {formatPairingCode(code)}</p>
                <Button
                    size="lg"
                    fullWidth
                    iconLeading={FaceId}
                    className="mt-6"
                    onPress={() => {
                        onApprove?.();
                        close();
                    }}
                >
                    Approve with Face ID
                </Button>
                <Button
                    size="lg"
                    color="plain-destructive"
                    fullWidth
                    className="mt-2"
                    onPress={() => {
                        onDecline?.();
                        close();
                    }}
                >
                    Not me
                </Button>
                <p className="mt-1 text-ios-footnote text-quaternary">Only approve if you're standing at this kiosk.</p>
            </div>
        </BottomSheet>
    );
};
