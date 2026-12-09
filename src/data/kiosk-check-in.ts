/**
 * Faster kiosk check-in (review, Dec 9): the one case every option is shown on. Kept word for word with
 * TF JackRabbit's matching review (tf-jackrabbit-ds-v1 src/reviews/faster-check-in/data.ts), so the kiosk
 * and the phone tell the same story.
 */

/** The golfer's course for the review. */
export const KIOSK_COURSE_ID = "sagamore-spring";

/** Today's tee time. Checking in is arriving and paying what's still owed (decided Dec 9). */
export const KIOSK_TEE_TIME = {
    time: "10:30 AM",
    course: "The Championship",
    holes: 18,
    players: 4,
    /** Be at the first tee by. */
    firstTee: "10:20",
} as const;

/** A sample member number on the Wallet pass (no real account details in stories). */
export const KIOSK_MEMBER_NUMBER = "SSGC 000142";

/** Where the kiosk stands, as the pass and the approve sheet name it. */
export const KIOSK_NAME = "Pro shop kiosk";

/**
 * Option C's code: the kiosk shows it (QR and typed), the phone approves it. Six characters from the same
 * alphabet as Kiosk Sign-In (0–9, A–Z without I and O), new every 2 minutes, one kiosk, once (Justin, Dec 9).
 */
export const KIOSK_PAIRING_CODE = "4K7Q9M";
export const KIOSK_PAIRING_LIFETIME_MINUTES = 2;
export const kioskPairingPayload = (code = KIOSK_PAIRING_CODE, kiosk = "sagamore-pro-shop") => `crane://kiosk-pair?code=${code}&kiosk=${kiosk}`;

/** "4K7Q9M" → "4K7 Q9M": the way the code is shown and typed. */
export const formatPairingCode = (code: string) => `${code.slice(0, 3)} ${code.slice(3)}`;
