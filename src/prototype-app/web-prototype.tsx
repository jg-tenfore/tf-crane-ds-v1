import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowUpRight, Phone01, RefreshCcw01 } from "@untitledui/icons";
import { WebFrame } from "@/components/web/web-frame";
import type { WebOrg } from "@/components/web/web-org";
import { WebRouterProvider, useWebRouter } from "@/components/web/web-router";
import type { CategoryNavVariant } from "@/screens/web/browse";
import { PROTOTYPE_PUNCH_CARDS } from "@/data/punch-redeem";
import { CartProvider } from "@/screens/web/cart-store";
import { appRedeemRoutes, PROTOTYPE_PUNCH_HISTORY } from "@/screens/web/punch-redeem";
import { CraneWebRoutes, webRoutes } from "@/screens/web/web-app";
import { WebSessionProvider } from "@/screens/web/web-shell";

/* ---------- Shared by the bare app (CraneWebPrototype) and the review presenter ---------- */

export const HOME = "/tee-times";

// decodeURI, not decodeURIComponent: a nested link (`?next=%2Fbook%3Fa%3D1%26b%3D2`) must keep its %26 / %3F.
const hashPath = () => (typeof location !== "undefined" ? decodeURI(location.hash.replace(/^#/, "")) : "");
export const pathFromHash = (home: string = HOME) => {
    const h = hashPath();
    return h.startsWith("/") ? h : home;
};

const isLocal = () => typeof location !== "undefined" && /^(localhost|127\.|192\.168\.)/.test(location.hostname);
/** Storybook › Crane Web overview: :6021 locally, two levels up from /prototype/web/ on GitHub Pages. */
export const STORYBOOK_URL = isLocal() ? `${location.protocol}//${location.hostname}:6021/?path=/docs/prototypes-crane-web-about-crane-web--docs` : "../../?path=/docs/prototypes-crane-web-about-crane-web--docs";
/** The iPhone prototype lives one level up (/ locally, /tf-crane-ds-v1/prototype/ on Pages). */
export const IPHONE_URL = "../";

/**
 * Keeps the in-app router and the URL hash in sync, so every page is a deep link
 * (#/shop/golf-balls/dozens) and the browser Back button works.
 *   - In-app navigation (including the router's own back()) → a new hash entry.
 *   - Browser Back/Forward, a pasted link or `jump()` → navigate in place (cart, session and
 *     booked rounds survive).
 *   - `restart()` remounts the whole app (fresh cart + session) at a path.
 */
export const useHashRouting = (home: string = HOME) => {
    const [start, setStart] = useState(() => pathFromHash(home));
    const [session, setSession] = useState(0);
    const [path, setPath] = useState(start);
    const last = useRef(start);
    const navRef = useRef<((p: string) => void) | null>(null);

    const restart = useCallback((p: string = home) => {
        last.current = p;
        navRef.current = null;
        history.replaceState(null, "", `#${p}`);
        setStart(p);
        setPath(p);
        setSession((n) => n + 1);
    }, [home]);

    const jump = useCallback(
        (p: string) => {
            if (navRef.current) navRef.current(p);
            else restart(p);
        },
        [restart],
    );

    // Called by <HashSync> whenever the router's path changes. A router replace (a page writing its own
    // state to the URL, a redirect) replaces the browser entry too, so Back leaves the page instead of
    // stepping through every edit. replaceState fires no hashchange, so nothing loops.
    const onPath = useCallback((p: string, mode: "push" | "replace" = "push") => {
        setPath(p);
        last.current = p;
        if (hashPath() === p) return;
        if (mode === "replace") history.replaceState(null, "", `#${p}`);
        else location.hash = p;
    }, []);

    useEffect(() => {
        const onHash = () => {
            const p = pathFromHash(home);
            if (p === last.current) return;
            last.current = p;
            if (navRef.current) navRef.current(p);
            else restart(p);
        };
        window.addEventListener("hashchange", onHash);
        return () => window.removeEventListener("hashchange", onHash);
    }, [restart, home]);

    useEffect(() => {
        if (!location.hash) history.replaceState(null, "", `#${last.current}`);
    }, []);

    return { start, session, path, jump, restart, sync: { navRef, onPath } };
};

export type HashRouting = ReturnType<typeof useHashRouting>;

/** Lives inside the router: hands its navigate() up and reports path changes. */
const HashSync = ({ navRef, onPath }: { navRef: RefObject<((p: string) => void) | null>; onPath: (p: string, mode?: "push" | "replace") => void }) => {
    const { path, navigate, lastNav } = useWebRouter();
    useLayoutEffect(() => {
        navRef.current = navigate;
    }, [navRef, navigate]);
    useEffect(() => {
        onPath(path, lastNav);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- report each path once, with how it arrived
    }, [path, onPath]);
    return null;
};

/**
 * Session, cart and router for the Crane Web prototype — rendered ABOVE the WebFrame, so
 * changing the frame's width/appearance (or switching to full window) keeps the page and cart.
 */
export const WebAppProviders = ({ routing, org, children }: { routing: HashRouting; org?: WebOrg | null; children: ReactNode }) => (
    // Dec 2: the golfer holds the scenario's punch cards, so the activities flow books with them.
    <WebSessionProvider key={`s${routing.session}`} org={org} punchCards={PROTOTYPE_PUNCH_CARDS} activityReservations={[]} punchHistory={PROTOTYPE_PUNCH_HISTORY}>
        <CartProvider>
            <WebRouterProvider key={`r${routing.session}`} initialPath={routing.start}>
                <HashSync {...routing.sync} />
                {children}
            </WebRouterProvider>
        </CartProvider>
    </WebSessionProvider>
);

/** Every Crane Web route for a shop-nav variant (tabs | sidebar). */
export const useWebRoutes = (shopNav: CategoryNavVariant = "tabs") => useMemo(() => [...appRedeemRoutes(), ...webRoutes({ shopNav })], [shopNav]);

/** The full-window app: real window breakpoints, no simulated browser bar. */
export const FullWindowApp = ({ shopNav = "tabs", dark = false }: { shopNav?: CategoryNavVariant; dark?: boolean }) => {
    const routes = useWebRoutes(shopNav);
    return (
        <WebFrame fill dark={dark}>
            <CraneWebRoutes routes={routes} />
        </WebFrame>
    );
};

/** Small floating prototype menu for full-window mode — out of the way, not part of the design. */
export const PrototypePill = ({
    onStartOver,
    extra,
    label = "Crane Web prototype",
    storybookUrl = STORYBOOK_URL,
    home = HOME,
}: {
    onStartOver: () => void;
    extra?: ReactNode;
    label?: string;
    storybookUrl?: string;
    home?: string;
}) => (
    <div className="crane-web pointer-events-none fixed right-3 bottom-3 z-[100] flex justify-end">
        <details className="group pointer-events-auto rounded-xl bg-gray-950/85 text-white shadow-lg backdrop-blur [&_summary::-webkit-details-marker]:hidden">
            <summary className="caps cursor-pointer list-none px-3 py-2 text-[11px] text-white/80 select-none">{label}</summary>
            <div className="flex flex-col gap-1 px-2 pb-2 text-sm">
                {extra}
                <a className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/10" href={storybookUrl} target="_blank" rel="noreferrer">
                    <ArrowUpRight className="size-4" aria-hidden="true" /> Storybook
                </a>
                <a className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/10" href={IPHONE_URL}>
                    <Phone01 className="size-4" aria-hidden="true" /> iPhone prototype
                </a>
                <a
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/10"
                    href={`#${home}`}
                    onClick={(e) => {
                        e.preventDefault();
                        onStartOver();
                    }}
                >
                    <RefreshCcw01 className="size-4" aria-hidden="true" /> Start over
                </a>
            </div>
        </details>
    </div>
);

/**
 * CraneWebPrototype — every Crane Web screen as one real, full-window web app. Routes live in
 * the URL hash (#/shop/golf-balls/dozens), so every page is a shareable deep link and the
 * browser Back button works. Responsive breakpoints follow the actual window width.
 * (The review tool, `CraneWebPresenter`, wraps this same app with a side panel.)
 */
export const CraneWebPrototype = () => {
    const routing = useHashRouting();
    return (
        <div className="h-dvh w-screen">
            <WebAppProviders routing={routing}>
                <FullWindowApp />
            </WebAppProviders>
            <PrototypePill onStartOver={() => routing.restart(HOME)} />
        </div>
    );
};
