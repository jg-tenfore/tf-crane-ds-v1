import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { WebWidth } from "@/components/web/web-frame";
import { courseById } from "@/data/crane";
import { GOLFER_PUNCH_CARDS_SIM_EMPTY } from "@/data/punch-card-use";
import { CheckoutPage, PUNCH_BALANCE_CART, PUNCH_BUCKET, PUNCH_ORDER_IDS } from "@/screens/web/checkout";
import { linesFrom } from "@/screens/web/cart-store";
import { ActivitiesPage, ActivityReservationPage, reservationPath } from "@/screens/web/events";
import { SIM_RESERVATION, SIM_RESERVATION_TODAY, type ActivityReservation } from "@/screens/web/punch-cards-store";
import { confirmationPath, DAYS, defaultTeeTime, seedPlayers, type Player } from "@/screens/web/tee-times/tee-times-data";
import { CraneWebRoutes, webRoutes, type WebRoute } from "@/screens/web/web-app";
import { WebScreen } from "../../crane-web/web-story-kit";

const meta: Meta = {
    title: "Reviews/Nov 30 – Checkout punch cards/Crane Web",
    parameters: {
        layout: "fullscreen",
        docs: {
            description: {
                component:
                    "How a golfer uses a punch card on Crane Web (Justin, Nov 30). The cards come from Buck (Products › Punch Cards): a **Golf & Range Card** (Any round, 17 of 20 left; Large Range Bucket, 8 of 10 left) and a **Simulator Membership** (Any activity, 8 punches: 5 used, 1 held, 2 left).\n\n" +
                    "**1. Checkout.** A Large Range Bucket is covered automatically: the line shows \"Punch card · 1 punch\" and $0.00, with a switch to save the punch and pay instead. Tax, fees and discounts apply to what's left. At $0 there's no card step and the button says **Complete order**. Range buckets are picked up at the Pro Shop, so their orders are pickup only.\n\n" +
                    "**2. Tee times.** Nothing is redeemed online. The tee sheet, checkout, confirmation and My Rounds remind the golfer they have rounds on a card; the pro shop takes the punch at check-in.\n\n" +
                    "**3. Simulator bays.** **1 punch per reservation, any length** (Justin's Nov 30 rule: a 90-minute booking still uses 1). The punch is held when the bay is booked, so a member can't book more bays than punches. The booking panel shows the punches as dots (used, held, left) and lists the bookings already holding one. With none left, the golfer pays and can buy another card. Cancel at least 24 hours ahead and the punch comes back; later, or a no-show, uses it. Each booking has its own page (`/activities/reservations/<id>`), linked from Account › Activity and the Wallet.\n\n" +
                    "Every story runs on the app's router, so the buttons click through.",
            },
        },
    },
};
export default meta;
type Story = StoryObj;

const caption = (story: string) => ({ docs: { description: { story } } });

const ROUTES = webRoutes();
/** The app's routes, with one path rendered with story props (first match wins). */
const withPage = (pattern: string, page: ReactNode): WebRoute[] => [{ pattern, render: () => page }, ...ROUTES];

const App = ({
    path,
    width,
    dark,
    routes = ROUTES,
    cart,
    punchCards,
    reservations,
}: {
    path: string;
    width?: WebWidth;
    dark?: boolean;
    routes?: WebRoute[];
    cart?: [string, string, number][];
    punchCards?: typeof GOLFER_PUNCH_CARDS_SIM_EMPTY;
    reservations?: ActivityReservation[];
}) => (
    <WebScreen path={path} width={width} dark={dark} cart={cart ? linesFrom(cart) : undefined} punchCards={punchCards} activityReservations={reservations}>
        <CraneWebRoutes routes={routes} />
    </WebScreen>
);

const BALANCE = PUNCH_BALANCE_CART;
const FREE = [PUNCH_BUCKET];

/* ---------- 1. Checkout ---------- */

