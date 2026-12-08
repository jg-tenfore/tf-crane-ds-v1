import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { ScreenChromeContext } from "@/components/device/screen";
import { TabBar } from "@/components/navigation/tab-bar";
import { CRANE_TABS, type CraneTab } from "@/components/prototype/app-shell";
import { StackNavigator, type Route } from "@/components/prototype/stack-navigator";
import { CourseInfoSheet, CourseProvider, LocationsDrawer } from "@/screens/chrome";
import { homeScreens } from "@/screens/home";
import { RedeemPunchCards, redeemScreens, type RedeemScreensOptions } from "@/screens/home/punch-redeem";
import { PunchCardDetailScreen, PunchCardsScreen, profileScreens } from "@/screens/profile";
import { ACTIVITIES_ONLY_CARD, CARD_A, CARD_B, CLINIC_LINE, PRODUCT_LINES, REDEEM_CARDS, REDEEM_CARDS_SHORT, bayLine } from "@/data/punch-redeem";

/**
 * Redeem punch cards at checkout on the iPhone app (MOB-227, for Igor; backend WEB-1577). Same scenario,
 * rules, copy and story names as Fox and Crane Web (src/data/punch-redeem.ts).
 *
 * Decisions (Justin, Dec 8): the Dec 1 "Choose at payment" pattern. In Pay with, each punch card is its
 * own row ("Simulator Membership · 2 punches · −$60.00 ›") that opens the "Use punches on" checklist.
 * Covered lines start checked; unticking one pays for it. No per-line or whole-order switch, and the
 * Nov 30 bay "Use a punch" switch becomes this row. Activities round up by length (90 min on a
 * "60 min each" line = 2 punches) and are held when reserved. Activities, clinics and products only.
 * Behind `course-punch-card-items`: off, no punch card at all.
 *
 * Cards: Golf & Range Card #19581 (Any activity 4/5, Large Range Bucket 8/10, Short Game Clinic 1/2) and
 * Simulator Membership #20417 (Simulator Bay 3/5, expires sooner, so a bay uses it first).
 */
const meta: Meta = {
    title: "Reviews/Dec 2 – Redeem punch cards at checkout/iPhone app",
    parameters: { phone: true },
};
export default meta;
type Story = StoryObj;

const caption = (story: string) => ({ docs: { description: { story } } });

const Chrome = ({ tab, cancelWindowHours, children }: { tab: CraneTab; cancelWindowHours?: number; children: ReactNode }) => (
    <CourseProvider courseOverride={cancelWindowHours ? { cancelWindowHours } : undefined}>
        <ScreenChromeContext.Provider value={{ hasTabBar: true }}>
            {children}
            <TabBar items={CRANE_TABS} activeId={tab} onChange={() => {}} />
            <LocationsDrawer />
            <CourseInfoSheet />
        </ScreenChromeContext.Provider>
    </CourseProvider>
);

/** Home tab stack: Home › Book a Bay (search) › checkout, opened at `top`, so Back and Review work. */
const Home = ({ top, cancelWindowHours, ...options }: RedeemScreensOptions & { top: "redeem-search" | "redeem-checkout"; viaSearch?: boolean; cancelWindowHours?: number }) => {
    const { viaSearch = true, ...opts } = options;
    const stack: Route[] =
        top === "redeem-search" ? [{ name: "home" }, { name: "redeem-search" }] : viaSearch ? [{ name: "home" }, { name: "redeem-search" }, { name: "redeem-checkout" }] : [{ name: "home" }, { name: "redeem-checkout" }];
    return (
        <Chrome tab="home" cancelWindowHours={cancelWindowHours}>
            <StackNavigator screens={{ ...homeScreens, ...redeemScreens(opts) }} initialRoute="home" initialStack={stack} />
        </Chrome>
    );
};

/**
 * Starts the screen scrolled so `text` (a heading) sits under the nav bar, like ScreenFiller's `scrollBy`
 * (story-kit.tsx), for what's below the fold: a card's History, the activities-only card.
 */
const ScrollTo = ({ text, children }: { text: string; children: ReactNode }) => {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const t = window.setTimeout(() => {
            const el = [...(ref.current?.querySelectorAll("h2, h3, div, span") ?? [])].find((n) => n.childElementCount === 0 && n.textContent?.trim() === text);
            let scroller = el?.parentElement ?? null;
            while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
            if (el && scroller) scroller.scrollTop += el.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 120;
        }, 150);
        return () => window.clearTimeout(t);
    }, [text]);
    return (
        <div ref={ref} className="contents">
            {children}
        </div>
    );
};

