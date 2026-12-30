import type { Meta, StoryObj } from "@storybook/react-vite";
import { CORAL_LISTING, MEMPHIS_LISTING, RIDGES_LISTING, SAGAMORE_LISTING } from "@/data/square205-listings";
import { ListingScreen } from "@/screens/square205/listing-page";

/**
 * The booking widget on a real page: a club's listing on the TenFore marketplace (tenfore.golf/clubs/…).
 *
 * The template is the Sagamore Spring listing. The widget replaces the rail's plain "Book Now" button,
 * so golfers pick a course, guests, a day and a time without leaving the listing, and can turn on a
 * text alert when nothing fits. The page stays TenFore-neutral; only the widget wears the club's colours.
 *
 * Coral Canyon, The Ridges and Memphis Public Links use the same template, filled from their
 * Square205 club-site data, so the listing and the club website always agree.
 */
const meta: Meta = {
    title: "Square205/Listing page",
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

export const Sagamore: Story = { name: "Sagamore Spring", render: () => <ListingScreen listing={SAGAMORE_LISTING} /> };
export const SagamoreMobile: Story = { name: "Sagamore Spring · mobile", render: () => <ListingScreen listing={SAGAMORE_LISTING} width="mobile" /> };
export const CoralCanyon: Story = { name: "Coral Canyon", render: () => <ListingScreen listing={CORAL_LISTING} /> };
export const Ridges: Story = { name: "The Ridges at Sand Creek", render: () => <ListingScreen listing={RIDGES_LISTING} /> };
export const Memphis: Story = { name: "Memphis Public Links (course picker)", render: () => <ListingScreen listing={MEMPHIS_LISTING} /> };
