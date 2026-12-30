import { createContext, Fragment, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type FC, type ReactNode } from "react";
import { ArrowRight, ChevronDown, ChevronRight, Clock, MarkerPin01, Menu01, Phone, ShoppingBag03, Star01, User01, Users01, XClose } from "@untitledui/icons";
import {
    Button as AriaButton,
    Label as AriaLabel,
    ListBox as AriaListBox,
    ListBoxItem as AriaListBoxItem,
    Popover as AriaPopover,
    Select as AriaSelect,
    SelectValue as AriaSelectValue,
} from "react-aria-components";
import { TfLogo } from "@/components/foundations/logos";
import { useWebRouter, WebLink } from "@/components/web/web-router";
import { courseById, currency, type Course } from "@/data/crane";
import type { ClubSite, Faq, Feature, RateGroup, Review, SiteNavItem, Stat } from "@/data/square205";
import { useCart } from "@/screens/web/cart-store";
import { checkoutPath, DAYS, fmtDay, TODAY_ID, teeTimesFor, type WebTeeTime } from "@/screens/web/tee-times/tee-times-data";
import { useWebSession } from "@/screens/web/web-shell";
import { RAMP_STEPS, rampFrom } from "@/utils/color-ramp";
import { cx } from "@/utils/cx";
import "@/styles/club-theme.css";

/* ------------------------------------------------------------------ */
/* Club context + surface                                             */
/* ------------------------------------------------------------------ */

const ClubSiteContext = createContext<ClubSite | null>(null);

export const ClubSiteProvider = ({ club, children }: { club: ClubSite; children: ReactNode }) => <ClubSiteContext.Provider value={club}>{children}</ClubSiteContext.Provider>;

export const useClubSite = (): ClubSite => {
    const club = useContext(ClubSiteContext);
    if (!club) throw new Error("useClubSite needs a <ClubSiteProvider>");
    return club;
};

/** The club's courses as Crane `Course`s, in the club's order. */
export const useClubCourses = (): Course[] => {
    const club = useClubSite();
    return useMemo(() => club.courseIds.map((id) => courseById(id)), [club]);
};

/** --color-brand-25 … 950 from the club's anchor colour (its 600 step). */
export const brandStyle = (anchor: string): CSSProperties => {
    const r = rampFrom(anchor);
    return Object.fromEntries(RAMP_STEPS.map((s) => [`--color-brand-${s}`, r[s]])) as CSSProperties;
};

/**
 * Re-colours everything inside with the club's brand (buttons, links, focus rings, Crane Web booking pages)
 * and switches on the template look (display face, corners, page colour). Wrap the WebFrame with it so
 * dialogs and popovers (portalled into the frame) pick it up too.
 */
/** Just the brand and look: enough to theme a club site, a widget or a listing rail. */
export type ClubBrand = Pick<ClubSite, "anchor" | "accent" | "look"> & { id: string };

export const ClubSurface = ({ club, children, className }: { club: ClubBrand; children: ReactNode; className?: string }) => (
    <div
        className={cx("club-theme s205", className)}
        style={{ ...brandStyle(club.anchor), ["--s205-accent" as string]: club.accent }}
        data-display={club.look.display}
        data-radius={club.look.radius}
        data-surface={club.look.surface}
        data-club={club.id}
    >
        {children}
    </div>
);

/* ------------------------------------------------------------------ */
/* Type + buttons                                                     */
/* ------------------------------------------------------------------ */

/** Headline in the template's display face. `*word*` sets a word in italic (serif) or the accent colour (sans). */
export const Display = ({ text, as: Tag = "h2", className }: { text: string; as?: "h1" | "h2" | "h3"; className?: string }) => (
    <Tag className={cx("s205-display text-balance", className)}>
        {text.split(/(\*[^*]+\*)/).map((part, i) => (part.startsWith("*") ? <em key={i}>{part.slice(1, -1)}</em> : <Fragment key={i}>{part}</Fragment>))}
    </Tag>
);