/** Profile › Punch Cards (› a card), reading the Dec 2 cards from the punch card store. */
const Profile = ({ cardId, cards, cancelledBay }: { cardId?: string; cards?: typeof REDEEM_CARDS; cancelledBay?: boolean }) => (
    <RedeemPunchCards cards={cards} cancelledBay={cancelledBay}>
        <Chrome tab="profile">
            <StackNavigator
                screens={{ ...profileScreens, "punch-cards": () => <PunchCardsScreen cards={cards} />, "punch-card": (p) => <PunchCardDetailScreen id={(p.id as string) ?? cardId} /> }}
                initialRoute="profile"
                initialStack={cardId ? ["profile", "punch-cards", { name: "punch-card", params: { id: cardId } }] : ["profile", "punch-cards"]}
            />
        </Chrome>
    </RedeemPunchCards>
);

/* ---------- Activity search ---------- */

export const ActivitySearch: Story = {
    name: "Activity search",
    parameters: caption(
        "Book a Bay opens with no date: Players, Length, Bay and Start time stay inactive until a date is picked. Days with nothing open read \"Full\" and can't be picked (Fri, Dec 11 and Sat, Dec 19).",
    ),
    render: () => <Home top="redeem-search" />,
};

export const ActivitySearchPicked: Story = {
    name: "Activity search · Sun, Dec 13 picked",
    parameters: caption(
        "Sun, Dec 13 at 6:00 PM: 60 min is $0 (struck $40, 1 punch) and 90 min is $0 (struck $60, 2 punches), both on Simulator Membership. Bay 2 has no 90 min gap that day, so it's inactive and the notice says so.",
    ),
    render: () => <Home top="redeem-search" search={{ initialDay: "2026-12-13", initialTime: "6:00 PM" }} />,
};

export const ActivitySearchLimitedDay: Story = {
    name: "Activity search · day with less open",
    parameters: caption(
        "Picking Sat, Dec 12 with 90 min at 6:00 PM: 90 min is booked up, so the length moves to 60 min, Bay 3 is inactive and 6:00 PM is cleared. The warning says what changed and Review waits for a start time.",
    ),
    render: () => <Home top="redeem-search" search={{ initialDay: "2026-12-13", initialTime: "6:00 PM" }} />,
    play: async ({ canvasElement }) => {
        const day = [...canvasElement.querySelectorAll<HTMLButtonElement>("[aria-label='Choose a date'] button")].find((b) => b.textContent?.includes("Dec 12"));
        day?.click();
    },
};

export const ActivitySearchNotEnough: Story = {
    name: "Activity search · not enough punches",
    parameters: caption(
        "Simulator Membership has 1 punch left: 60 min is still $0 (1 punch) and 90 min shows $60 with \"Needs 2 punches · 1 left\". Like every search it opens with no date; pick one and the rest turns on with what's open that day.",
    ),
    render: () => <Home top="redeem-search" search={{ cards: REDEEM_CARDS_SHORT }} />,
};

/* ---------- Activity booking ---------- */

export const ActivityBooking: Story = {
    name: "Activity booking · 90 min",
    parameters: caption("90-min bay: Pay with shows Simulator Membership · 2 punches · −$60.00, 1 of 5 left after, held until check-in. Total $0, Complete order."),
    render: () => <Home top="redeem-checkout" />,
};

export const ActivityBookingCourseWindow: Story = {
    name: "Activity booking · course sets the cancel window",
    parameters: caption(
        "The cancel rule is the course's, not ours (Justin, Dec 8). Here the course sets a 48-hour cancellation window, so the held notice says \"Cancel at least 48 hours ahead and your punches come back.\" Every other story uses the example courses' 24.",
    ),
    render: () => <Home top="redeem-checkout" cancelWindowHours={48} />,
};

export const ActivityBookingSheet: Story = {
    name: "Activity booking · Use punches on",
    parameters: caption("The Simulator Membership row opens \"Use punches on\": the bay checked, 2 punches, 1 of 5 left after, and the rounding note. 2 punches cover $60.00."),
    render: () => <Home top="redeem-checkout" checkout={{ initialSheetCardId: CARD_B.id }} />,
};

/* ---------- "Use punches on" with several items and larger text (Justin, Dec 8: option B) ---------- */

/**
 * iOS Larger Text at its biggest non-accessibility size (xxxLarge): the text styles the sheet uses,
 * scaled the way Dynamic Type scales them.
 */