export const CartWithPunch: Story = {
    name: "1a. Cart · punch applied",
    parameters: caption("A Large Range Bucket and a dozen Pro V1s. The bucket is zeroed out by the Golf & Range Card; the switch saves the punch and pays instead. Range buckets are pickup only."),
    render: () => <App path="/cart" cart={BALANCE} />,
};

export const CartWithPunchMobile: Story = {
    name: "1a. Cart · punch applied · Mobile web",
    render: () => <App path="/cart" width="mobile" cart={BALANCE} />,
};

export const CheckoutBalance: Story = {
    name: "1b. Checkout · punch + balance",
    parameters: caption("The punch covers the bucket; the golfer pays the rest (the balls, tax, fees and surcharge) by card."),
    render: () => <App path="/checkout" cart={BALANCE} />,
};

export const CheckoutBalanceMobile: Story = {
    name: "1b. Checkout · punch + balance · Mobile web",
    render: () => <App path="/checkout" width="mobile" cart={BALANCE} routes={withPage("/checkout", <CheckoutPage summaryOpen />)} />,
};

export const CheckoutFree: Story = {
    name: "1c. Checkout · $0 · Complete order",
    parameters: caption("Only the bucket: the total is $0, so there's no plan, card, rewards or discount code, and the button says Complete order."),
    render: () => <App path="/checkout" cart={FREE} />,
};

export const CheckoutFreeMobile: Story = {
    name: "1c. Checkout · $0 · Mobile web",
    render: () => <App path="/checkout" width="mobile" cart={FREE} />,
};

export const CheckoutFreeDark: Story = {
    name: "1c. Checkout · $0 · Dark",
    render: () => <App path="/checkout" dark cart={FREE} />,
};

export const CheckoutPunchOff: Story = {
    name: "1d. Checkout · punch off (paying)",
    parameters: caption("The golfer turned the punch off to save it. The bucket is charged at $14.00 and the card still has 8 of 10 left."),
    render: () => <App path="/checkout" cart={BALANCE} routes={withPage("/checkout", <CheckoutPage punchOff />)} />,
};

export const ConfirmationPunch: Story = {
    name: "1e. Confirmation · punch used",
    parameters: caption("Order SG-100530: the punch line (Golf & Range Card, 1 punch, 7 of 10 left) and the card charge for the rest."),
    render: () => <App path={`/order/${PUNCH_ORDER_IDS.balance}`} />,
};

export const ConfirmationPunchMobile: Story = {
    name: "1e. Confirmation · punch used · Mobile web",
    render: () => <App path={`/order/${PUNCH_ORDER_IDS.balance}`} width="mobile" />,
};

export const ConfirmationFree: Story = {
    name: "1f. Confirmation · $0 order",
    parameters: caption("Order SG-100531: the bucket alone. No card was charged."),
    render: () => <App path={`/order/${PUNCH_ORDER_IDS.free}`} />,
};

/* ---------- 2. Tee times ---------- */

const sagamore = courseById("sagamore-spring");
const teeDate = DAYS[3].id;
const party = seedPlayers(2).filter((p): p is Player => !!p);
const teeTime = defaultTeeTime(sagamore, teeDate, 2);
const teeConfirmation = confirmationPath({ date: teeDate, teeTimeId: teeTime.id, players: party, holes: 18, transport: "cart" });

export const TeeTimes: Story = {
    name: "2a. Tee times · use at check-in",
    parameters: caption("A reminder on the tee sheet: rounds left on the card, used by the pro shop at check-in. Nothing is redeemed online."),
    render: () => <App path={`/tee-times?d=${teeDate}&p=2`} />,
};

export const TeeTimesMobile: Story = {
    name: "2a. Tee times · Mobile web",
    render: () => <App path={`/tee-times?d=${teeDate}&p=2`} width="mobile" />,
};

export const TeeTimeCheckout: Story = {
    name: "2b. Tee time checkout",
    render: () => <App path={`/tee-times/checkout?d=${teeDate}&t=${teeTime.id}&p=2`} />,
};

export const TeeTimeConfirmation: Story = {
    name: "2c. Tee time confirmation",
    render: () => <App path={teeConfirmation} />,
};

