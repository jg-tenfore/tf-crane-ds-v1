import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { ScreenChromeContext } from "@/components/device/screen";
import { TabBar } from "@/components/navigation/tab-bar";
import { CRANE_TABS, type CraneTab } from "@/components/prototype/app-shell";
import { StackNavigator, type Route, type ScreenRegistry } from "@/components/prototype/stack-navigator";
import { BayBookedScreen, BayDetailsScreen, TeeTimeDetailsScreen, bayDetailsProps, bookingsScreens } from "@/screens/bookings";
import { CourseInfoSheet, CourseProvider, LocationsDrawer } from "@/screens/chrome";
import { homeScreens } from "@/screens/home";
import { PunchCardDetailScreen, profileScreens } from "@/screens/profile";
import { ProfileStack } from "@/stories/profile-account/profile-story-helpers";

/**
 * How a golfer's punch cards show up in the iPhone app (Justin, Nov 30). Three flows:
 *
 * 1. **Paying** — the app had no Store checkout, so this adds a small Home › Store (range buckets, ball
 *    sleeves, punch cards) and a Cart off the course header's cart button. A covered line is zeroed
 *    out automatically ("Punch card · 1 punch"); a switch saves the punch and pays instead; a $0 cart
 *    completes without a card.
 * 2. **Tee times** — nothing is redeemed in the app. Configure Booking, the Booking Summary and Tee Time
 *    Details say the golfer has rounds on a card to use at check-in.
 * Follow-up (Nov 30): each card opens a detail screen with its fixed register code (QR, UPC-A barcode and
 * 12 digits, the same every time) and its history by month; receipts carry a compact code row that
 * opens Show code; bays get a "Use a punch" switch while punches remain.
 *
 * 3. **Simulator bays** — Home › Activities › Book a Bay. A punch is held when the bay is reserved (dots:
 *    used, held, this booking, left), 1 punch per reservation of any length. None left → pay instead,
 *    with Buy more punches. Cancelling 24 hours ahead returns the punch; later, or a no-show, uses it.
 */
const meta: Meta = {
    title: "Reviews/Nov 30 – Checkout punch cards/iPhone app",
    parameters: { phone: true },
};
export default meta;
type Story = StoryObj;

const Chrome = ({ tab, children }: { tab: CraneTab; children: ReactNode }) => (
    <CourseProvider>
        <ScreenChromeContext.Provider value={{ hasTabBar: true }}>
            {children}
            <TabBar items={CRANE_TABS} activeId={tab} onChange={() => {}} />
            <LocationsDrawer />
            <CourseInfoSheet />
        </ScreenChromeContext.Provider>
    </CourseProvider>
);

/** Home tab stack opened on `route` (with Home underneath, so Back works). */
const Home = ({ route, id, screens = homeScreens }: { route?: string; id?: string; screens?: ScreenRegistry }) => {
    const stack: Route[] = route ? [{ name: "home" }, { name: route, params: id ? { id } : undefined }] : [{ name: "home", params: id ? { id } : undefined }];
    return (
        <Chrome tab="home">
            <StackNavigator screens={screens} initialRoute="home" initialStack={stack} />
        </Chrome>
    );
};

/** Bookings tab stack opened on `route`. */
const Bookings = ({ route, id, screens = bookingsScreens }: { route?: string; id?: string; screens?: ScreenRegistry }) => (
    <Chrome tab="bookings">
        <StackNavigator screens={screens} initialRoute="bookings" initialStack={route ? ["bookings", { name: route, params: id ? { id } : undefined }] : ["bookings"]} />
    </Chrome>
);

/* ---------- 1. Paying ---------- */

export const PaymentStore: Story = { name: "Payment · Store (bucket on your card)", render: () => <Home id="store" /> };
export const PaymentPunchApplied: Story = { name: "Payment · Punch applied", render: () => <Home route="cart" id="applied" /> };
export const PaymentRemainingBalance: Story = { name: "Payment · Remaining balance (last punch)", render: () => <Home route="cart" id="partial" /> };
export const PaymentZero: Story = { name: "Payment · $0, complete order", render: () => <Home route="cart" id="zero" /> };
export const PaymentOrderComplete: Story = { name: "Payment · Order complete ($0)", render: () => <Home route="order-complete" /> };
export const PaymentPunchOff: Story = { name: "Payment · Punch off, pay instead", render: () => <Home route="cart" id="off" /> };

/* ---------- 2. Tee times ---------- */

export const TeeConfigureBooking: Story = { name: "Tee time · Configure Booking", render: () => <Home id="book" /> };
export const TeeBookingSummary: Story = { name: "Tee time · Booking Summary", render: () => <Home id="book-summary" /> };
export const TeeBookingDetails: Story = { name: "Tee time · Booking details", render: () => <Bookings route="tee-time-details" id="b-1" /> };

