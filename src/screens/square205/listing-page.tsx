import { useEffect, useMemo, useRef, useState, type FC, type ReactNode } from "react";
import {
    Activity,
    Building02,
    Calendar,
    Car01,
    CheckVerified01,
    ChevronDown,
    Clock,
    CurrencyDollar,
    Flag01,
    Globe01,
    Grid01,
    Hash02,
    Heart,
    Home02,
    Image01,
    InfoCircle,
    MarkerPin01,
    NavigationPointer01,
    Phone,
    Route,
    SearchLg,
    Star01,
    Tag01,
    Target04,
    Trophy01,
    Users01,
} from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { TfLogo } from "@/components/foundations/logos";
import { WebFrame, type WebWidth } from "@/components/web/web-frame";
import type { ClubListing, ListingEvent, ListingIcon } from "@/data/square205-listings";
import { cx } from "@/utils/cx";
import { BookingWidget } from "./club-site";

/*
 * Club listing page on the TenFore marketplace (tenfore.golf/clubs/…), rebuilt from the Sagamore Spring
 * template with Crane tokens. The right rail holds the Square205 booking widget (rail layout) in the
 * club's colours; the rest of the page stays TenFore-neutral so every club's listing reads the same.
 */

const ICONS: Record<ListingIcon, FC<{ className?: string }>> = {
    flag: Flag01,
    trophy: Trophy01,
    users: Users01,
    court: Grid01,
    fitness: Activity,
    heart: Heart,
    target: Target04,
    calendar: Calendar,
    utensils: Building02,
    home: Home02,
    pin: MarkerPin01,
    phone: Phone,
    hash: Hash02,
    dollar: CurrencyDollar,
    globe: Globe01,
    clock: Clock,
    car: Car01,
    info: InfoCircle,
    shirt: Tag01,
    route: Route,
    building: Building02,
    star: Star01,
};

const focusRing = "outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60";
const pill = cx("inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition duration-100 ease-linear", focusRing);
const darkPill = cx(pill, "bg-primary-solid text-white hover:opacity-90");
const outlinePill = cx(pill, "bg-primary text-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover");
const card = "rounded-2xl bg-primary ring-1 ring-secondary ring-inset";

const Stars = ({ value, size = "size-3.5" }: { value: number; size?: string }) => (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (
            <Star01 key={n} className={cx(size, n <= Math.round(value) ? "fill-fg-warning-secondary text-fg-warning-secondary" : "text-fg-quaternary")} aria-hidden="true" />
        ))}
    </span>
);

const Dot = () => <span className="text-quaternary" aria-hidden="true">•</span>;

const SectionTitle = ({ children, sub }: { children: ReactNode; sub?: string }) => (
    <div className="mb-5">
        <h2 className="text-display-xs text-primary font-semibold">
            {children}
        </h2>
        {sub && <p className="mt-1.5 text-md text-tertiary">{sub}</p>}
    </div>
);

/* ------------------------------------------------------------------ */
/* Marketplace chrome                                                 */
/* ------------------------------------------------------------------ */

const TopBar = () => (
    <header className="sticky top-0 z-30 border-b border-secondary bg-primary/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 @tablet:px-6">
            <TfLogo height={24} />
            <label className="ml-2 hidden h-10 max-w-sm flex-1 items-center gap-2 rounded-full bg-secondary px-4 text-sm text-placeholder @tablet:flex">
                <SearchLg className="size-4 text-fg-quaternary" aria-hidden="true" />
                <input aria-label="Search courses, cities, regions" placeholder="Search courses, cities, regions" className="min-w-0 flex-1 bg-transparent text-primary outline-none placeholder:text-placeholder" />
            </label>
            <div className="ml-auto flex items-center gap-1">
                {[
                    { icon: Users01, label: "2 golfers" },
                    { icon: Calendar, label: "Today" },
                    { icon: Clock, label: "9:30 AM" },
                ].map(({ icon: Icon, label }) => (
                    <AriaButton key={label} className={cx("hidden h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-medium text-secondary hover:bg-primary_hover @desktop:inline-flex", focusRing)}>
                        <Icon className="size-4 text-fg-quaternary" aria-hidden="true" />
                        {label}
                        <ChevronDown className="size-3.5 text-fg-quaternary" aria-hidden="true" />
                    </AriaButton>
                ))}
                <AriaButton className={cx(outlinePill, "ml-2")}>Log in</AriaButton>
            </div>
        </div>
    </header>
);

