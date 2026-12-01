import type { FC } from "react";
import { Button as AriaButton } from "react-aria-components";
import { Minus, Plus } from "@untitledui/icons";
import { cx } from "@/utils/cx";

export interface PunchStepperProps {
    value: number;
    min?: number;
    max: number;
    onChange: (n: number) => void;
    /** "Punches": the visible label before the buttons. */
    label?: string;
    /** What the number counts, for screen readers: "Punches on Large Range Bucket". */
    "aria-label"?: string;
    isDisabled?: boolean;
    className?: string;
}

const StepButton = ({ icon: Icon, label, onPress, isDisabled }: { icon: FC<{ className?: string }>; label: string; onPress: () => void; isDisabled?: boolean }) => (
    <AriaButton
        aria-label={label}
        onPress={onPress}
        isDisabled={isDisabled}
        className="press-scale flex size-[32px] cursor-pointer items-center justify-center rounded-full bg-tertiary text-fg-secondary outline-none transition duration-100 ease-linear data-[focus-visible]:ring-4 data-[focus-visible]:ring-brand-300/60 data-[pressed]:bg-quaternary disabled:cursor-not-allowed disabled:opacity-50"
    >
        <Icon className="size-4" aria-hidden="true" />
    </AriaButton>
);

/** "Punches [−] 2 [+]": how many of a line's items a punch card covers (1 of 2 buckets). */
export const PunchStepper = ({ value, min = 1, max, onChange, label = "Punches", isDisabled, className, ...props }: PunchStepperProps) => {
    const name = props["aria-label"] ?? label;
    return (
        <div role="group" aria-label={name} className={cx("flex items-center gap-3", className)}>
            <span className="flex-1 text-ios-subheadline text-secondary">{label}</span>
            <StepButton icon={Minus} label={`Fewer ${label.toLowerCase()}`} onPress={() => onChange(Math.max(min, value - 1))} isDisabled={isDisabled || value <= min} />
            <output aria-live="polite" className="w-6 text-center text-ios-headline text-primary tabular-nums">
                {value}
            </output>
            <StepButton icon={Plus} label={`More ${label.toLowerCase()}`} onPress={() => onChange(Math.min(max, value + 1))} isDisabled={isDisabled || value >= max} />
        </div>
    );
};
