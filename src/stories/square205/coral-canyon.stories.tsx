import type { Meta, StoryObj } from "@storybook/react-vite";
import { courseById } from "@/data/crane";
import { CORAL_CANYON } from "@/data/square205";
import { ClubSiteScreen } from "@/screens/square205/club-site";
import { checkoutPath, defaultTeeTime, TODAY_ID } from "@/screens/web/tee-times/tee-times-data";

/**
 * Coral Canyon (Washington, Utah) on the Square205 template: editorial serif, sharp corners, sand page,
 * the club's brown. Every link works: the header's "Book a tee time", the hero booking bar and the
 * "Next open tee times" cards all land in Crane Web booking, still on coralcanyongolf.com.
 */
const meta: Meta = {
    title: "Square205/Coral Canyon",
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

const club = CORAL_CANYON;
const t = defaultTeeTime(courseById("coral-canyon"), TODAY_ID, 2);

export const Home: Story = { render: () => <ClubSiteScreen club={club} /> };
export const HomeMobile: Story = { name: "Home · mobile", render: () => <ClubSiteScreen club={club} width="mobile" /> };
export const TheCourse: Story = { name: "The course", render: () => <ClubSiteScreen club={club} path="/play" /> };
export const Rates: Story = { render: () => <ClubSiteScreen club={club} path="/rates" /> };
export const TeeTimes: Story = { name: "Tee times (Crane Web)", render: () => <ClubSiteScreen club={club} path="/tee-times?p=2" /> };
export const Checkout: Story = { name: "Checkout (Crane Web)", render: () => <ClubSiteScreen club={club} path={checkoutPath({ date: TODAY_ID, teeTimeId: t.id, players: 2 })} signedIn /> };
export const Practice: Story = { name: "Practice & Learn", render: () => <ClubSiteScreen club={club} path="/practice" /> };
export const Events: Story = { render: () => <ClubSiteScreen club={club} path="/events" /> };
export const Dine: Story = { render: () => <ClubSiteScreen club={club} path="/dine" /> };
export const Visit: Story = { render: () => <ClubSiteScreen club={club} path="/visit" /> };
