import { useState, type ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { ChevronDown, Clock, Users01 } from "@untitledui/icons";
import { Button } from "@/components/base/button";
import { GlassPillButton } from "@/components/base/glass-button";
import { useStatusBarTone } from "@/components/device/iphone-frame";
import { Screen, useNavChromeHeight } from "@/components/device/screen";
import { AlertDialog } from "@/components/feedback/alert-dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { courseById } from "@/data/crane";
import { groupsAhead, WAITLIST_YOU_ID, type WaitlistGroup, type WaitlistStatus } from "@/data/waitlist";
import { cx } from "@/utils/cx";
import heroUrl from "./images/waitlist-hero.jpg";
import { ProfileNav } from "./profile-shared";

export interface WaitlistScreenProps {
    /** The waitlist the golfer is on. Leave unset for the empty state. */
    waitlist?: WaitlistStatus;
    onJoin?: () => void;
    /** Back button label: "Profile" (default) or "Home" when opened from the Home banner. */
    backLabel?: string;
}

/**
 * Waitlist — empty (IMG_2186: "Join" in the nav bar, featured empty state centred on screen),
 * or, once the golfer has joined, their place in line: a photo band with "You're on the
 * waitlist!", a card with when they joined and how many groups are ahead, then the line itself
 * in two folding sections (Up next, Waiting) with the golfer's own row highlighted.
 */
export const WaitlistScreen = ({ waitlist, onJoin, backLabel }: WaitlistScreenProps) => {
    const [current, setCurrent] = useState(waitlist);
    const [confirmLeave, setConfirmLeave] = useState(false);
    const join = <GlassPillButton onPress={onJoin}>Join</GlassPillButton>;

    if (!current) {
        return (
            <Screen nav={<ProfileNav title="Waitlist" backLabel={backLabel} trailing={join} />}>
                <div className="flex min-h-full flex-col">
                    <EmptyState variant="featured" icon={Clock} title="No Waitlists" description="You haven't joined any waitlists yet." />
                </div>
            </Screen>
        );
    }

    const ahead = groupsAhead(current);
    // topInset 0 and a transparent nav: the photo runs to the top of the screen, with only the glass buttons over it.
    return (
        <Screen topInset={0} nav={<ProfileNav title="Waitlist" backLabel={backLabel} trailing={join} titleTone="inverse" surface="transparent" divider={false} />}>
            <WaitlistBand courseName={courseById(current.courseId).name} />
            <div className="relative -mt-10 px-gutter pb-6">
                <div className="overflow-hidden rounded-ios-card bg-primary shadow-ios-card ring-1 ring-secondary/60">
                    <div className="grid grid-cols-2 divide-x divide-border-secondary border-b border-secondary">
                        <Stat label="Joined at" value={current.joinedAt} />
                        <Stat label="Ahead of you" value={ahead === 1 ? "1 group" : `${ahead} groups`} />
                    </div>
                    <LineSection title="Up next" groups={current.upNext} />
                    <div className="h-px bg-border-secondary" />
                    <LineSection title="Waiting" groups={current.waiting} />
                </div>

                <p className="mt-3 px-1 text-ios-footnote text-tertiary">
                    We'll send you a notification when you're up next. When it says Ready, head to the first tee.
                </p>
                <div className="mt-4 flex justify-center">
                    <Button color="plain-destructive" onPress={() => setConfirmLeave(true)}>
                        Leave waitlist
                    </Button>
                </div>
            </div>

            <AlertDialog
                isOpen={confirmLeave}
                onOpenChange={setConfirmLeave}
                title="Leave the waitlist?"
                message="You'll lose your place in line. You can join again, but you'll go to the back."
                actions={[
                    { label: "Stay", style: "cancel" },
                    { label: "Leave", style: "destructive", onPress: () => setCurrent(undefined) },
                ]}
            />
        </Screen>
    );
};

/** Photo band behind the top of the card: the headline and the course. */
const WaitlistBand = ({ courseName }: { courseName: string }) => {
    const navHeight = useNavChromeHeight();
    // White status bar icons over the photo; the frame's own tone comes back on leaving.
    useStatusBarTone("light");
    return (
        <div className="relative overflow-hidden px-gutter pb-16 text-center" style={{ paddingTop: navHeight + 96 }}>
            {/* JackRabbit's standby-board photo (golfers waiting at the first tee), shaded so white type reads. */}
            <img src={heroUrl} alt="" aria-hidden="true" className="absolute inset-0 size-full object-cover object-[center_42%]" />
            {/* Top shade for the status bar and nav title; bottom shade for the headline. */}
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-black/55 to-black/0" />
            <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-black/0 via-black/20 via-40% to-black/70" />
            <div className="relative">
                <h2 className="text-ios-title2 font-bold text-white">You're on the waitlist!</h2>
                <p className="mt-1 text-ios-subheadline text-white/85">{courseName}</p>
            </div>
        </div>
    );
};

const Stat = ({ label, value }: { label: string; value: ReactNode }) => (
    <div className="flex flex-col items-center gap-1 px-3 py-4 text-center">
        <span className="text-ios-caption1 tracking-wide text-tertiary uppercase">{label}</span>
        <span className="text-ios-title3 text-primary tabular-nums">{value}</span>
    </div>
);

/** One step of the line. Folds away like the sections it's modelled on; open by default. */
const LineSection = ({ title, groups }: { title: string; groups: WaitlistGroup[] }) => {
    const [open, setOpen] = useState(true);
    return (
        <section>
            <AriaButton
                aria-expanded={open}
                onPress={() => setOpen((o) => !o)}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left outline-none data-[pressed]:bg-primary_hover"
            >
                <span className="text-ios-headline text-primary">
                    {title} <span className="font-normal text-tertiary">({groups.length})</span>
                </span>
                <ChevronDown className={cx("size-5 text-fg-brand-primary transition duration-100 ease-linear", open && "rotate-180")} aria-hidden="true" />
            </AriaButton>
            {open && (
                <div className="pb-2">
                    <div className="flex justify-between px-4 pb-1 text-ios-caption1 tracking-wide text-tertiary uppercase">
                        <span>Group</span>
                        <span>Players</span>
                    </div>
                    <ul>
                        {groups.map((g) => (
                            <GroupRow key={g.id} group={g} />
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
};

const GroupRow = ({ group }: { group: WaitlistGroup }) => {
    const you = group.id === WAITLIST_YOU_ID;
    return (
        <li className={cx("flex items-center justify-between px-4 py-2.5", you && "bg-brand-primary_alt")}>
            <span className={cx("text-ios-body", you ? "font-semibold text-brand-secondary" : "text-primary")}>
                {you ? "You!" : group.name}
            </span>
            <span className={cx("flex items-center gap-1.5 text-ios-body tabular-nums", you ? "font-semibold text-brand-secondary" : "text-secondary")}>
                <Users01 className={cx("size-4", you ? "text-fg-brand-primary" : "text-fg-quaternary")} aria-hidden="true" />
                {group.partySize}
            </span>
        </li>
    );
};