const Footer = () => (
    <footer className="mt-20 border-t border-secondary bg-primary">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 py-10 text-sm text-tertiary @tablet:flex-row @tablet:items-center @tablet:justify-between @tablet:px-6">
            <TfLogo height={22} />
            <p>Tee times, events and dining at public golf courses across the country.</p>
        </div>
    </footer>
);

/* ------------------------------------------------------------------ */
/* Sections                                                           */
/* ------------------------------------------------------------------ */

const TABS = [
    { id: "overview", label: "Overview" },
    { id: "course", label: "Course" },
    { id: "events", label: "Events" },
    { id: "restaurant", label: "Restaurant" },
    { id: "reviews", label: "Reviews" },
    { id: "details", label: "Details" },
    { id: "faqs", label: "FAQs" },
] as const;

const Mosaic = ({ listing }: { listing: ClubListing }) => {
    const [a, b, c] = listing.photos;
    return (
        <div className="relative grid h-[240px] grid-cols-1 gap-1.5 overflow-hidden rounded-2xl @tablet:h-[440px] @tablet:grid-cols-[2fr_1fr] @tablet:grid-rows-2">
            <img src={a} alt="" className="size-full object-cover @tablet:row-span-2" />
            <img src={b} alt="" className="hidden size-full object-cover @tablet:block" />
            <img src={c} alt="" className="hidden size-full object-cover @tablet:block" />
            <AriaButton className={cx("absolute right-4 bottom-4 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-secondary shadow-md hover:bg-primary_hover", focusRing)}>
                <Image01 className="size-4" aria-hidden="true" />
                See all photos
            </AriaButton>
        </div>
    );
};

const TitleBlock = ({ listing }: { listing: ClubListing }) => (
    <div className="flex flex-col gap-2 py-6">
        <div className="flex items-center gap-3">
            <img src={listing.mark} alt="" className="size-11 shrink-0 rounded-lg bg-primary object-contain ring-1 ring-secondary" />
            <h1 className="text-display-xs text-primary @tablet:text-display-sm font-semibold">
                {listing.name}
            </h1>
            <CheckVerified01 className="size-6 shrink-0 text-fg-success-secondary" aria-label="Verified club" />
        </div>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-tertiary">
            <span className="font-semibold text-primary">{listing.rating.toFixed(1)}</span>
            <Stars value={listing.rating} />
            <span className="text-brand-secondary">({listing.reviewCount.toLocaleString()})</span>
            <Dot />
            <span className={cx("font-semibold", listing.status.open ? "text-success-primary" : "text-tertiary")}>{listing.status.open ? "Open" : "Closed"}</span>
            <span>— {listing.status.text}</span>
            <Dot />
            <span>{listing.address}</span>
            <a href="#details" className="font-semibold text-brand-secondary hover:underline">
                Get directions
            </a>
        </p>
    </div>
);

const Overview = ({ listing }: { listing: ClubListing }) => {
    const [more, setMore] = useState(false);
    return (
        <section id="overview" className="scroll-mt-32">
            <SectionTitle>About this club</SectionTitle>
            <div className="mb-4 flex flex-wrap gap-2">
                {listing.tags.map((t) => (
                    <span key={t} className="rounded-full bg-primary px-3 py-1 text-sm text-secondary ring-1 ring-secondary ring-inset">
                        {t}
                    </span>
                ))}
            </div>
            <div className="flex flex-col gap-3 text-md text-secondary">
                {(more ? listing.about : listing.about.slice(0, 1)).map((p) => (
                    <p key={p.slice(0, 24)}>{p}</p>
                ))}
            </div>
            {listing.about.length > 1 && (
                <AriaButton onPress={() => setMore((m) => !m)} className={cx("mt-3 cursor-pointer text-sm font-semibold text-brand-secondary hover:underline", focusRing)}>
                    {more ? "Show less" : "Read more →"}
                </AriaButton>
            )}
        </section>
    );
};