/* ---------- 3. Simulator bays ---------- */

export const ActivitiesHome: Story = { name: "Bay · Home › Activities", render: () => <Home id="activities" /> };
export const BookBay: Story = { name: "Bay · Book with punches", render: () => <Home route="book-bay" /> };
export const BookBayReview: Story = { name: "Bay · Review (punch held)", render: () => <Home route="book-bay" id="review" /> };
export const BookBay90: Story = { name: "Bay · 90 minutes still uses 1 punch", render: () => <Home route="book-bay" id="90-review" /> };
export const BookBayNoneLeft: Story = { name: "Bay · None left, pay instead", render: () => <Home route="book-bay" id="none" /> };
export const BookBayNoneLeftReview: Story = { name: "Bay · None left, review and pay", render: () => <Home route="book-bay" id="none-review" /> };
export const BayBooked: Story = { name: "Bay · Reserved (punch held)", render: () => <Home route="bay-booked" id="b-3" /> };
export const BayInBookings: Story = { name: "Bay · In Bookings", render: () => <Bookings /> };
export const BayDetails: Story = { name: "Bay · Reservation details", render: () => <Bookings route="bay-details" id="b-3" /> };

const withCancel = (late: boolean): ScreenRegistry => ({
    ...bookingsScreens,
    "bay-details": () => <BayDetailsScreen {...bayDetailsProps(late ? "late" : "b-3")} initialCancel />,
});
export const BayCancelBeforeCutoff: Story = { name: "Bay · Cancel before cutoff (punch returned)", render: () => <Bookings route="bay-details" screens={withCancel(false)} /> };
export const BayCancelAfterCutoff: Story = { name: "Bay · Cancel inside 24 hours (punch used)", render: () => <Bookings route="bay-details" screens={withCancel(true)} /> };

/* ---------- Wallet ---------- */

export const Wallet: Story = { name: "Wallet · Punch Cards with held punches", render: () => <ProfileStack route="punch-cards" /> };

/* ---------- Warm Dark ---------- */

export const DarkPunchApplied: Story = { name: "Dark · Punch applied", globals: { theme: "dark" }, render: () => <Home route="cart" id="applied" /> };
export const DarkBookBay: Story = { name: "Dark · Book with punches", globals: { theme: "dark" }, render: () => <Home route="book-bay" /> };
export const DarkWallet: Story = { name: "Dark · Punch Cards", globals: { theme: "dark" }, render: () => <ProfileStack route="punch-cards" /> };

/* ---------- Follow-up: codes, history, pay instead ---------- */

/** Profile › Punch Cards › a card, with Back to the wallet. */
const PunchCard = ({ id, showCode }: { id: string; showCode?: boolean }) => (
    <StackNavigator
        screens={{ ...profileScreens, "punch-card": () => <PunchCardDetailScreen id={id} initialShowCode={showCode} /> }}
        initialRoute="profile"
        initialStack={["profile", "punch-cards", { name: "punch-card" }]}
    />
);

export const PunchCardDetailGolf: Story = { name: "Punch card · Golf & Range (code + history)", render: () => <PunchCard id="pc-golf-range" /> };
export const PunchCardDetailSim: Story = { name: "Punch card · Simulator", render: () => <PunchCard id="pc-sim" /> };
export const PunchCardShowCode: Story = { name: "Punch card · Show code (full screen)", render: () => <PunchCard id="pc-golf-range" showCode /> };
export const DarkPunchCardDetail: Story = { name: "Dark · Punch card detail", globals: { theme: "dark" }, render: () => <PunchCard id="pc-golf-range" /> };
export const PaymentOrderCompleteCode: Story = { name: "Payment · Order complete with punch and code", render: () => <Home route="order-complete" id="mixed" /> };
export const BayBookedCode: Story = {
    name: "Bay · Reserved with code",
    render: () => <Home route="bay-booked" screens={{ ...homeScreens, "bay-booked": () => <BayBookedScreen id="b-3" initialShowCode /> }} />,
};
export const TeeBookingDetailsCode: Story = {
    name: "Tee time · Booking details with code",
    render: () => <Bookings route="tee-time-details" screens={{ ...bookingsScreens, "tee-time-details": () => <TeeTimeDetailsScreen id="b-1" initialShowCode /> }} />,
};
export const BookBayPunchOff: Story = { name: "Bay · Punch off, pay instead", render: () => <Home route="book-bay" id="pay" /> };
export const BookBayPunchOffReview: Story = { name: "Bay · Punch off, review and pay", render: () => <Home route="book-bay" id="pay-review" /> };
