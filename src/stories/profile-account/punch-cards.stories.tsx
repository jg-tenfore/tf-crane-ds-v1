import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProfileStack } from "./profile-story-helpers";

const meta: Meta = {
    title: "Prototypes/iPhone app/Profile ∕ Account/Punch Cards",
    parameters: {
        phone: true,
        docs: { description: { component: "Recreates **IMG_8575** and the empty state **IMG_2187**. Since Nov 30 the screen shows the golfer's multi-item cards (Buck wording: Any round, Any activity) as dots: used, held by an upcoming bay reservation, and left. The references were captured in Warm Dark — flip the toolbar Theme to compare." } },
    },
};
export default meta;
type Story = StoryObj;

export const Default: Story = { render: () => <ProfileStack route="punch-cards" /> };

export const Empty: Story = { render: () => <ProfileStack route="punch-cards" params={{ cards: [] }} /> };
