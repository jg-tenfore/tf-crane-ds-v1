import { Button as AriaButton } from "react-aria-components";
import { ChevronRight, Clock } from "@untitledui/icons";
import { useStack } from "@/components/prototype/stack-navigator";
import { courseById } from "@/data/crane";
import { groupsAhead, SAMPLE_WAITLIST, type WaitlistStatus } from "@/data/waitlist";

export interface WaitlistBannerProps {
    waitlist?: WaitlistStatus;
    /** Defaults to pushing the golfer's place in line (`waitlist:joined`) on the current stack. */
    onPress?: () => void;
}

/**
 * WaitlistBanner — sits at the top of Home while the golfer is on a tee-time waitlist, so they can see
 * their place without going to Profile › Waitlist. Soft green, like the golfer's own row on the
 * Waitlist screen; one tap opens it.
 */
export const WaitlistBanner = ({ waitlist = SAMPLE_WAITLIST, onPress }: WaitlistBannerProps) => {
    const stack = useStack();
    const ahead = groupsAhead(waitlist);
    const course = courseById(waitlist.courseId);
    return (
        <AriaButton
            onPress={onPress ?? (() => stack.push("waitlist", { id: "joined" }))}
            className="flex w-full items-center gap-3 rounded-ios-card bg-brand-primary_alt p-3.5 text-left shadow-ios-card ring-1 ring-brand/20 outline-none transition duration-100 ease-linear data-[pressed]:bg-brand-secondary"
        >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary">
                <Clock className="size-6 text-fg-brand-primary" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-ios-headline text-brand-secondary">You're on the waitlist</span>
                <span className="block truncate text-ios-subheadline text-secondary">
                    {course.name.replace(/ (Golf Club|Golf Course|Country Club|Golf Links)$/, "")} · {ahead === 0 ? "You're next" : ahead === 1 ? "1 group ahead" : `${ahead} groups ahead`}
                </span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />
        </AriaButton>
    );
};