export const Eyebrow = ({ children, className }: { children: ReactNode; className?: string }) => <p className={cx("s205-eyebrow text-(--s205-accent)", className)}>{children}</p>;

type SiteButtonTone = "primary" | "secondary" | "light" | "ghost-light" | "link";

const toneClass: Record<SiteButtonTone, string> = {
    primary: "bg-brand-solid text-white hover:bg-brand-solid_hover",
    secondary: "bg-transparent text-(--s205-ink) ring-1 ring-(--s205-ink)/30 ring-inset hover:bg-(--s205-ink)/5",
    light: "bg-white text-brand-secondary hover:bg-white/90",
    "ghost-light": "bg-white/10 text-white ring-1 ring-white/50 ring-inset backdrop-blur-sm hover:bg-white/20",
    link: "h-auto! px-0! text-brand-secondary underline-offset-4 hover:underline",
};

const btnBase = "s205-round inline-flex h-12 shrink-0 items-center justify-center gap-2 px-6 text-md font-semibold whitespace-nowrap transition duration-100 ease-linear outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60";

/** Link-button (real href) or action button, in the look's corner style. */
export const SiteButton = ({
    href,
    onPress,
    tone = "primary",
    size = "md",
    icon: Icon,
    children,
    className,
}: {
    href?: string;
    onPress?: () => void;
    tone?: SiteButtonTone;
    size?: "sm" | "md";
    icon?: FC<{ className?: string }>;
    children: ReactNode;
    className?: string;
}) => {
    const cls = cx(btnBase, toneClass[tone], size === "sm" && "h-10 px-4 text-sm", className);
    const inner = (
        <>
            {children}
            {Icon && <Icon className="size-5 shrink-0" aria-hidden="true" />}
        </>
    );
    if (href)
        return (
            <WebLink href={href} className={cls}>
                {inner}
            </WebLink>
        );
    return (
        <AriaButton onPress={onPress} className={cls}>
            {inner}
        </AriaButton>
    );
};

/** Page section with the site's rail width. */
export const Section = ({ children, className, id, tone = "page" }: { children: ReactNode; className?: string; id?: string; tone?: "page" | "raised" | "brand" | "ink" }) => (
    <section
        id={id}
        className={cx(
            "px-5 py-14 @tablet:px-10 @tablet:py-20 @desktop:py-24",
            tone === "page" && "bg-(--s205-surface) text-(--s205-ink)",
            tone === "raised" && "bg-(--s205-raised) text-(--s205-ink)",
            tone === "brand" && "s205-on-dark bg-brand-section text-white",
            tone === "ink" && "s205-on-dark bg-[#121411] text-white",
            className,
        )}
    >
        <div className="mx-auto w-full max-w-[1200px]">{children}</div>
    </section>
);

export const SectionHead = ({ eyebrow, title, body, action, className, light }: { eyebrow?: string; title: string; body?: string; action?: ReactNode; className?: string; light?: boolean }) => (
    <div className={cx("flex flex-col gap-5 @desktop:flex-row @desktop:items-end @desktop:justify-between", className)}>
        <div className="max-w-2xl">
            {eyebrow && <Eyebrow className={cx("mb-3", light && "text-white/70")}>{eyebrow}</Eyebrow>}
            <Display text={title} className="text-display-sm @tablet:text-display-md @desktop:text-display-lg" />
            {body && <p className={cx("mt-4 text-lg", light ? "text-white/80" : "text-(--s205-ink)/70")}>{body}</p>}
        </div>
        {action}
    </div>
);

/* ------------------------------------------------------------------ */
/* Header + footer (also wrap Crane Web booking pages)                */
/* ------------------------------------------------------------------ */

