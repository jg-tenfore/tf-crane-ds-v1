/**
 * Sample tee-time waitlist for Profile › Waitlist.
 *
 * Same steps and names as the JackRabbit kiosk's standby board, so the phone and the
 * kiosk tell the same story: a group joins (Waiting), is moved to Up next, then is
 * called to the first tee (Ready). The board only ever shows first name + last initial.
 */
import { USER } from "./crane";

export interface WaitlistGroup {
    id: string;
    /** First name and last initial, as the board shows it. */
    name: string;
    partySize: number;
}

export interface WaitlistStatus {
    /** The course whose tee sheet the waitlist is for. */
    courseId: string;
    /** When the golfer joined, shown in the course's local time. */
    joinedAt: string;
    /** Groups called next, front of the line first. */
    upNext: WaitlistGroup[];
    /** Groups still waiting, in order; the golfer's own group is the one with id "you". */
    waiting: WaitlistGroup[];
}

export const WAITLIST_YOU_ID = "you";

export const SAMPLE_WAITLIST: WaitlistStatus = {
    courseId: "sagamore-hampton",
    joinedAt: "7:42 AM",
    upNext: [
        { id: "mia-k", name: "Mia K.", partySize: 2 },
        { id: "henry-w", name: "Henry W.", partySize: 4 },
    ],
    waiting: [
        { id: "noah-t", name: "Noah T.", partySize: 2 },
        { id: WAITLIST_YOU_ID, name: `${USER.firstName} ${USER.lastName[0]}.`, partySize: 2 },
    ],
};

/** Groups between the golfer and the first tee: everyone up next, plus everyone waiting in front of them. */
export const groupsAhead = (w: WaitlistStatus) => {
    const mine = w.waiting.findIndex((g) => g.id === WAITLIST_YOU_ID);
    return w.upNext.length + (mine < 0 ? w.waiting.length : mine);
};

/** The golfer's own group on the list. */
export const yourGroup = (w: WaitlistStatus) => w.waiting.find((g) => g.id === WAITLIST_YOU_ID);