const Course = ({ listing }: { listing: ClubListing }) => (
    <section id="course" className="scroll-mt-32">
        <SectionTitle>What would you like to book?</SectionTitle>
        <ul className="grid grid-cols-2 gap-3 @tablet:grid-cols-3">
            {listing.bookables.map((b) => {
                const Icon = ICONS[b.icon];
                return (
                    <li key={b.title}>
                        <AriaButton className={cx(card, "flex w-full cursor-pointer flex-col items-start gap-3 p-4 text-left transition duration-100 ease-linear hover:ring-primary", focusRing)}>
                            <span className="flex size-9 items-center justify-center rounded-lg bg-success-secondary">
                                <Icon className="size-4.5 text-fg-success-primary" aria-hidden="true" />
                            </span>
                            <span>
                                <span className="block text-md font-semibold text-primary">{b.title}</span>
                                <span className="block text-sm text-tertiary">{b.detail}</span>
                            </span>
                        </AriaButton>
                    </li>
                );
            })}
        </ul>
    </section>
);

const EventCard = ({ e }: { e: ListingEvent }) => (
    <li className={cx(card, "flex flex-col gap-4 p-5 @tablet:flex-row @tablet:items-start @tablet:justify-between")}>
        <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-success-primary uppercase">
                <Calendar className="size-3.5" aria-hidden="true" />
                {e.date}
            </p>
            <h3 className="mt-1.5 text-xl text-primary font-semibold">
                {e.title}
            </h3>
            {e.body && <p className="mt-1.5 text-sm text-tertiary">{e.body}</p>}
            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-tertiary">
                <Clock className="size-3.5 text-fg-quaternary" aria-hidden="true" />
                {e.when}
                <span className="rounded-full bg-secondary px-2 py-0.5 font-medium text-secondary">{e.tag}</span>
                {e.spots && <span className={cx("font-semibold", e.spots.low ? "text-warning-primary" : "text-tertiary")}>{e.spots.text}</span>}
            </p>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-4 @tablet:flex-col @tablet:items-end">
            {e.price && (
                <p className="text-left @tablet:text-right">
                    <span className="block text-lg text-primary font-semibold">
                        {e.price.from}
                    </span>
                    <span className="block text-xs text-tertiary">{e.price.per}</span>
                </p>
            )}
            <AriaButton className={e.cta === "Register" ? darkPill : outlinePill}>{e.cta}</AriaButton>
        </div>
    </li>
);

const Events = ({ listing }: { listing: ClubListing }) => (
    <section id="events" className="scroll-mt-32">
        <SectionTitle sub={listing.eventsIntro}>Upcoming events</SectionTitle>
        <ul className="flex flex-col gap-3">
            {listing.events.map((e) => (
                <EventCard key={e.title} e={e} />
            ))}
        </ul>
        <AriaButton className={cx(outlinePill, "mt-4")}>See all events</AriaButton>
    </section>
);

