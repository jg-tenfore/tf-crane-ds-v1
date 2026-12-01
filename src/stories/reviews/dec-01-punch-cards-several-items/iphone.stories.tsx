import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { ScreenChromeContext } from "@/components/device/screen";
import { TabBar } from "@/components/navigation/tab-bar";
import { CRANE_TABS } from "@/components/prototype/app-shell";
import { StackNavigator, type Route } from "@/components/prototype/stack-navigator";
import { CourseInfoSheet, CourseProvider, LocationsDrawer } from "@/screens/chrome";
import { homeScreens } from "@/screens/home";
import { MultiPunchCartScreen, type MultiPunchCartScreenProps } from "@/screens/home/multi-punch";
import { MULTI_ITEM_CARDS, MULTI_ITEM_CART, allOn } from "@/data/punch-cart";

/**
 * One punch card, several items in the cart (Justin, Dec 1): "I want to use it for the range bucket but
 * I don't want to use it on a lesson. The toggle of use punch card as a whole will not work."
 *
 * The cart: 2 Large Range Buckets ($14), a 45-Minute Private ($90) and a Pro V1 sleeve ($17.99) no card
 * covers. The Golf & Range Card has 8 of 10 buckets and 3 of 4 lessons left. Three ways to choose:
 *
 * 1. **A switch on each item**: "Use a punch" per covered line, with a stepper for more than one.
 * 2. **Choose at payment**: lines show the result; the card is a payment row that opens a checklist.
 * 3. **Ask for the big ones**: buckets apply on their own, the lesson asks inline first; Punch card
 *    settings sets each item to Automatically, Ask me or Pro Shop only.
 *
 * Totals: everything on is 3 punches and $19.11; buckets on, lesson paid is 2 punches and $109.11.
 */
const meta: Meta = {
    title: "Reviews/Dec 1 – Punch cards on several items/iPhone app",
    parameters: { phone: true },
};
export default meta;
type Story = StoryObj;

const caption = (story: string) => ({ docs: { description: { story } } });

const Chrome = ({ children }: { children: ReactNode }) => (
    <CourseProvider>
        <ScreenChromeContext.Provider value={{ hasTabBar: true }}>
            {children}
            <TabBar items={CRANE_TABS} activeId="home" onChange={() => {}} />
            <LocationsDrawer />
            <CourseInfoSheet />
        </ScreenChromeContext.Provider>
    </CourseProvider>
);

/** Home tab stack opened on the cart (Home underneath, so Back works; Pay opens Order complete). */
const Cart = (props: MultiPunchCartScreenProps) => {
    const stack: Route[] = [{ name: "home" }, { name: "cart" }];
    return (
        <Chrome>
            <StackNavigator screens={{ ...homeScreens, cart: () => <MultiPunchCartScreen {...props} /> }} initialRoute="home" initialStack={stack} />
        </Chrome>
    );
};

const ALL_ON = allOn(MULTI_ITEM_CART, MULTI_ITEM_CARDS);

/* ---------- Option 1: a switch on each item ---------- */

export const Option1Default: Story = {
    name: "Option 1 · default",
    parameters: caption("Every covered line has its own \"Use a punch\" switch, on by default, with the stepper on the 2 buckets. 3 punches, total $19.11."),
    render: () => <Cart option={1} />,
};

export const Option1LessonOff: Story = {
    name: "Option 1 · lesson off, 1 of 2 buckets",
    parameters: caption("The lesson's switch is off and the stepper is at 1, so 1 bucket and the lesson are paid. 1 punch, total $123.99."),
    render: () => <Cart option={1} initialChoice={{ ...ALL_ON, "l-bucket": 1, "l-lesson": 0 }} />,
};

/* ---------- Option 2: choose at payment ---------- */

export const Option2Default: Story = {
    name: "Option 2 · default",
    parameters: caption("Lines only show the result. The card is a payment row in Pay with: 3 punches, −$118.00. Total $19.11."),
    render: () => <Cart option={2} />,
};

export const Option2SheetOpen: Story = {
    name: "Option 2 · sheet open",
    parameters: caption("Tapping the card row opens \"Use punches on\": a check per covered line, the bucket stepper, and what's left after. 3 punches, $19.11."),
    render: () => <Cart option={2} initialSheetOpen />,
};

export const Option2LessonUnchecked: Story = {
    name: "Option 2 · lesson unchecked",
    parameters: caption("The lesson is unchecked: its 3 punches stay on the card and the $90 is paid. 2 punches, total $109.11."),
    render: () => <Cart option={2} initialSheetOpen initialChoice={{ ...ALL_ON, "l-lesson": 0 }} />,
};

/* ---------- Option 3: ask for the big ones ---------- */

export const Option3Asking: Story = {
    name: "Option 3 · asking",
    parameters: caption("Buckets apply on their own; the lesson asks \"Use a lesson punch?\". The button reads \"Answer 1 question\" and scrolls to it. 2 punches so far, $109.11."),
    render: () => <Cart option={3} />,
};

export const Option3AnsweredPay: Story = {
    name: "Option 3 · answered \"Pay $90\"",
    parameters: caption("The golfer chose Pay $90: the lesson shows \"Paying $90.00\" with Change, and the button is Pay. 2 punches, total $109.11."),
    render: () => <Cart option={3} initialAnswers={{ "l-lesson": "pay" }} />,
};

export const Option3Settings: Story = {
    name: "Option 3 · settings",
    parameters: caption("Punch card settings, from the row under the card: Automatically, Ask me or Pro Shop only per item. Changing one updates the cart behind it."),
    render: () => <Cart option={3} initialSettingsOpen />,
};
