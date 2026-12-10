import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { ScreenChromeContext } from "@/components/device/screen";
import { TabBar } from "@/components/navigation/tab-bar";
import { CRANE_TABS, type CraneTab } from "@/components/prototype/app-shell";
import { StackNavigator, type Route } from "@/components/prototype/stack-navigator";
import { SAMPLE_WAITLIST } from "@/data/waitlist";
import { CourseInfoSheet, CourseProvider, LocationsDrawer } from "@/screens/chrome";
import { homeScreens } from "@/screens/home";
import { profileScreens } from "@/screens/profile";

/**
 * Waitlist (review, Dec 10): the golfer's place in line on a tee-time waitlist, and a banner on Home while
 * they're on one. The line uses the same steps and names as TF JackRabbit's kiosk waitlist board (Up next,
 * Waiting; first name and last initial). The screens are the real ones in Prototypes › iPhone app.
 */
const meta: Meta = {
    title: "Reviews/Dec 10 – Waitlist/iPhone app",
    parameters: { phone: true },
};
export default meta;
type Story = StoryObj;

const caption = (story: string) => ({ docs: { description: { story } } });

const Chrome = ({ tab, children }: { tab: CraneTab; children: ReactNode }) => (
    <CourseProvider initialCourseId={SAMPLE_WAITLIST.courseId}>
        <ScreenChromeContext.Provider value={{ hasTabBar: true }}>
            {children}
            <TabBar items={CRANE_TABS} activeId={tab} onChange={() => {}} />
            <LocationsDrawer />
            <CourseInfoSheet />
        </ScreenChromeContext.Provider>
    </CourseProvider>
);

const HomeStack = ({ stack }: { stack: (string | Route)[] }) => (
    <Chrome tab="home">
        <StackNavigator screens={homeScreens} initialRoute="home" initialStack={stack} />
    </Chrome>
);

const ProfileStack = ({ stack }: { stack: (string | Route)[] }) => (
    <Chrome tab="profile">
        <StackNavigator screens={profileScreens} initialRoute="profile" initialStack={stack} />
    </Chrome>
);

export const HomeBanner: Story = {
    name: "1 · Home banner",
    parameters: caption("While the golfer is on a tee-time waitlist, a soft green banner sits above the tee sheet: the course and how many groups are ahead. Tap it for their place in line."),
    render: () => <HomeStack stack={[{ name: "home", params: { id: "waitlist" } }]} />,
};

export const OnTheWaitlist: Story = {
    name: "2 · On the waitlist",
    parameters: caption(
        "Opened from the banner (back goes to Home). \"You're on the waitlist!\" and the course, when they joined and how many groups are ahead, then the line in two folding sections, Up next and Waiting, with their own row as \"You!\". Leave waitlist asks first.",
    ),
    render: () => <HomeStack stack={["home", { name: "waitlist", params: { id: "joined" } }]} />,
};

export const FromProfile: Story = {
    name: "3 · From Profile",
    parameters: caption("The same screen from Profile › Waitlist (back goes to Profile)."),
    render: () => <ProfileStack stack={["profile", { name: "waitlist", params: { id: "joined" } }]} />,
};

export const Empty: Story = {
    name: "4 · Empty",
    parameters: caption("No waitlists yet. Today's screen, unchanged; its story was renamed from Default to Empty."),
    render: () => <ProfileStack stack={["profile", "waitlist"]} />,
};