const LARGER_TEXT = {
    "--text-ios-title3": "26px",
    "--text-ios-title3--line-height": "32px",
    "--text-ios-headline": "23px",
    "--text-ios-headline--line-height": "29px",
    "--text-ios-subheadline": "21px",
    "--text-ios-subheadline--line-height": "27px",
    "--text-ios-footnote": "19px",
    "--text-ios-footnote--line-height": "24px",
    "--text-ios-body": "23px",
    "--text-ios-body--line-height": "29px",
} as CSSProperties;

/** The Golf & Range Card paying for two buckets and the clinic: two card lines, a stepper. */
const severalItems = () => (
    <Home top="redeem-checkout" viaSearch={false} checkout={{ lines: [...PRODUCT_LINES.filter((l) => l.kind === "product"), CLINIC_LINE], title: "Cart", backLabel: "Home", initialSheetCardId: CARD_A.id }} />
);

const SHEET_NOTE =
    "A white card per line: the title full width with the check on the right, then Punches / Covers / Left on the card as label and value rows with the dots, then the stepper and notes. Each fact is its own row, so larger text grows the card's height instead of squeezing.";

export const SheetSeveralItems: Story = {
    name: "Use punches on · several items",
    parameters: caption(`${SHEET_NOTE} Here the Golf & Range Card pays for 2 buckets and the clinic.`),
    render: severalItems,
};

export const SheetLargerText: Story = {
    name: "Use punches on · larger text",
    parameters: caption(`${SHEET_NOTE} At iOS Larger Text xxxLarge.`),
    render: () => (
        <div style={LARGER_TEXT} className="contents">
            {severalItems()}
        </div>
    ),
};

export const ActivityBookingPayInstead: Story = {
    name: "Activity booking · pay instead",
    parameters: caption("The bay is unchecked: its punches stay on the card (2 punches available), the card on file pays $60.00 and the full-refund cancel rule shows. Total $60."),
    render: () => <Home top="redeem-checkout" checkout={{ initialChoice: { [bayLine(90).id]: 0 } }} />,
};

/* ---------- Clinic and products ---------- */

export const ClinicCheckout: Story = {
    name: "Clinic checkout",
    parameters: caption("A Short Game Clinic seat ($45) as a cart line: 1 punch from Golf & Range Card, 0 of 2 left after. Total $0, Complete order."),
    render: () => <Home top="redeem-checkout" viaSearch={false} checkout={{ lines: [CLINIC_LINE], title: "Cart", backLabel: "Home" }} />,
};

export const ProductCheckout: Story = {
    name: "Product checkout",
    parameters: caption("2 Large Range Buckets on Golf & Range Card (2 punches cover $28.00) and a Pro V1 sleeve no card covers. Total $19.11."),
    render: () => <Home top="redeem-checkout" viaSearch={false} checkout={{ lines: PRODUCT_LINES, title: "Cart", backLabel: "Home" }} />,
};

/* ---------- Two cards ---------- */

export const TwoCards: Story = {
    name: "Two cards",
    parameters: caption("A 60-min bay with both cards able to pay: Simulator Membership · 1 punch · −$40.00 (2 of 5 left after); the line notes Golf & Range Card is used after this card. Total $0."),
    render: () => <Home top="redeem-checkout" viaSearch={false} checkout={{ lines: [bayLine(60)], backLabel: "Home" }} />,
};

/* ---------- After the booking ---------- */

export const CancelReturnsPunch: Story = {
    name: "Cancel returns the punches",
    parameters: caption("Simulator Membership's history after the 90-min bay is cancelled in time: held −2, then +2 \"Cancelled · 2 punches returned to Simulator Membership\", 3 of 5 left."),
    render: () => (
        <ScrollTo text="History">
            <Profile cardId={CARD_B.id} cancelledBay />
        </ScrollTo>
    ),
};

export const WalletActivitiesOnly: Story = {
    name: "Wallet · activities-only card",
    parameters: caption("Punch Cards with Simulator 5-Pack, a card that only grants activities, listed with the other two (5 of 5 left)."),
    render: () => (
        <ScrollTo text="Simulator Membership">
            <Profile cards={[...REDEEM_CARDS, ACTIVITIES_ONLY_CARD]} />
        </ScrollTo>
    ),
};

/* ---------- Flag off ---------- */

export const FlagOff: Story = {
    name: "Flag off",
    parameters: caption("course-punch-card-items off: the 90-min bay is a plain $60 with no punch card row, Pay $60.00. Back shows Book a Bay with plain prices."),
    render: () => <Home top="redeem-checkout" search={{ punchEnabled: false }} />,
};
