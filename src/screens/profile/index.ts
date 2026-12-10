import { createElement } from "react";
import type { ScreenRegistry } from "@/components/prototype/stack-navigator";
import { AccountBalanceScreen, type AccountBalanceScreenProps } from "./account-balance-screen";
import { AddPaymentMethodScreen, type AddPaymentMethodScreenProps } from "./add-payment-method-screen";
import { AppearanceScreen } from "./appearance-screen";
import { BuyGiftCardScreen, type BuyGiftCardScreenProps } from "./buy-gift-card-screen";
import { CommunityScreen, type CommunityScreenProps } from "./community-screen";
import { EditProfileScreen } from "./edit-profile-screen";
import { GiftCardBoughtScreen, type GiftCardBoughtScreenProps } from "./gift-card-bought-screen";
import { GiftCardDetailScreen, type GiftCardDetailScreenProps } from "./gift-card-detail-screen";
import { GiftCardsScreen } from "./gift-cards-screen";
import { GolfBuddiesScreen, type GolfBuddiesScreenProps } from "./golf-buddies-screen";
import { KioskSignInScreen } from "./kiosk-sign-in-screen";
import { MembershipsScreen } from "./memberships-screen";
import { PaymentMethodsScreen } from "./payment-methods-screen";
import { ProfileScreen } from "./profile-screen";
import { PunchCardDetailScreen, PunchReceiptScreen } from "./punch-card-detail-screen";
import { PunchCardsScreen } from "./punch-cards-screen";
import { BayDetailsScreen } from "@/screens/bookings/bay-reservation-screens";
import { bayDetailsProps } from "@/screens/bookings/bay-details-route";
import { RainChecksScreen } from "./rain-checks-screen";
import { SAMPLE_WAITLIST } from "@/data/waitlist";
import { WaitlistScreen } from "./waitlist-screen";

export * from "./account-balance-screen";
export * from "./add-payment-method-screen";
export * from "./appearance-screen";
export * from "./buy-gift-card-screen";
export * from "./community-screen";
export * from "./edit-profile-screen";
export * from "./gift-card-bought-screen";
export * from "./gift-card-detail-screen";
export * from "./gift-card-parts";
export * from "./gift-card-review-sheet";
export * from "./gift-cards-store";
export * from "./gift-cards-screen";
export * from "./golf-buddies-screen";
export * from "./kiosk-sign-in-screen";
export * from "./memberships-screen";
export * from "./payment-methods-screen";
export * from "./profile-screen";
export * from "./punch-card-detail-screen";
export * from "./punch-cards-screen";
export * from "./punch-cards-store";
export * from "./rain-checks-screen";
export * from "./waitlist-screen";
export * from "./wallet-cards";
export { ProfileNav, ProfileRow, RowCard } from "./profile-shared";

/**
 * Profile tab routes. Root is "profile"; every row on it pushes one of the others.
 * Route params are forwarded as props where a screen takes any.
 */
export const profileScreens: ScreenRegistry = {
    profile: () => createElement(ProfileScreen),
    "edit-profile": () => createElement(EditProfileScreen),
    "account-balance": (p) => createElement(AccountBalanceScreen, p as AccountBalanceScreenProps),
    "payment-methods": () => createElement(PaymentMethodsScreen),
    "add-payment-method": (p) => createElement(AddPaymentMethodScreen, p as AddPaymentMethodScreenProps),
    "golf-buddies": (p) => createElement(GolfBuddiesScreen, p as GolfBuddiesScreenProps),
    memberships: (p) => createElement(MembershipsScreen, p),
    /* `waitlist:joined` opens the golfer's place in line; plain `waitlist` is the empty state. */
    waitlist: (p) => createElement(WaitlistScreen, p.id === "joined" ? { waitlist: SAMPLE_WAITLIST } : {}),
    "punch-cards": (p) => createElement(PunchCardsScreen, p),
    /* A card (`punch-card:pc-golf-range`, `punch-card:pc-sim`; add `-code` for Show code), and what its History opens. */
    "punch-card": (p) => createElement(PunchCardDetailScreen, { id: p.id as string | undefined }),
    "punch-receipt": (p) => createElement(PunchReceiptScreen, { id: p.id as string | undefined }),
    "bay-details": (p) => createElement(BayDetailsScreen, bayDetailsProps(p.id as string | undefined)),
    "rain-checks": (p) => createElement(RainChecksScreen, p),
    "gift-cards": (p) => createElement(GiftCardsScreen, p),
    /* Gift cards: buy (`buy-gift-card:review` opens Review and pay), a card's detail (`gift-card:gc-new`), and the confirmation (`gift-card-bought:gift|print|me`). */
    "buy-gift-card": (p) => createElement(BuyGiftCardScreen, p as BuyGiftCardScreenProps),
    "gift-card": (p) => createElement(GiftCardDetailScreen, p as GiftCardDetailScreenProps),
    "gift-card-bought": (p) => createElement(GiftCardBoughtScreen, p as GiftCardBoughtScreenProps),
    appearance: () => createElement(AppearanceScreen),
    community: (p) => createElement(CommunityScreen, p as CommunityScreenProps),
    "kiosk-sign-in": () => createElement(KioskSignInScreen),
};
