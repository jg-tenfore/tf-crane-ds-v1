import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { WebWidth } from "@/components/web/web-frame";
import { courseById, TODAY } from "@/data/crane";
import { GOLFER_PUNCH_CARDS, GOLFER_PUNCH_CARDS_SIM_EMPTY, type PunchActivity } from "@/data/punch-card-use";
import { punchCardPath } from "@/screens/web/account";
import { CheckoutPage, PUNCH_BALANCE_CART, PUNCH_BUCKET, PUNCH_ORDER_IDS } from "@/screens/web/checkout";
import { linesFrom } from "@/screens/web/cart-store";
import { ActivitiesPage, ActivityReservationPage, reservationPath } from "@/screens/web/events";
import { SEED_HISTORY, SIM_RESERVATION, SIM_RESERVATION_TODAY, type ActivityReservation } from "@/screens/web/punch-cards-store";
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
                    "**5. Follow-up.** Each card has a page (Wallet › Details & history): what's left, the card's fixed register code (UPC-A barcode, 12 digits, Copy; no QR beside the barcode, Dec 1; the Pro Shop scans it or keys it in) and its history by month. Receipts, the tee time confirmation and the bay booking page carry a compact code. Bays get a \"Use a punch\" switch while punches remain; off, the bay is paid by card and nothing is held. Every cart, checkout and booking names the card and what's left after.\n\n" +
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
    history,
}: {
    path: string;
    width?: WebWidth;
    dark?: boolean;
    routes?: WebRoute[];
    cart?: [string, string, number][];
    punchCards?: typeof GOLFER_PUNCH_CARDS_SIM_EMPTY;
    reservations?: ActivityReservation[];
    history?: PunchActivity[];
}) => (
    <WebScreen path={path} width={width} dark={dark} cart={cart ? linesFrom(cart) : undefined} punchCards={punchCards} activityReservations={reservations} punchHistory={history}>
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

const bay = (props: { duration?: number; step?: "confirm"; usePunch?: boolean }) =>
    withPage("/activities", <ActivitiesPage initialBay={2} initialPlayers={4} initialStart={18 * 60} initialDuration={props.duration ?? 60} initialStep={props.step ?? null} initialUsePunch={props.usePunch ?? true} />);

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

/* ---------- 5. Follow-up (Nov 30): punch card page, codes, pay instead ---------- */

const GOLF_RANGE = punchCardPath("pc-golf-range");

export const PunchCardDetail: Story = {
    name: "5a. Punch card · details & history",
    parameters: caption("Opened from the Wallet tile. What's left on each item, the card's code for the register (barcode, 12 digits, Copy), and its history by month with −1 / +1 chips and what was left after."),
    render: () => <App path={GOLF_RANGE} />,
};

export const PunchCardDetailMobile: Story = {
    name: "5a. Punch card · Mobile web",
    render: () => <App path={GOLF_RANGE} width="mobile" />,
};

export const PunchCardDetailSim: Story = {
    name: "5b. Punch card · simulator (dots)",
    parameters: caption("The activity item as dots, the booking holding a punch, and the held / returned lines in the history, linked to their bookings."),
    render: () => <App path={punchCardPath("pc-sim")} />,
};

export const PunchCardDetailDark: Story = {
    name: "5c. Punch card · Dark",
    render: () => <App path={GOLF_RANGE} dark />,
};

/** The card after order SG-100530 used a bucket punch: 7 of 10 left, the order on top of the history. */
const AFTER_ORDER_CARDS = GOLFER_PUNCH_CARDS.map((c) => (c.id === "pc-golf-range" ? { ...c, items: c.items.map((i) => (i.id === "pi-bucket" ? { ...i, used: i.used + 1 } : i)) } : c));
const AFTER_ORDER_HISTORY: PunchActivity[] = [
    { id: "ph-new", cardId: "pc-golf-range", itemId: "pi-bucket", kind: "used", title: "Large Range Bucket", detail: `Pro Shop · Order ${PUNCH_ORDER_IDS.balance}`, date: TODAY, punches: 1, leftAfter: 7, ref: PUNCH_ORDER_IDS.balance },
    ...SEED_HISTORY,
];

export const PunchCardDetailAfterOrder: Story = {
    name: "5d. Punch card · after a new order",
    parameters: caption("Order SG-100530 used a bucket punch: 7 of 10 left, and the order is first in the history with a link to its receipt. Placing an order, booking or cancelling a bay in the session adds lines the same way."),
    render: () => <App path={GOLF_RANGE} punchCards={AFTER_ORDER_CARDS} history={AFTER_ORDER_HISTORY} />,
};

export const ReceiptWithCode: Story = {
    name: "5e. Receipt · punch + code",
    parameters: caption("The Punch card block on the receipt: Large Range Bucket · 1 punch, 7 of 10 left, and the card's code to pick the bucket up at the Pro Shop."),
    render: () => <App path={`/order/${PUNCH_ORDER_IDS.free}`} />,
};

export const TeeTimeConfirmationCode: Story = {
    name: "5f. Tee time confirmation · code · Mobile web",
    parameters: caption("Show this when you check in. The pro shop punches 1 round."),
    render: () => <App path={teeConfirmation} width="mobile" />,
};

export const BayBookedCode: Story = {
    name: "5g. Bay booked · code",
    parameters: caption("The booking page with the card's code for the Simulator Lounge."),
    render: () => <App path={reservationPath(SIM_RESERVATION.id)} />,
};

export const BayPunchOff: Story = {
    name: "5h. Bay booking · punch off (pay)",
    parameters: caption("\"Use a punch\" switched off while punches remain: the bay is paid by card and nothing is held. \"Use a punch instead\" turns it back on."),
    render: () => <App path="/activities" routes={bay({ duration: 90, usePunch: false })} />,
};

export const BayPunchOffConfirm: Story = {
    name: "5h. Bay booking · punch off · confirm",
    render: () => <App path="/activities" routes={bay({ duration: 90, usePunch: false, step: "confirm" })} />,
};