export const MyRounds: Story = {
    name: "2d. My Rounds",
    render: () => <App path="/tee-times/my-rounds" />,
};

/* ---------- 3. Simulator bays ---------- */

const bay = (props: { duration?: number; step?: "confirm" }) => withPage("/activities", <ActivitiesPage initialBay={2} initialPlayers={4} initialStart={18 * 60} initialDuration={props.duration ?? 60} initialStep={props.step ?? null} />);

export const BayWithPunches: Story = {
    name: "3a. Bay booking · uses 1 punch",
    parameters: caption("\"Uses 1 punch · 2 of 8 left\", the punches as dots (used, held, this booking, left) and the booking already holding a punch. Total: 1 punch."),
    render: () => <App path="/activities" routes={bay({ duration: 60 })} />,
};

export const Bay90Minutes: Story = {
    name: "3b. Bay booking · 90 minutes still uses 1 punch",
    parameters: caption("1 punch per reservation, any length (Nov 30 rule)."),
    render: () => <App path="/activities" routes={bay({ duration: 90 })} />,
};

export const BayConfirmDialog: Story = {
    name: "3c. Bay booking · confirm",
    parameters: caption("Book with 1 punch. The policy line states the 24-hour cutoff. Confirming opens the booking's page."),
    render: () => <App path="/activities" routes={bay({ duration: 90, step: "confirm" })} />,
};

export const BayNoPunches: Story = {
    name: "3d. Bay booking · no punches left (pay)",
    parameters: caption("All 8 punches used or held: the booking is paid for instead, with a link to buy another punch card."),
    render: () => <App path="/activities" routes={bay({ duration: 90 })} punchCards={GOLFER_PUNCH_CARDS_SIM_EMPTY} />,
};

export const BayWithPunchesMobile: Story = {
    name: "3a. Bay booking · Mobile web",
    render: () => <App path="/activities" width="mobile" routes={bay({ duration: 90 })} />,
};

export const BayHeld: Story = {
    name: "3e. Booking confirmed · punch held",
    parameters: caption("The booking's page: 1 punch held, the dots, and \"Cancel by … and your punch comes back\"."),
    render: () => <App path={reservationPath(SIM_RESERVATION.id)} />,
};

export const BayHeldMobile: Story = {
    name: "3e. Booking confirmed · Mobile web",
    render: () => <App path={reservationPath(SIM_RESERVATION.id)} width="mobile" />,
};

export const CancelBeforeCutoff: Story = {
    name: "3f. Cancel before the cutoff · punch returned",
    parameters: caption("Three days out: cancelling gives the punch back. Press Cancel booking to see the cancelled page."),
    render: () => <App path={reservationPath(SIM_RESERVATION.id)} routes={withPage("/activities/reservations/:id", <ActivityReservationPage id={SIM_RESERVATION.id} cancelOpen />)} />,
};

export const CancelAfterCutoff: Story = {
    name: "3g. Cancel after the cutoff · punch used",
    parameters: caption("Later today: inside 24 hours, so cancelling uses the punch, the same as a no-show."),
    render: () => (
        <App
            path={reservationPath(SIM_RESERVATION_TODAY.id)}
            reservations={[SIM_RESERVATION_TODAY]}
            routes={withPage("/activities/reservations/:id", <ActivityReservationPage id={SIM_RESERVATION_TODAY.id} cancelOpen />)}
        />
    ),
};

export const AccountActivity: Story = {
    name: "3h. Account › Activity · bay bookings",
    parameters: caption("Bay bookings sit with tee times and events; the ones holding a punch say so and open the booking's page."),
    render: () => <App path="/account/activity" />,
};

/* ---------- 4. Wallet ---------- */

export const WalletHeld: Story = {
    name: "4. Wallet · held punches",
    parameters: caption("Each card item as Buck words it, with what's left. The simulator card shows its punches as dots, 1 held, and the booking holding it."),
    render: () => <App path="/account/wallet" />,
};

export const WalletHeldMobile: Story = {
    name: "4. Wallet · Mobile web",
    render: () => <App path="/account/wallet" width="mobile" />,
};
