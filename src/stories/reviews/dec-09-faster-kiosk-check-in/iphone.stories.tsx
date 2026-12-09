import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { CheckCircle, Wallet02 } from "@untitledui/icons";
import { ScreenChromeContext } from "@/components/device/screen";
import { useToast } from "@/components/feedback/toast";
import { TabBar } from "@/components/navigation/tab-bar";
import { CRANE_TABS, type CraneTab } from "@/components/prototype/app-shell";
import { StackNavigator, type Route } from "@/components/prototype/stack-navigator";
import { KIOSK_COURSE_ID } from "@/data/kiosk-check-in";
import { CourseInfoSheet, CourseProvider, LocationsDrawer } from "@/screens/chrome";
import { TeeSheetScreen, homeScreens } from "@/screens/home";
import { ApproveKioskSheet, KioskCheckInCard, LockScreen } from "@/screens/home/kiosk-check-in";
import { KioskSignInScreen, ProfileScreen, profileScreens } from "@/screens/profile";

/**
 * Faster kiosk check-in (review, Dec 9): three ways a golfer signs in at the course's kiosk using the Crane
 * iPhone app, built with Crane's own parts. The kiosk side is TF JackRabbit's matching review (Reviews ›
 * Dec 9 – Faster check-in in tf-jackrabbit-ds-v1); the scenario, copy and codes match it (src/data/kiosk-check-in.ts).
 *
 * A · scan your Crane code: Home leads with the kiosk code on a tee-time day; Kiosk Sign-In is unchanged.
 * B · tap phone or card: Profile's Wallet Pass really adds a member pass; near the kiosk it comes up on the
 *     lock screen (new to Crane: a system surface, not an app screen).
 * C · approve on your phone: the kiosk shows a code, the phone scans it and approves with Face ID.
 */
const meta: Meta = {
    title: "Reviews/Dec 9 – Faster kiosk check-in/iPhone app",
    parameters: { phone: true },
};
export default meta;
type Story = StoryObj;

const caption = (story: string) => ({ docs: { description: { story } } });

const Chrome = ({ tab, children }: { tab: CraneTab; children: ReactNode }) => (
    <CourseProvider initialCourseId={KIOSK_COURSE_ID}>
        <ScreenChromeContext.Provider value={{ hasTabBar: true }}>
            {children}
            <TabBar items={CRANE_TABS} activeId={tab} onChange={() => {}} />
            <LocationsDrawer />
            <CourseInfoSheet />
        </ScreenChromeContext.Provider>
    </CourseProvider>
);

/** Home on a tee-time day: the kiosk card over the tee sheet, and Kiosk Sign-In one push away ("‹ Home"). */
const homeOnTeeTimeDay = {
    ...homeScreens,
    home: () => <TeeSheetScreen banner={<KioskCheckInCard />} />,
    "kiosk-sign-in": () => <KioskSignInScreen backLabel="Home" />,
};

const Home = ({ stack = ["home"] }: { stack?: (string | Route)[] }) => (
    <Chrome tab="home">
        <StackNavigator screens={homeOnTeeTimeDay} initialRoute="home" initialStack={stack} />
    </Chrome>
);

/* ---------- A · scan your Crane code ---------- */

export const AHomeTeeTimeToday: Story = {
    name: "A · Home on a tee-time day",
    parameters: caption(
        "NEW. On a day with a tee time, Home leads with \"Tee time today · 10:30 AM / Check in at the kiosk / Show my kiosk code\", above the tee sheet. It shows all day whenever there's a tee time today, with no location permission (Justin, Dec 9). Show my kiosk code opens Kiosk Sign-In.",
    ),
    render: () => <Home />,
};

export const AKioskSignIn: Story = {
    name: "A · Kiosk Sign-In (today's screen)",
    parameters: caption(
        "UNCHANGED: Crane's Kiosk Sign-In (Profile ∕ Account › Kiosk Sign-In), opened from Home's card, so Back reads \"Home\". A 30-second QR and its 16-character code; the kiosk reads it as it is today.",
    ),
    render: () => <Home stack={["home", "kiosk-sign-in"]} />,
};

/* ---------- B · tap phone or card ---------- */

const WALLET_NOTE = "Add it once. Then hold your phone near the kiosk to sign in and check in, no app to open.";

const ProfileWithPass = () => {
    const toast = useToast();
    return <ProfileScreen walletPassNote={WALLET_NOTE} onAddToWallet={() => toast.show({ title: "Member pass added to Apple Wallet", icon: Wallet02 })} />;
};

export const BWalletPassOnProfile: Story = {
    name: "B · Wallet pass on Profile",
    parameters: caption(
        "Profile's Wallet Pass card, the same as today, with one change: Add to Wallet really adds the club's member pass (today it only shows a message). The footnote says what it's for: \"Add it once. Then hold your phone near the kiosk to sign in and check in, no app to open.\"",
    ),
    render: () => (
        <Chrome tab="profile">
            <StackNavigator screens={{ ...profileScreens, profile: () => <ProfileWithPass /> }} initialRoute="profile" />
        </Chrome>
    ),
};

/** Lock screens: light glyphs, and no status bar time (the big clock is the time, as on iOS). */
const lockPhone = { phone: { statusBar: "light", statusBarTime: "", homeIndicatorTone: "light" } };

export const BLockScreenPassRaised: Story = {
    name: "B · Lock screen, pass raised",
    parameters: {
        ...lockPhone,
        ...caption(
            "NEW to Crane: an iOS lock screen, not an app screen. Near the kiosk the phone raises the member pass, the way a payment card comes up at a terminal: Sagamore Spring Golf Club, the member, today's 10:30 AM, the member number and \"Hold Near Reader · Pro shop kiosk\". No app to open, no code to find.",
        ),
    },
    render: () => (
        <CourseProvider initialCourseId={KIOSK_COURSE_ID}>
            <LockScreen state="raised" />
        </CourseProvider>
    ),
};

export const BLockScreenCheckedIn: Story = {
    name: "B · Lock screen, checked in",
    parameters: {
        ...lockPhone,
        ...caption("After the tap: the pass says Done and Crane confirms as a notification, \"You're checked in · 10:30 AM on The Championship. Be at the first tee by 10:20. Your cart is at the bag drop.\""),
    },
    render: () => (
        <CourseProvider initialCourseId={KIOSK_COURSE_ID}>
            <LockScreen state="checked-in" />
        </CourseProvider>
    ),
};

/* ---------- C · approve on your phone ---------- */

const HomeWithApproveSheet = () => {
    const [open, setOpen] = useState(true);
    const toast = useToast();
    return (
        <>
            <TeeSheetScreen banner={<KioskCheckInCard onShowCode={() => setOpen(true)} />} />
            <ApproveKioskSheet isOpen={open} onOpenChange={setOpen} onApprove={() => toast.show({ title: "Signed in at the kiosk", icon: CheckCircle })} />
        </>
    );
};

export const CApproveSheet: Story = {
    name: "C · Approve on your phone",
    parameters: caption(
        "NEW. Scanning the kiosk's QR, with Crane or the phone's camera, raises this sheet over Home: the course's logo, \"Sign in to the Sagamore Spring kiosk?\", \"Pro shop kiosk · just now\" and the code from the kiosk's screen (\"4K7 Q9M\": six characters, no I or O, new every 2 minutes, one kiosk, once). Approve with Face ID, or Not me. Close it and the card's button opens it again.",
    ),
    render: () => (
        <Chrome tab="home">
            <StackNavigator screens={{ ...homeOnTeeTimeDay, home: () => <HomeWithApproveSheet /> }} initialRoute="home" />
        </Chrome>
    ),
};