const Restaurant = ({ listing }: { listing: ClubListing }) => {
    const r = listing.restaurant!;
    const [menu, setMenu] = useState(0);
    const m = r.menus?.[menu];
    return (
        <section id="restaurant" className="scroll-mt-32">
            <SectionTitle sub={r.blurb}>{r.name}</SectionTitle>
            {r.photos && (
                <div className="grid grid-cols-3 gap-1.5 overflow-hidden rounded-2xl">
                    {r.photos.slice(0, 3).map((src) => (
                        <img key={src} src={src} alt="" className="aspect-[4/3] w-full object-cover" />
                    ))}
                </div>
            )}
            {r.dishes.length > 0 && <p className="mb-3 text-xs font-semibold tracking-wide text-tertiary uppercase">Popular</p>}
            <ul className={cx("grid grid-cols-1 gap-3 @tablet:grid-cols-3", r.dishes.length === 0 && "hidden")}>
                {r.dishes.map((d) => (
                    <li key={d.name} className={cx(card, "overflow-hidden")}>
                        <img src={d.image} alt="" className="h-36 w-full object-cover" />
                        <div className="p-3.5">
                            <p className="text-sm font-semibold text-primary">{d.name}</p>
                            {d.body && <p className="mt-0.5 line-clamp-2 text-xs text-tertiary">{d.body}</p>}
                            {d.note && <p className="mt-2 text-xs text-quaternary">{d.note}</p>}
                        </div>
                    </li>
                ))}
            </ul>

            {r.menus && m ? (
                <div className="mt-6">
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Menus">
                        {r.menus.map((x, i) => (
                            <AriaButton
                                key={x.name}
                                aria-pressed={i === menu}
                                onPress={() => setMenu(i)}
                                className={cx(pill, "h-8 px-3.5", i === menu ? "bg-success-secondary text-success-primary ring-1 ring-success-primary/30 ring-inset" : "bg-primary text-secondary ring-1 ring-secondary ring-inset hover:bg-primary_hover")}
                            >
                                {x.name}
                            </AriaButton>
                        ))}
                    </div>
                    <p className="mt-4 border-b border-secondary pb-3 text-sm text-tertiary">{m.hours}</p>
                    {m.sections.map((s) => (
                        <div key={s.title} className="mt-5">
                            <h3 className="mb-3 text-md font-semibold text-primary">{s.title}</h3>
                            <ul className="grid grid-cols-1 gap-x-8 gap-y-4 @tablet:grid-cols-2">
                                {s.items.map((it) => (
                                    <li key={it.name}>
                                        <p className="flex items-baseline justify-between gap-3 text-sm font-semibold text-primary">
                                            {it.name}
                                            <span className="shrink-0 tabular-nums">{it.price}</span>
                                        </p>
                                        <p className="text-xs text-tertiary">{it.body}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="mt-6 grid grid-cols-1 gap-6 @tablet:grid-cols-2">
                    {r.highlights && (
                        <ul className="flex flex-wrap content-start gap-2">
                            {r.highlights.map((h) => (
                                <li key={h} className="rounded-full bg-primary px-3 py-1 text-sm text-secondary ring-1 ring-secondary ring-inset">
                                    {h}
                                </li>
                            ))}
                        </ul>
                    )}
                    {r.hours && (
                        <dl className="flex flex-col gap-2 text-sm">
                            {r.hours.map((h) => (
                                <div key={h.label} className="flex justify-between gap-4 border-b border-secondary pb-2">
                                    <dt className="text-tertiary">{h.label}</dt>
                                    <dd className="font-medium text-primary">{h.value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>
            )}
            <AriaButton className={cx(darkPill, "mt-6")}>
                <Calendar className="size-4" aria-hidden="true" />
                Reserve a table
            </AriaButton>
        </section>
    );
};

const Reviews = ({ listing }: { listing: ClubListing }) => (
    <section id="reviews" className="scroll-mt-32">
        <SectionTitle>Reviews</SectionTitle>
        <div className="mb-6 flex items-center gap-3">
            <span className="text-display-sm text-primary font-semibold">
                {listing.rating.toFixed(1)}
            </span>
            <span>
                <Stars value={listing.rating} size="size-5" />
                <span className="block text-sm text-tertiary">{listing.reviewCount.toLocaleString()} reviews</span>
            </span>
        </div>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-6 @tablet:grid-cols-2">
            {listing.reviews.map((r) => (
                <li key={r.name} className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-full bg-success-secondary text-sm font-semibold text-success-primary" aria-hidden="true">
                            {r.name[0]}
                        </span>
                        <span className="min-w-0">
                            <span className="flex items-center gap-2 text-sm font-semibold text-primary">
                                {r.name}
                                {r.sample && <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-tertiary uppercase">Sample</span>}
                            </span>
                            {r.date && <span className="block text-xs text-tertiary">{r.date}</span>}
                        </span>
                    </div>
                    <Stars value={r.stars} />
                    <p className="text-sm text-secondary">{r.text}</p>
                </li>
            ))}
        </ul>
        <AriaButton className={cx(outlinePill, "mt-6")}>See all</AriaButton>
    </section>
);

const Details = ({ listing }: { listing: ClubListing }) => (
    <section id="details" className="scroll-mt-32">
        <SectionTitle sub={listing.galleryTitle}>Details</SectionTitle>
        <div className="grid grid-cols-4 gap-1.5 overflow-hidden rounded-2xl">
            {listing.photos.slice(3, 7).map((src) => (
                <img key={src} src={src} alt="" className="aspect-[4/3] w-full object-cover" />
            ))}
        </div>
        {listing.diningAreas && (
            <>
                <h3 className="mt-6 mb-3 text-md font-semibold text-primary">Dining areas</h3>
                <div className="flex flex-wrap gap-2">
                    {listing.diningAreas.map((d) => (
                        <span key={d} className="rounded-full bg-primary px-3 py-1 text-sm text-secondary ring-1 ring-secondary ring-inset">
                            {d}
                        </span>
                    ))}
                </div>
            </>
        )}
        <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 @tablet:grid-cols-2">
            {listing.details.map((d) => {
                const Icon = ICONS[d.icon];
                return (
                    <div key={d.label} className="flex gap-3">
                        <Icon className="mt-0.5 size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                        <div className="min-w-0">
                            <dt className="text-sm font-semibold text-primary">{d.label}</dt>
                            <dd className={cx("text-sm", d.link ? "text-brand-secondary" : "text-tertiary")}>{d.value}</dd>
                        </div>
                    </div>
                );
            })}
        </dl>
    </section>
);

const Faqs = ({ listing }: { listing: ClubListing }) => (
    <section id="faqs" className="scroll-mt-32">
        <SectionTitle>Frequently asked questions</SectionTitle>
        <div className="divide-y divide-secondary border-y border-secondary">
            {listing.faqs.map((f) => (
                <details key={f.q} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-md font-medium text-primary [&::-webkit-details-marker]:hidden">
                        {f.q}
                        <ChevronDown className="size-4 shrink-0 text-fg-quaternary transition duration-100 ease-linear group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="pb-4 text-sm text-tertiary">{f.a}</p>
                </details>
            ))}
        </div>
    </section>
);

/** Right rail: the booking widget, then hours, address and the club's extras. */
const Rail = ({ listing }: { listing: ClubListing }) => (
    <div className="flex flex-col gap-4">
        <BookingWidget club={listing.widget} layout="rail" checkoutHost="tenfore.golf" />
        <div className={cx(card, "flex flex-col gap-4 p-5 text-sm")}>
            <p className="flex items-center gap-2.5">
                <Clock className="size-4 shrink-0 text-fg-quaternary" aria-hidden="true" />
                <span className={cx("font-semibold", listing.status.open ? "text-success-primary" : "text-tertiary")}>{listing.status.open ? "Open" : "Closed"}</span>
                <span className="text-tertiary">— {listing.status.text}</span>
            </p>
            <p className="flex items-start gap-2.5 text-secondary">
                <MarkerPin01 className="mt-0.5 size-4 shrink-0 text-fg-quaternary" aria-hidden="true" />
                <span>
                    {listing.addressLines[0]}
                    <br />
                    {listing.addressLines[1]}{" "}
                    <a href="#details" className="inline-flex items-center gap-1 font-semibold text-brand-secondary hover:underline">
                        Get directions
                        <NavigationPointer01 className="size-3.5" aria-hidden="true" />
                    </a>
                </span>
            </p>
            <div className="flex flex-col gap-3 border-t border-secondary pt-4">
                {listing.extras.map((x) => (
                    <div key={x.title} className="flex items-center justify-between gap-3">
                        <span className="min-w-0">
                            <span className="block font-semibold text-primary">{x.title}</span>
                            <span className="block text-xs text-tertiary">{x.body}</span>
                        </span>
                        <AriaButton className={cx(outlinePill, "h-8 px-3.5")}>{x.cta}</AriaButton>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

/** Tab bar that jumps to each section inside the frame's scroll area and remembers the last one. */
const Tabs = ({ listing, scroller }: { listing: ClubListing; scroller: React.RefObject<HTMLDivElement | null> }) => {
    const [active, setActive] = useState<string>("overview");
    const tabs = useMemo(() => TABS.filter((t) => t.id !== "restaurant" || listing.restaurant), [listing.restaurant]);
    const go = (id: string) => {
        setActive(id);
        scroller.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    // Follow the reader: the active tab is the last section whose top has passed under the sticky bars.
    useEffect(() => {
        const page = scroller.current;
        const pane = page?.closest(".\\@container");
        if (!page || !pane) return;
        const onScroll = () => {
            const top = pane.getBoundingClientRect().top + 140;
            const current = tabs.filter((t) => (page.querySelector(`#${t.id}`)?.getBoundingClientRect().top ?? Infinity) <= top).pop();
            setActive(current?.id ?? "overview");
        };
        pane.addEventListener("scroll", onScroll, { passive: true });
        return () => pane.removeEventListener("scroll", onScroll);
    }, [scroller, tabs]);
    return (
        <nav aria-label="Club sections" className="scrollbar-hide sticky top-16 z-20 -mx-4 flex gap-6 overflow-x-auto border-b border-secondary bg-secondary px-4 @tablet:mx-0 @tablet:px-0">
            {tabs.map((t) => (
                <AriaButton
                    key={t.id}
                    onPress={() => go(t.id)}
                    aria-current={active === t.id ? "true" : undefined}
                    className={cx("-mb-px shrink-0 cursor-pointer border-b-2 py-3.5 text-sm font-medium transition duration-100 ease-linear", focusRing, active === t.id ? "border-fg-success-primary text-primary" : "border-transparent text-tertiary hover:text-secondary")}
                >
                    {t.label}
                </AriaButton>
            ))}
        </nav>
    );
};

export interface ListingScreenProps {
    listing: ClubListing;
    width?: WebWidth;
    height?: number;
}

/** A club's listing page on the TenFore marketplace, with the booking widget in the right rail. */
export const ListingScreen = ({ listing, width = "desktop", height }: ListingScreenProps) => {
    const body = useRef<HTMLDivElement>(null);
    return (
        <WebFrame width={width} height={height} url={`tenfore.golf/clubs/${listing.slug}`}>
            <div ref={body} className="min-h-full bg-secondary">
                <TopBar />
                <main className="mx-auto max-w-[1200px] px-4 @tablet:px-6">
                    <TitleBlock listing={listing} />
                    <Mosaic listing={listing} />
                    <div className="mt-8 grid grid-cols-1 gap-10 @desktop:grid-cols-[minmax(0,1fr)_380px] @desktop:gap-12">
                        {/* On phones and tablets the widget comes first, right under the photos. */}
                        <aside className="@desktop:order-2">
                            <div className="@desktop:sticky @desktop:top-20">
                                <Rail listing={listing} />
                            </div>
                        </aside>
                        <div className="flex min-w-0 flex-col gap-14 @desktop:order-1">
                            <Tabs listing={listing} scroller={body} />
                            <Overview listing={listing} />
                            <Course listing={listing} />
                            <Events listing={listing} />
                            {listing.restaurant && <Restaurant listing={listing} />}
                            <Reviews listing={listing} />
                            <Details listing={listing} />
                            <Faqs listing={listing} />
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        </WebFrame>
    );
};
