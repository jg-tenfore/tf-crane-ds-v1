import type { Meta, StoryObj } from "@storybook/react-vite";
import { courseById } from "@/data/crane";
import { RIDGES } from "@/data/square205";
import { ClubSiteScreen } from "@/screens/square205/club-site";
import { checkoutPath, defaultTeeTime, TODAY_ID } from "@/screens/web/tee-times/tee-times-data";

/**
 * The Ridges at Sand Creek (Jordan, Minnesota) on the Square205 template: uppercase sans, pill buttons,
 * white page, a header in the club's green with its white logo, and a season notice on top. Rates are the
 * club's published 2026 card; Players Pass and Patron Card link to the Crane Web shop.
 */
const meta: Meta = {
    title: "Square205/The Ridges at Sand Creek",
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

const club = RIDGES;
const t = defaultTeeTime(courseById("ridges-sand-creek"), TODAY_ID, 2);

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
