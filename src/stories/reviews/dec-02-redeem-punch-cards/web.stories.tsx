import type { Meta, StoryObj } from "@storybook/react-vite";
import type { GolferPunchCard, PunchActivity } from "@/data/punch-card-use";
import { ACTIVITIES_ONLY_CARD, CLINIC_LINE, PRODUCT_LINES, REDEEM_CARDS, REDEEM_CARDS_SHORT } from "@/data/punch-redeem";
import { punchCardPath } from "@/screens/web/account";
import type { ActivityReservation } from "@/screens/web/punch-cards-store";
import { CANCELLED_BAY, RedeemCheckoutPage, redeemRoutes, SIM_MEMBERSHIP_HISTORY, SIM_SEARCH_PATH, simBookPath, type RedeemRouteOptions } from "@/screens/web/punch-redeem";
import { CraneWebRoutes, webRoutes } from "@/screens/web/web-app";
import { WebScreen } from "../../crane-web/web-story-kit";

const meta: Meta = {
    title: "Reviews/Dec 2 – Redeem punch cards at checkout/Crane Web",
    parameters: {
        layout: "fullscreen",
        docs: {
            description: {
                component:
                    "Redeem punch cards at checkout on Crane Web (MOB-228; backend WEB-1577). The Dec 1 **Choose at payment** pattern: the punch card is a Pay with method with a checklist of the lines it covers. Covered lines start ticked; unticking pays instead.\n\n" +
                    "The golfer has a **Golf & Range Card #19581** (Any activity · 60 min each 4 of 5 left, Large Range Bucket 8 of 10, Short Game Clinic 1 of 2) and a **Simulator Membership #20417** (Simulator Bay · 60 min each, 3 of 5 left, expires sooner). Activities round up by length: 60 min = 1 punch, 90 min = 2, held when the bay is booked. No lessons. Behind the course flag `course-punch-card-items`.\n\n" +
                    "Every story runs on the app's router, so the buttons click through.",
            },
        },
    },
};
export default meta;
type Story = StoryObj;

const caption = (story: string) => ({ docs: { description: { story } } });

const App = ({
    path,
    redeem,
    punchCards = REDEEM_CARDS,
    reservations = [],
    history,
}: {
    path: string;
    redeem?: RedeemRouteOptions;
    punchCards?: GolferPunchCard[];
    reservations?: ActivityReservation[];
    history?: PunchActivity[];
}) => (
    <WebScreen path={path} punchCards={punchCards} activityReservations={reservations} punchHistory={history}>
        <CraneWebRoutes routes={[...redeemRoutes(redeem), ...webRoutes()]} />
    </WebScreen>
);

/* ---------- Activities ---------- */

export const ActivitySearch: Story = {
    parameters: caption("Activity search shows $0 when a punch covers it (MOB-228 #3): 60 min is 1 punch, 90 min is 2, both from the Simulator Membership, the normal price struck."),
    render: () => <App path={SIM_SEARCH_PATH} />,
};

export const ActivitySearchNotEnough: Story = {
    parameters: caption("Not enough punches for that length (MOB-228 #2): the Simulator Membership has 1 left, so 60 min is $0 and 90 min shows $60 with \"Needs 2 punches · 1 left\"."),
    render: () => <App path={SIM_SEARCH_PATH} punchCards={REDEEM_CARDS_SHORT} redeem={{ cards: REDEEM_CARDS_SHORT }} />,
};

export const ActivityBooking: Story = {
    parameters: caption("Booking a 90-minute bay (MOB-228 #1, WEB-1577): the Simulator Membership is ticked in Pay with, 2 punches are held (1 of 5 left after) and the total is $0."),
    render: () => <App path={simBookPath(90)} />,
};

export const ActivityBookingPayInstead: Story = {
    parameters: caption("Pay instead: the bay is unticked, so the card on file pays $60 and nothing is held; 3 of 5 stay on the card."),
    render: () => <App path={simBookPath(90)} redeem={{ initialChoice: { "bay-90": 0 } }} />,
};

/* ---------- Clinics and products ---------- */

export const ClinicCheckout: Story = {
    parameters: caption("Clinic sign-up with a punch (WEB-1577): the Short Game Clinic line on the Golf & Range Card pays the $45 seat, 0 of 2 left after. Total $0."),
    render: () => (
        <WebScreen path="/clinics/short-game-series/reserve" punchCards={REDEEM_CARDS} activityReservations={[]}>
            <RedeemCheckoutPage kind="clinic" lines={[CLINIC_LINE]} />
        </WebScreen>
    ),
};

export const ProductCheckout: Story = {
    parameters: caption("Product purchase (WEB-1577): 2 punches cover the 2 Large Range Buckets ($28.00); the Pro V1 sleeve no card covers is paid as usual. Total $19.11."),
    render: () => (
        <WebScreen path="/cart" punchCards={REDEEM_CARDS} activityReservations={[]}>
            <RedeemCheckoutPage kind="product" lines={PRODUCT_LINES} />
        </WebScreen>
    ),
};

/* ---------- Card choice, cancel, wallet, flag ---------- */

export const TwoCards: Story = {
    parameters: caption("Two cards cover the bay (WEB-1577): the specific Simulator Bay line goes first (1 punch, 2 left after) and the row notes the Golf & Range Card is used after it. Total $0."),
    render: () => <App path={simBookPath(60)} />,
};

export const CancelReturnsPunch: Story = {
    parameters: caption("A golfer cancel returns the punches to the same card line (WEB-1577): the history shows \"Cancelled · 2 punches returned to Simulator Membership\" (+2), back to 3 of 5 left."),
    render: () => <App path={punchCardPath("pc-sim")} reservations={[CANCELLED_BAY]} history={SIM_MEMBERSHIP_HISTORY} />,
};

export const WalletActivitiesOnly: Story = {
    parameters: caption("A card with only activities shows in the golfer's punch cards (WEB-1577): the Simulator 5-Pack sits in the Wallet beside the other two cards."),
    render: () => <App path="/account/wallet" punchCards={[...REDEEM_CARDS, ACTIVITIES_ONLY_CARD]} />,
};

export const FlagOff: Story = {
    parameters: caption("Flag off (course-punch-card-items): a normal checkout with no punch card anywhere. The 90-minute bay is $60, paid by the card on file, and search shows plain prices."),
    render: () => <App path={simBookPath(90)} redeem={{ punchEnabled: false }} />,
};
