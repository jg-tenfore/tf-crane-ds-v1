import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileStack } from "./profile-story-helpers";

const meta: Meta = {
    title: "Prototypes/iPhone app/Profile ∕ Account/Waitlist",
    parameters: {
        phone: true,
        docs: { description: { component: "Waitlist. **Empty** recreates IMG_2186: “Join” glass pill in the nav bar and a featured empty state centred on screen. **On the waitlist** shows the golfer’s place in line once they’ve joined." } },
    },
};
export default meta;
type Story = StoryObj;

/** No waitlists joined yet. */
export const Empty: Story = { render: () => <ProfileStack route="waitlist" /> };

/** Joined: when they joined, groups ahead, and the line (Up next, Waiting) with their own row highlighted. Same steps and names as the JackRabbit kiosk board. */
export const OnTheWaitlist: Story = { name: "On the waitlist", render: () => <ProfileStack route="waitlist" params={{ id: "joined" }} /> };
