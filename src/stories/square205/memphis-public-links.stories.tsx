import type { Meta, StoryObj } from "@storybook/react-vite";
import { MEMPHIS } from "@/data/square205";
import { ClubSiteScreen } from "@/screens/square205/club-site";

/**
 * Memphis Public Links (City of Memphis Golf, seven courses) on the Square205 template: uppercase sans,
 * sharp corners, a pale green page, the city's dark green with gold. One site and one account book every
 * course: the hero booking bar has a course picker, "Next open tee times" switches course, and each course
 * has its own page with rates, hours and a Book button.
 */
const meta: Meta = {
    title: "Square205/Memphis Public Links",
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

const club = MEMPHIS;

export const Home: Story = { render: () => <ClubSiteScreen club={club} /> };
export const HomeMobile: Story = { name: "Home · mobile", render: () => <ClubSiteScreen club={club} width="mobile" /> };
export const Courses: Story = { render: () => <ClubSiteScreen club={club} path="/courses" /> };
export const Audubon: Story = { name: "Course · Audubon Park", render: () => <ClubSiteScreen club={club} path="/courses/audubon" /> };
export const OvertonPark: Story = { name: "Course · Overton Park 9", render: () => <ClubSiteScreen club={club} path="/courses/overton-park" courseId="memphis-overton-park" /> };
export const Rates: Story = { name: "Rates (all courses)", render: () => <ClubSiteScreen club={club} path="/rates" /> };
export const TeeTimes: Story = { name: "Tee times (Crane Web)", render: () => <ClubSiteScreen club={club} path="/tee-times?p=2" courseId="memphis-galloway" /> };
export const Practice: Story = { name: "Learn & practice", render: () => <ClubSiteScreen club={club} path="/practice" /> };
export const Events: Story = { render: () => <ClubSiteScreen club={club} path="/events" /> };
export const Visit: Story = { render: () => <ClubSiteScreen club={club} path="/visit" /> };