const isActive = (path: string, href: string) => {
    const p = path.split(/[?#]/)[0];
    return p === href || p.startsWith(`${href}/`);
};

const SiteLogo = ({ onDark, className }: { onDark: boolean; className?: string }) => {
    const club = useClubSite();
    return (
        <WebLink href="/" aria-label={`${club.name} home`} className={cx("flex shrink-0 items-center outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60", className)}>
            <img src={onDark ? club.logo.onDark : club.logo.onLight} alt={club.name} style={{ height: club.logo.height }} className="w-auto object-contain" draggable={false} />
        </WebLink>
    );
};

/** Header for every page of the club site, including Crane Web's tee times, shop, checkout and account. */
export const SiteHeader = () => {
    const club = useClubSite();
    const { path } = useWebRouter();
    const { userName } = useWebSession();
    const cart = useCart();
    const [menu, setMenu] = useState(false);
    const onDark = club.look.header === "brand";
    const navCls = (n: SiteNavItem) =>
        cx(
            "s205-eyebrow relative py-2 transition duration-100 ease-linear outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60",
            onDark ? "text-white/80 hover:text-white" : "text-(--s205-ink)/70 hover:text-(--s205-ink)",
            isActive(path, n.href) && (onDark ? "text-white after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-white" : "text-(--s205-ink) after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-brand-solid"),
        );
    const iconCls = cx("relative flex size-10 items-center justify-center rounded-full transition duration-100 ease-linear outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60", onDark ? "text-white hover:bg-white/10" : "text-(--s205-ink) hover:bg-(--s205-ink)/5");

    /* Crane Web's sticky bars (the tee sheet's search bar) sit right under this header, however tall it is. */
    const headerRef = useRef<HTMLElement>(null);
    useEffect(() => {
        const el = headerRef.current;
        const scroller = el?.closest<HTMLElement>(".\\@container");
        if (!el || !scroller) return;
        const set = () => scroller.style.setProperty("--web-sticky-top", `${el.offsetHeight}px`);
        set();
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(set);
        observer?.observe(el);
        return () => {
            observer?.disconnect();
            scroller.style.removeProperty("--web-sticky-top");
        };
    }, []);

    return (
        <header ref={headerRef} className="sticky top-0 z-30">
            {club.notice && <p className="bg-[#121411] px-5 py-2 text-center text-sm font-medium text-white">{club.notice}</p>}
            <div className={cx("border-b", onDark ? "border-white/10 bg-brand-solid" : "border-(--s205-line) bg-(--s205-surface)/95 backdrop-blur")}>
                <div className="mx-auto flex h-18 max-w-[1240px] items-center gap-6 px-5 @tablet:px-10 @desktop:h-20">
                    <SiteLogo onDark={onDark} />
                    <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-7 @desktop:flex">
                        {club.nav.map((n) => (
                            <WebLink key={n.id} href={n.href} className={navCls(n)} aria-current={isActive(path, n.href) ? "page" : undefined}>
                                {n.label}
                            </WebLink>
                        ))}
                    </nav>
                    <div className="ml-auto flex items-center gap-1 @desktop:ml-0">
                        <WebLink href="/shop" aria-label={`Shop, ${cart.count} in cart`} className={cx(iconCls, "hidden @tablet:flex")}>
                            <ShoppingBag03 className="size-5" aria-hidden="true" />
                            {cart.count > 0 && <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-(--s205-accent) text-[10px] font-bold text-white">{cart.count}</span>}
                        </WebLink>
                        <WebLink href={userName ? "/account" : "/sign-in"} aria-label={userName ? `Account, ${userName}` : "Sign in"} className={cx(iconCls, "hidden @tablet:flex")}>
                            <User01 className="size-5" aria-hidden="true" />
                        </WebLink>
                        <SiteButton href="/tee-times" size="sm" tone={onDark ? "light" : "primary"} className="ml-2">
                            Book a tee time
                        </SiteButton>
                        <AriaButton aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onPress={() => setMenu((m) => !m)} className={cx(iconCls, "ml-1 @desktop:hidden")}>
                            {menu ? <XClose className="size-6" aria-hidden="true" /> : <Menu01 className="size-6" aria-hidden="true" />}
                        </AriaButton>
                    </div>
                </div>
                {menu && (
                    <nav aria-label="Main" className={cx("border-t px-5 pt-2 pb-6 @tablet:px-10 @desktop:hidden", onDark ? "border-white/10" : "border-(--s205-line)")} onClick={() => setMenu(false)}>
                        {[...club.nav, { id: "shop", label: "Shop", href: "/shop" }, { id: "account", label: userName ? "My account" : "Sign in", href: userName ? "/account" : "/sign-in" }].map((n) => (
                            <WebLink
                                key={n.id}
                                href={n.href}
                                className={cx("flex items-center justify-between border-b py-4 text-lg font-semibold", onDark ? "border-white/10 text-white" : "border-(--s205-line) text-(--s205-ink)")}
                            >
                                {n.label}
                                <ChevronRight className="size-5 opacity-50" aria-hidden="true" />
                            </WebLink>
                        ))}
                    </nav>
                )}
            </div>
        </header>
    );
};

export const SiteFooter = () => {
    const club = useClubSite();
    const groups: { title: string; links: { label: string; href: string }[] }[] = [
        { title: "Golf", links: [...club.nav.filter((n) => ["play", "rates", "practice"].includes(n.id)), { id: "tee", label: "Tee times", href: "/tee-times" }].map((n) => ({ label: n.label, href: n.href })) },
        { title: "Club", links: [...club.nav.filter((n) => ["events", "dine", "visit"].includes(n.id)).map((n) => ({ label: n.label, href: n.href })), { label: "Shop & gift cards", href: "/shop" }] },
        {
            title: "Account",
            links: [
                { label: "My rounds", href: "/tee-times/my-rounds" },
                { label: "Sign in", href: "/sign-in" },
                { label: "Create account", href: "/sign-up" },
            ],
        },
    ];
    return (
        <footer className="s205-on-dark bg-brand-section text-white">
            <div className="mx-auto max-w-[1200px] px-5 pt-16 pb-10 @tablet:px-10">
                <div className="flex flex-col gap-8 border-b border-white/15 pb-12 @desktop:flex-row @desktop:items-end @desktop:justify-between">
                    <Display text="Your next round starts *here*." className="max-w-xl text-display-sm @tablet:text-display-md" />
                    <div className="flex flex-wrap gap-3">
                        <SiteButton href="/tee-times" tone="light">
                            Book a tee time
                        </SiteButton>
                        <SiteButton href="/shop" tone="ghost-light">
                            Gift cards
                        </SiteButton>
                    </div>
                </div>
                <div className="grid gap-10 py-12 @tablet:grid-cols-2 @desktop:grid-cols-[1.4fr_1fr_1fr_1fr]">
                    <div className="flex flex-col gap-4">
                        <img src={club.logo.onDark} alt={club.name} style={{ height: club.logo.height }} className="w-auto self-start object-contain" />
                        <address className="flex flex-col gap-2 text-md text-white/80 not-italic">
                            <span className="flex gap-2">
                                <MarkerPin01 className="mt-0.5 size-5 shrink-0 text-white/60" aria-hidden="true" />
                                {club.address}
                            </span>
                            <span className="flex gap-2">
                                <Phone className="mt-0.5 size-5 shrink-0 text-white/60" aria-hidden="true" />
                                {club.phone}
                            </span>
                        </address>
                    </div>
                    {groups.map((g) => (
                        <div key={g.title}>
                            <p className="s205-eyebrow text-white/60">{g.title}</p>
                            <ul className="mt-4 flex flex-col gap-3">
                                {g.links.map((l) => (
                                    <li key={l.href}>
                                        <WebLink href={l.href} className="text-md text-white/85 hover:text-white">
                                            {l.label}
                                        </WebLink>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <div className="flex flex-col gap-4 border-t border-white/15 pt-8 text-sm text-white/60 @tablet:flex-row @tablet:items-center @tablet:justify-between">
                    <p>
                        © 2026 {club.name} · {club.location}
                    </p>
                    <p className="flex items-center gap-2">
                        Tee times, shop & accounts powered by <TfLogo tone="white" height={18} />
                    </p>
                </div>
            </div>
        </footer>
    );
};

/* ------------------------------------------------------------------ */
/* Booking: hero bar + live tee times                                 */
/* ------------------------------------------------------------------ */

interface Option {
    id: string;
    label: string;
}

/** Labelled select in the booking bar (React Aria; the popover portals into the web frame). */
const BarSelect = ({ label, icon: Icon, value, onChange, options, className }: { label: string; icon: FC<{ className?: string }>; value: string; onChange: (v: string) => void; options: Option[]; className?: string }) => (
    <AriaSelect selectedKey={value} onSelectionChange={(k) => k != null && onChange(String(k))} className={cx("flex min-w-0 flex-col", className)}>
        <AriaLabel className="s205-eyebrow px-4 pt-3 text-[11px] text-(--s205-ink)/55">{label}</AriaLabel>
        <AriaButton className="flex min-w-0 items-center gap-2 px-4 pt-1 pb-3 text-left text-md font-semibold text-(--s205-ink) outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60">
            <Icon className="size-5 shrink-0 text-brand-secondary" aria-hidden="true" />
            <AriaSelectValue className="min-w-0 flex-1 truncate" />
            <ChevronDown className="size-4 shrink-0 opacity-50" aria-hidden="true" />
        </AriaButton>
        <AriaPopover className="s205-card min-w-(--trigger-width) overflow-hidden bg-primary shadow-xl ring-1 ring-secondary_alt entering:animate-in entering:fade-in">
            <AriaListBox items={options} className="max-h-72 overflow-y-auto p-1.5 outline-none">
                {(o) => (
                    <AriaListBoxItem id={o.id} textValue={o.label} className="cursor-pointer rounded-md px-3 py-2.5 text-md text-primary outline-none focus:bg-primary_hover selected:bg-active selected:font-semibold">
                        {o.label}
                    </AriaListBoxItem>
                )}
            </AriaListBox>
        </AriaPopover>
    </AriaSelect>
);

const dayLabel = (id: string, i: number) => (i === 0 ? `Today · ${fmtDay(id, { month: "short", day: "numeric" })}` : i === 1 ? `Tomorrow · ${fmtDay(id, { month: "short", day: "numeric" })}` : fmtDay(id));

/**
 * The booking bar on the hero: (course) · date · players → Crane Web tee times, already filtered.
 * No separate booking site: the next page is the club's own /tee-times, in the club's header and colours.
 */
export const BookingBar = ({ className }: { className?: string }) => {
    const courses = useClubCourses();
    const { course, selectCourse } = useWebSession();
    const { navigate } = useWebRouter();
    const [courseId, setCourseId] = useState(courses.some((c) => c.id === course.id) ? course.id : courses[0].id);
    const [date, setDate] = useState(TODAY_ID);
    const [players, setPlayers] = useState("2");
    const multi = courses.length > 1;
    const go = () => {
        selectCourse(courseById(courseId));
        navigate(`/tee-times?d=${date}&p=${players}`);
    };
    return (
        <div className={cx("s205-card grid bg-(--s205-raised) p-2 shadow-[0_20px_50px_rgba(0,0,0,0.25)] @tablet:items-center", multi ? "@tablet:grid-cols-[1.3fr_1fr_0.8fr_auto]" : "@tablet:grid-cols-[1fr_0.8fr_auto]", className)}>
            {multi && <BarSelect label="Course" icon={MarkerPin01} value={courseId} onChange={setCourseId} options={courses.map((c) => ({ id: c.id, label: `${c.shortName} · ${c.holes} holes` }))} className="border-b border-(--s205-line) @tablet:border-r @tablet:border-b-0" />}
            <BarSelect label="Date" icon={Clock} value={date} onChange={setDate} options={DAYS.map((d, i) => ({ id: d.id, label: dayLabel(d.id, i) }))} className="border-b border-(--s205-line) @tablet:border-r @tablet:border-b-0" />
            <BarSelect label="Players" icon={Users01} value={players} onChange={setPlayers} options={["1", "2", "3", "4"].map((n) => ({ id: n, label: `${n} ${n === "1" ? "player" : "players"}` }))} />
            <SiteButton onPress={go} icon={ArrowRight} className="m-1 mt-2 @tablet:mt-1">
                Find tee times
            </SiteButton>
        </div>
    );
};

/** "Now" in the prototype is 9:00 AM on TODAY, so today's list starts after that. */
const NOW_MINUTES = 9 * 60;

/** Next open tee times at a course: one click to Crane Web checkout. */
export const LiveTeeTimes = ({ course, count = 6, players = 2, className }: { course: Course; count?: number; players?: number; className?: string }) => {
    const times = useMemo(() => teeTimesFor(course, TODAY_ID).filter((t) => t.spots >= players && t.minutes >= NOW_MINUTES), [course, players]);
    const { selectCourse } = useWebSession();
    const { navigate } = useWebRouter();
    const book = (t: WebTeeTime) => {
        selectCourse(course);
        navigate(checkoutPath({ date: TODAY_ID, teeTimeId: t.id, players }));
    };
    return (
        <ul className={cx("grid grid-cols-2 gap-3 @tablet:grid-cols-3 @desktop:grid-cols-6", className)}>
            {times.slice(0, count).map((t) => (
                <li key={t.id}>
                    <AriaButton
                        onPress={() => book(t)}
                        aria-label={`Book ${t.time}, ${t.holes} holes, ${currency(t.price)} per player`}
                        className="s205-card group flex w-full flex-col items-start gap-1 bg-(--s205-raised) p-4 text-left ring-1 ring-(--s205-line) transition duration-100 ease-linear ring-inset outline-none hover:ring-2 hover:ring-brand focus-visible:ring-4 focus-visible:ring-brand-300/60"
                    >
                        <span className="text-xl font-semibold text-(--s205-ink)">{t.time}</span>
                        <span className="text-sm text-(--s205-ink)/60">
                            {t.holes} holes · {t.spots} open
                        </span>
                        <span className="mt-2 flex w-full items-center justify-between text-md font-semibold text-brand-secondary">
                            {currency(t.price)}
                            <ArrowRight className="size-4 transition duration-100 ease-linear group-hover:translate-x-0.5" aria-hidden="true" />
                        </span>
                    </AriaButton>
                </li>
            ))}
        </ul>
    );
};

/* ------------------------------------------------------------------ */
/* Content blocks                                                     */
/* ------------------------------------------------------------------ */

/** Full-bleed photo hero with the club's headline. `children` sits at the bottom (the booking bar). */
export const PhotoHero = ({ image, eyebrow, title, body, caption, children, tall }: { image: string; eyebrow?: string; title: string; body?: string; caption?: string; children?: ReactNode; tall?: boolean }) => (
    <section className="s205-on-dark relative isolate overflow-hidden bg-[#121411] text-white">
        <img src={image} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-black/15 to-black/70" />
        <div className={cx("mx-auto flex max-w-[1200px] flex-col justify-end px-5 pt-28 pb-8 @tablet:px-10 @tablet:pb-12", tall ? "min-h-[620px] @desktop:min-h-[720px]" : "min-h-[420px]")}>
            <div className="max-w-3xl">
                {eyebrow && <p className="s205-eyebrow text-white/80">{eyebrow}</p>}
                <Display as="h1" text={title} className="mt-4 text-display-md leading-[1.05] @tablet:text-display-xl @desktop:text-[5.25rem]" />
                {body && <p className="mt-5 max-w-xl text-lg text-white/85 @tablet:text-xl">{body}</p>}
            </div>
            {children && <div className="mt-10">{children}</div>}
            {caption && <p className="mt-6 self-end text-xs tracking-wide text-white/60 italic">{caption}</p>}
        </div>
    </section>
);

export const StatBand = ({ stats, light }: { stats: Stat[]; light?: boolean }) => (
    <dl className={cx("grid grid-cols-2 gap-x-6 gap-y-10 @desktop:grid-cols-4", light ? "text-white" : "text-(--s205-ink)")}>
        {stats.map((s) => (
            <div key={s.label} className={cx("border-t pt-5", light ? "border-white/25" : "border-(--s205-line)")}>
                <dt className={cx("text-sm", light ? "text-white/70" : "text-(--s205-ink)/60")}>{s.label}</dt>
                <dd className="s205-display order-first mt-2 text-display-sm @tablet:text-display-md">{s.value}</dd>
            </div>
        ))}
    </dl>
);

export const FeatureCard = ({ f, ratio = "aspect-[4/3]" }: { f: Feature; ratio?: string }) => {
    const body = (
        <>
            {f.image && (
                <div className={cx("s205-card overflow-hidden bg-(--s205-line)", ratio)}>
                    <img src={f.image} alt="" className="size-full object-cover transition duration-300 ease-out group-hover:scale-[1.03]" />
                </div>
            )}
            <div className="mt-5 flex flex-col gap-2">
                {f.meta && <Eyebrow>{f.meta}</Eyebrow>}
                <h3 className="s205-display text-display-xs">{f.title}</h3>
                <p className="text-md text-(--s205-ink)/70">{f.body}</p>
                {f.href && f.cta && (
                    <span className="mt-2 inline-flex items-center gap-1.5 text-md font-semibold text-brand-secondary">
                        {f.cta} <ArrowRight className="size-4" aria-hidden="true" />
                    </span>
                )}
            </div>
        </>
    );
    return f.href ? (
        <WebLink href={f.href} className="group block outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60">
            {body}
        </WebLink>
    ) : (
        <div>{body}</div>
    );
};

/** Alternating image + copy rows (Practice, Events). */
export const FeatureRows = ({ items }: { items: Feature[] }) => (
    <div className="flex flex-col gap-14 @desktop:gap-20">
        {items.map((f, i) => (
            <article key={f.title} className="grid items-center gap-6 @tablet:grid-cols-2 @tablet:gap-12">
                {f.image && (
                    <div className={cx("s205-card aspect-[4/3] overflow-hidden", i % 2 === 1 && "@tablet:order-last")}>
                        <img src={f.image} alt="" className="size-full object-cover" />
                    </div>
                )}
                <div className="flex flex-col gap-4">
                    <Eyebrow>{f.meta ?? String(i + 1).padStart(2, "0")}</Eyebrow>
                    <Display as="h3" text={f.title} className="text-display-xs @tablet:text-display-sm" />
                    <p className="text-lg text-(--s205-ink)/70">{f.body}</p>
                    {f.href && f.cta && (
                        <SiteButton href={f.href} tone="secondary" className="mt-2 self-start">
                            {f.cta}
                        </SiteButton>
                    )}
                </div>
            </article>
        ))}
    </div>
);

export const RateTable = ({ group, className }: { group: RateGroup; className?: string }) => (
    <div className={cx("s205-card bg-(--s205-raised) p-6 ring-1 ring-(--s205-line) ring-inset @tablet:p-8", className)}>
        <h3 className="s205-display text-display-xs">{group.title}</h3>
        <table className="mt-5 w-full text-left">
            <thead>
                <tr className="border-b border-(--s205-line)">
                    <th scope="col" className="py-3 text-sm font-medium text-(--s205-ink)/60">
                        <span className="sr-only">Rate</span>
                    </th>
                    {group.columns.map((c) => (
                        <th key={c} scope="col" className="py-3 pl-4 text-right text-sm font-medium whitespace-nowrap text-(--s205-ink)/60">
                            {c}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {group.rows.map((r) => (
                    <tr key={r.label} className="border-b border-(--s205-line) last:border-0">
                        <th scope="row" className="py-4 pr-2 text-md font-medium text-(--s205-ink)">
                            {r.label}
                            {r.detail && <span className="block text-sm font-normal text-(--s205-ink)/60">{r.detail}</span>}
                        </th>
                        {r.prices.map((p, i) => (
                            <td key={i} className="py-4 pl-4 text-right text-md font-semibold whitespace-nowrap text-(--s205-ink)">
                                {p}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
        {group.note && <p className="mt-4 text-sm text-(--s205-ink)/60">{group.note}</p>}
    </div>
);

/** FAQ as native details (works without JS, and the answers are in the page for search and AI answers). */
export const FaqList = ({ items }: { items: Faq[] }) => (
    <div className="divide-y divide-(--s205-line) border-y border-(--s205-line)">
        {items.map((f) => (
            <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-(--s205-ink) [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown className="size-5 shrink-0 transition duration-100 ease-linear group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mt-3 max-w-3xl text-md text-(--s205-ink)/70">{f.a}</p>
            </details>
        ))}
    </div>
);

export const Reviews = ({ items }: { items: Review[] }) => (
    <ul className="mt-10 grid gap-5 @desktop:grid-cols-3">
        {items.map((r) => (
            <li key={r.name} className="s205-card flex flex-col gap-4 bg-(--s205-raised) p-6 ring-1 ring-(--s205-line) ring-inset">
                <span className="flex gap-0.5 text-(--s205-accent)" aria-label={`${r.stars} out of 5 stars`}>
                    {Array.from({ length: 5 }, (_, i) => (
                        <Star01 key={i} className={cx("size-5", i < r.stars ? "fill-current" : "opacity-30")} aria-hidden="true" />
                    ))}
                </span>
                <p className="flex-1 text-xl leading-snug" style={{ fontFamily: "var(--s205-display)" }}>
                    “{r.text}”
                </p>
                <p className="flex items-center justify-between text-sm text-(--s205-ink)/60">
                    {r.name}
                    {r.sample && <span className="rounded-full bg-(--s205-ink)/5 px-2 py-0.5 text-xs">Sample</span>}
                </p>
            </li>
        ))}
    </ul>
);

/** Simple inquiry form (events, contact). Sends nothing: shows a confirmation. */
export const InquiryForm = ({ title, topics }: { title: string; topics: string[] }) => {
    const [sent, setSent] = useState(false);
    const [topic, setTopic] = useState(topics[0]);
    const field = "s205-round h-12 w-full bg-(--s205-surface) px-4 text-md text-(--s205-ink) ring-1 ring-(--s205-line) ring-inset outline-none placeholder:text-(--s205-ink)/40 focus:ring-2 focus:ring-brand";
    if (sent)
        return (
            <div className="s205-card bg-(--s205-raised) p-8 ring-1 ring-(--s205-line) ring-inset">
                <Display as="h3" text="Thanks. We'll be in touch *within a day*." className="text-display-xs" />
                <p className="mt-3 text-md text-(--s205-ink)/70">A coordinator will email you with dates and a quote.</p>
            </div>
        );
    return (
        <form
            className="s205-card grid gap-4 bg-(--s205-raised) p-6 ring-1 ring-(--s205-line) ring-inset @tablet:grid-cols-2 @tablet:p-8"
            onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
            }}
        >
            <h3 className="s205-display text-display-xs @tablet:col-span-2">{title}</h3>
            <div className="flex flex-wrap gap-2 @tablet:col-span-2" role="radiogroup" aria-label="Topic">
                {topics.map((t) => (
                    <AriaButton
                        key={t}
                        onPress={() => setTopic(t)}
                        aria-pressed={topic === t}
                        className={cx("s205-round h-10 px-4 text-sm font-semibold ring-1 ring-inset", topic === t ? "bg-brand-solid text-white ring-transparent" : "text-(--s205-ink) ring-(--s205-line)")}
                    >
                        {t}
                    </AriaButton>
                ))}
            </div>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-(--s205-ink)/70">
                Name
                <input className={field} placeholder="Your name" required />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-(--s205-ink)/70">
                Email
                <input type="email" className={field} placeholder="you@example.com" required />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-(--s205-ink)/70 @tablet:col-span-2">
                Tell us about it
                <textarea className={cx(field.replace("s205-round", "s205-box"), "h-28 resize-y py-3")} placeholder="Dates, group size, anything else" />
            </label>
            <SiteButton onPress={() => setSent(true)} className="@tablet:col-span-2 @tablet:justify-self-start">
                Send
            </SiteButton>
        </form>
    );
};

/** schema.org data for search engines and AI answers (golf course + FAQ). Rendered into the page. */
export const StructuredData = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
