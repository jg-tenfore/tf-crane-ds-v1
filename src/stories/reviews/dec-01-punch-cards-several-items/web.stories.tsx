import type { Meta, StoryObj } from "@storybook/react-vite";
import type { WebWidth } from "@/components/web/web-frame";
import { MultiPunchCart, type MultiPunchCartProps } from "@/screens/web/checkout/multi-punch/multi-punch-cart";
import { WebScreen } from "../../crane-web/web-story-kit";

const meta: Meta = {
    title: "Reviews/Dec 1 – Punch cards on several items/Crane Web",
    parameters: {
        layout: "fullscreen",
        docs: {
            description: {
                component:
                    "One punch card, several items in the cart (Justin, Dec 1): \"I want to use it for the range bucket but I don't want to use it on a lesson. The toggle of use punch card as a whole will not work.\"\n\n" +
                    "The cart: 2 Large Range Buckets ($14 each), a 45-Minute Private with Sam Rivera ($90) and a Titleist Pro V1 Sleeve ($17.99) that no card covers. The **Golf & Range Card #19581** has Any round (17 of 20 left), Large Range Bucket (8 of 10) and Any pro · 45 min lesson (3 of 4).\n\n" +
                    "**Option 1. A switch on each item.** Every covered line has its own \"Use a punch\" switch, on by default, and a stepper when the line has more than one unit.\n\n" +
                    "**Option 2. Choose at payment.** The lines only show the result. The punch card is a payment method with a checklist of the lines it covers.\n\n" +
                    "**Option 3. Ask for the big ones.** Buckets apply on their own (with a switch to turn them off); the lesson asks in the line. Punch card settings sets what each item does: Automatically, Ask me or Pro Shop only.\n\n" +
                    "Everything on: 3 punches, $19.11. Buckets on, lesson off: 2 punches, $109.11. Lessons and punched items aren't taxed.",
            },
        },
    },
};
export default meta;
type Story = StoryObj;

const caption = (story: string) => ({ docs: { description: { story } } });

const Cart = ({ width, ...props }: MultiPunchCartProps & { width?: WebWidth }) => (
    <WebScreen path="/cart" width={width}>
        <MultiPunchCart {...props} />
    </WebScreen>
);

/* ---------- Option 1 ---------- */

export const Option1Default: Story = {
    name: "Option 1 · default",
    parameters: caption("A switch on each item, all on: buckets take 2 punches, the lesson 1. Total $19.11."),
    render: () => <Cart option={1} />,
};

export const Option1LessonOff: Story = {
    name: "Option 1 · lesson off, 1 of 2 buckets",
    parameters: caption("Lesson switched off and the stepper at 1 of 2 buckets: 1 punch, one bucket paid. Total $123.99."),
    render: () => <Cart option={1} initialChoice={{ "l-bucket": 1, "l-lesson": 0 }} />,
};

/* ---------- Option 2 ---------- */

export const Option2Default: Story = {
    name: "Option 2 · default",
    parameters: caption("The punch card is a payment method: 3 punches cover $118.00, the card on file pays $19.11."),
    render: () => <Cart option={2} />,
};

export const Option2LessonUnchecked: Story = {
    name: "Option 2 · lesson unchecked",
    parameters: caption("The golfer unchecked the lesson: 2 punches cover $28.00, the card on file pays $109.11."),
    render: () => <Cart option={2} initialChoice={{ "l-bucket": 2, "l-lesson": 0 }} />,
};

/* ---------- Option 3 ---------- */

export const Option3Asking: Story = {
    name: "Option 3 · asking about the lesson",
    parameters: caption("Buckets applied on their own; the lesson asks in the line. Checkout says Answer 1 question. Total so far $109.11."),
    render: () => <Cart option={3} />,
};

export const Option3PaidLesson: Story = {
    name: "Option 3 · answered Pay $90",
    parameters: caption("The golfer chose Pay $90: 2 punches, 3 lesson punches stay on the card, and Place order is back. Total $109.11."),
    render: () => <Cart option={3} initialAnswered={["l-lesson"]} />,
};

export const Option3Settings: Story = {
    name: "Option 3 · settings dialog open",
    parameters: caption("Punch card settings: Automatically, Ask me or Pro Shop only for each item. The cart updates as you change them."),
    render: () => <Cart option={3} settingsOpen />,
};

/* ---------- Mobile ---------- */

export const Option3Mobile: Story = {
    name: "Option 3 · asking · Mobile web",
    parameters: caption("Option 3 on a phone: the question sits in the line and the sticky bar says Answer 1 question. Total so far $109.11."),
    render: () => <Cart option={3} width="mobile" />,
};
