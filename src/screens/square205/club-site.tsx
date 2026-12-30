import { useMemo, useState, type FC } from "react";
import { ArrowRight, Bell01, Calendar, Check, CheckCircle, ChevronDown, MarkerPin01, Phone, User01, XClose } from "@untitledui/icons";
import { UNSAFE_PortalProvider } from "react-aria";
import {
    Button as AriaButton,
    Dialog as AriaDialog,
    DialogTrigger as AriaDialogTrigger,
    Input as AriaInput,
    Label as AriaLabel,
    ListBox as AriaListBox,
    ListBoxItem as AriaListBoxItem,
    Modal as AriaModal,
    ModalOverlay as AriaModalOverlay,
    Popover as AriaPopover,
    Select as AriaSelect,
    SelectValue as AriaSelectValue,
    TextField as AriaTextField,
} from "react-aria-components";
import { TfLogo } from "@/components/foundations/logos";
import { WebFrame, type WebWidth } from "@/components/web/web-frame";
import { useWebRouter, WebRouterProvider } from "@/components/web/web-router";
import { courseById, currency } from "@/data/crane";
import { clubOrg, type ClubSite } from "@/data/square205";
import type { WidgetClub } from "@/data/square205-listings";
import { CartProvider, type CartLine } from "@/screens/web/cart-store";
import { closureFor, DAYS, fmtDay, fromPrice, PERIODS, TODAY_ID, teeTimesFor } from "@/screens/web/tee-times/tee-times-data";
import { MonthCalendar } from "@/screens/web/tee-times/tee-times-ui";
import { CraneWebRoutes } from "@/screens/web/web-app";
import { WebChromeProvider, WebSessionProvider } from "@/screens/web/web-shell";
import { cx } from "@/utils/cx";
import { clubRoutes } from "./site-pages";
import { ClubSiteProvider, ClubSurface, SiteFooter, SiteHeader } from "./site-kit";

/** Address bar follows the router, so every click shows the club's real URL (one domain, no booking subdomain). */
const ClubFrame = ({ club, width, height, children }: { club: ClubSite; width: WebWidth; height?: number; children: React.ReactNode }) => {
    const { path } = useWebRouter();
    return (
        <WebFrame width={width} height={height} url={`${club.host}${path === "/" ? "" : path}`}>
            {children}
        </WebFrame>
    );
};

export interface ClubSiteScreenProps {
    club: ClubSite;
    /** Starting page, e.g. "/", "/rates" or a Crane Web path like "/tee-times". */
    path?: string;
    width?: WebWidth;
    height?: number;
    signedIn?: boolean;
    /** Starting course (multi-course clubs). Defaults to the club's first course. */
    courseId?: string;
    cart?: CartLine[];
}

/**
 * A whole club website in a browser frame: the club's own pages (Home, Play, Rates, Practice, Events,
 * Dine, Visit) plus every Crane Web page (tee times, checkout, shop, account) inside the club's header,
 * footer and colours. Every link works.
 */
export const ClubSiteScreen = ({ club, path = "/", width = "desktop", height, signedIn = false, courseId, cart = [] }: ClubSiteScreenProps) => {
    const org = useMemo(() => clubOrg(club), [club]);
    const routes = useMemo(() => clubRoutes(club), [club]);
    const chrome = useMemo(() => ({ header: <SiteHeader />, footer: <SiteFooter /> }), []);
    return (
        <div className="p-6">
            <ClubSurface club={club}>
                <WebRouterProvider initialPath={path}>
                    <WebSessionProvider signedIn={signedIn} org={org} courseId={courseId ?? club.courseIds[0]} punchCards={[]} activityReservations={[]}>
                        <CartProvider initial={cart}>
                            <ClubSiteProvider club={club}>
                                <WebChromeProvider chrome={chrome}>
                                    <ClubFrame club={club} width={width} height={height}>
                                        <CraneWebRoutes routes={routes} />
                                    </ClubFrame>
                                </WebChromeProvider>
                            </ClubSiteProvider>
                        </CartProvider>
                    </WebSessionProvider>
                </WebRouterProvider>
            </ClubSurface>
        </div>
    );
};

/* ------------------------------------------------------------------ */
/* Drop-in booking widget (clubs that keep their own website)         */
/* ------------------------------------------------------------------ */

/**
 * For a club that keeps its current website: one script tag puts live tee times on any page. Picking a
 * time opens checkout on the club's booking address (same account, same cart, same colours). Shown here
 * on its own; the snippet in the story's docs is what the club pastes in.
 */
/** A filled dropdown field in the widget: icon · value · chevron (Course, Guests, Date). */
const widgetField = "s205-round flex h-12 w-full min-w-0 cursor-pointer items-center gap-3 bg-secondary px-4 text-left text-md text-primary outline-none transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:ring-4 focus-visible:ring-brand-300/60";
const widgetPopover = "s205-card overflow-hidden bg-primary shadow-xl ring-1 ring-secondary_alt entering:animate-in entering:fade-in";
const widgetOption = "flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2.5 text-md text-primary outline-none focus:bg-primary_hover selected:bg-active selected:font-semibold";

const FieldValue = ({ icon: Icon, children, open }: { icon: FC<{ className?: string }>; children: React.ReactNode; open?: boolean }) => (
    <>
        <Icon className="size-5 shrink-0 text-fg-secondary" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{children}</span>
        <ChevronDown className={cx("size-4 shrink-0 text-fg-quaternary transition duration-100 ease-linear", open && "rotate-180")} aria-hidden="true" />
    </>
);

/** One cell of the segmented bar: a small caption over the value (Guests / Date / Time). */
const widgetSegment = "flex h-16 w-full min-w-0 cursor-pointer items-center gap-3 bg-primary px-5 text-left outline-none transition duration-100 ease-linear hover:bg-primary_hover focus-visible:bg-primary_hover";

const SegmentValue = ({ caption, children, open }: { caption: string; children: React.ReactNode; open?: boolean }) => (
    <>
        <span className="min-w-0 flex-1">
            <span className="block text-xs text-tertiary">{caption}</span>
            <span className="block truncate text-md font-semibold text-primary">{children}</span>
        </span>
        <ChevronDown className={cx("size-4 shrink-0 text-fg-quaternary transition duration-100 ease-linear", open && "rotate-180")} aria-hidden="true" />
    </>
);

/** Select built from the widget field: a listbox of options with a check on the selected one. */
const WidgetSelect = ({
    label,
    icon,
    value,
    onChange,
    options,
    className,
    variant = "filled",
}: {
    label: string;
    icon: FC<{ className?: string }>;
    value: string;
    onChange: (v: string) => void;
    options: { id: string; label: string; detail?: string }[];
    className?: string;
    /** filled: a field on its own · segment: a captioned cell inside the segmented bar. */
    variant?: "filled" | "segment";
}) => (
    <AriaSelect aria-label={label} selectedKey={value} onSelectionChange={(k) => k != null && onChange(String(k))} className={cx("min-w-0", className)}>
        {({ isOpen }) => (
            <>
                <AriaButton className={variant === "segment" ? widgetSegment : widgetField}>
                    {/* Only the option's label in the field; its detail line stays in the list. */}
                    {variant === "segment" ? (
                        <SegmentValue caption={label} open={isOpen}>
                            <AriaSelectValue>{({ selectedText }) => selectedText}</AriaSelectValue>
                        </SegmentValue>
                    ) : (
                        <FieldValue icon={icon} open={isOpen}>
                            <AriaSelectValue>{({ selectedText }) => selectedText}</AriaSelectValue>
                        </FieldValue>
                    )}
                </AriaButton>
                <AriaPopover className={cx(widgetPopover, "min-w-(--trigger-width)")}>
                    <AriaListBox items={options} className="max-h-72 overflow-y-auto p-1.5 outline-none">
                        {(o) => (
                            <AriaListBoxItem id={o.id} textValue={o.label} className={widgetOption}>
                                {({ isSelected }) => (
                                    <>
                                        <span className="min-w-0">
                                            <span className="block truncate">{o.label}</span>
                                            {o.detail && <span className="block truncate text-sm font-normal text-tertiary">{o.detail}</span>}
                                        </span>
                                        {isSelected && <Check className="size-4 shrink-0 text-fg-brand-primary" aria-hidden="true" />}
                                    </>
                                )}
                            </AriaListBoxItem>
                        )}
                    </AriaListBox>
                </AriaPopover>
            </>
        )}
    </AriaSelect>
);

const dateValue = (id: string) => (id === TODAY_ID ? "Today" : fmtDay(id, { weekday: "short", month: "short", day: "numeric" }));
const guestsLabel = (n: number) => `${n} ${n === 1 ? "guest" : "guests"}`;
const WINDOWS = ["Any time", "Morning", "Afternoon", "Twilight"] as const;

/**
 * Option B: a drop-in widget for clubs that keep their own website. Course (multi-course clubs),
 * Guests and Date are dropdowns; Date opens a month calendar where only the 7 bookable days can be
 * picked. The last tile is Notify me: a text alert when a time opens. Continue opens checkout on the
 * club's own domain.
 *
 * Six layouts share the same parts:
 *   card    400px, club-colour header, week strip (a sidebar or a column on a club page)
 *   rail    the card without its header, filling its column (a listing page's sidebar)
 *   bar     960px, fields in a row, week strip, one long row of times
 *   split   960px, the month calendar open on the left, times for that day on the right
 *   filter  960px, one Guests · Date · Time bar, times grouped by time of day
 *   overlay 640px dialog over the club's page: bar, week, times, then the club's address and phone
 */
export type WidgetLayout = "card" | "rail" | "bar" | "split" | "filter" | "overlay";

export interface BookingWidgetProps {
    club: WidgetClub;
    layout?: WidgetLayout;
    /** Where Continue opens checkout. Defaults to the club's own domain. */
    checkoutHost?: string;
    /** Overlay: the club's own booking notes, shown under "Need to know". */
    note?: string;
    /** Overlay: closes the dialog (shows the close button). */
    onClose?: () => void;
}

const WIDGET_WIDTH: Record<WidgetLayout, string> = {
    card: "w-[400px] shadow-xl",
    rail: "w-full shadow-sm",
    bar: "w-[960px] shadow-xl",
    split: "w-[960px] shadow-xl",
    filter: "w-[960px] shadow-xl",
    overlay: "flex max-h-full w-[640px] flex-col shadow-2xl",
};

export const BookingWidget = ({ club, layout = "card", checkoutHost = club.host, note, onClose }: BookingWidgetProps) => {
    const [courseId, setCourseId] = useState(club.courseIds[0]);
    const [date, setDate] = useState(TODAY_ID);
    const [players, setPlayers] = useState(2);
    const [picked, setPicked] = useState<string | null>(null);
    const [calendarOpen, setCalendarOpen] = useState(false);
    const [notify, setNotify] = useState<"off" | "form" | "done">("off");
    const [slot, setSlot] = useState<(typeof WINDOWS)[number]>("Any time");
    const [phone, setPhone] = useState("");
    const [portal, setPortal] = useState<HTMLDivElement | null>(null);
    const course = courseById(courseId);
    const times = useMemo(() => teeTimesFor(course, date).filter((t) => t.spots >= players && (date !== TODAY_ID || t.minutes >= 9 * 60)), [course, date, players]);
    const time = times.find((t) => t.id === picked);
    const narrow = layout === "card" || layout === "rail";
    const rail = layout === "rail";
    const segmented = layout === "filter" || layout === "overlay";
    const multi = club.courseIds.length > 1;
    /** Any change to the search clears the picked time and closes Notify me. */
    const reset = () => (setPicked(null), setNotify("off"));
    const pickDate = (id: string) => (setDate(id), reset());
    const tile = "s205-box flex w-full flex-col items-center justify-center py-2 ring-1 ring-inset transition duration-100 ease-linear outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60";
    const phoneOk = phone.replace(/\D/g, "").length >= 10;
    const longDate = fmtDay(date, { weekday: "long", month: "long", day: "numeric" });
    const when = `${fmtDay(date, { weekday: "short", month: "short", day: "numeric" })} · ${guestsLabel(players)}`;
    const variant = segmented ? "segment" : "filled";

    /* ---------- fields ---------- */
    const courseSelect = multi && (
        <WidgetSelect
            label="Course"
            icon={MarkerPin01}
            value={courseId}
            onChange={(id) => (setCourseId(id), reset())}
            options={club.courseIds.map((id) => ({ id, label: courseById(id).name, detail: `${courseById(id).holes} holes` }))}
            variant={layout === "filter" ? "segment" : "filled"}
            className={narrow || layout === "overlay" ? "col-span-full" : layout === "filter" ? "flex-[1.5]" : undefined}
        />
    );
    const guestsSelect = (
        <WidgetSelect
            label="Guests"
            icon={User01}
            value={String(players)}
            onChange={(v) => (setPlayers(Number(v)), reset())}
            options={[1, 2, 3, 4].map((n) => ({ id: String(n), label: guestsLabel(n) }))}
            variant={variant}
            className={segmented ? "flex-1" : undefined}
        />
    );
    const calendar = (onPick?: () => void) => (
        <>
            <MonthCalendar value={date} onChange={(id) => (pickDate(id), onPick?.())} priceFor={(id) => fromPrice(course, id)} />
            <p className="mt-3 text-center text-xs text-tertiary">Tee times open 7 days ahead.</p>
        </>
    );
    const dateSelect = (
        <AriaDialogTrigger isOpen={calendarOpen} onOpenChange={setCalendarOpen}>
            <AriaButton aria-label={`Date, ${longDate}`} className={segmented ? cx(widgetSegment, "flex-1") : widgetField}>
                {segmented ? (
                    <SegmentValue caption="Date" open={calendarOpen}>
                        {dateValue(date)}
                    </SegmentValue>
                ) : (
                    <FieldValue icon={Calendar} open={calendarOpen}>
                        {dateValue(date)}
                    </FieldValue>
                )}
            </AriaButton>
            <AriaPopover placement={segmented ? "bottom" : "bottom end"} className={cx(widgetPopover, "w-[340px] p-4")}>
                <AriaDialog aria-label="Choose a date" className="outline-none">
                    {calendar(() => setCalendarOpen(false))}
                </AriaDialog>
            </AriaPopover>
        </AriaDialogTrigger>
    );
    const timeSelect = (
        <WidgetSelect
            label="Time"
            icon={Calendar}
            value={slot}
            onChange={(v) => (setSlot(v as (typeof WINDOWS)[number]), setPicked(null))}
            options={WINDOWS.map((w) => ({ id: w, label: w, detail: PERIODS.find((p) => p.label === w)?.range }))}
            variant="segment"
            className="flex-1"
        />
    );
    /** One bar, three (or four) labelled dropdowns, divided by hairlines. */
    const segmentBar = (
        <div className="s205-round flex divide-x divide-secondary overflow-hidden border border-primary">
            {layout === "filter" && courseSelect}
            {guestsSelect}
            {dateSelect}
            {timeSelect}
        </div>
    );

    /* ---------- the bookable week, always exposed ---------- */
    const week = (
        <div className="grid grid-cols-7 gap-1.5" role="radiogroup" aria-label="This week">
            {DAYS.map((d, i) => {
                const on = d.id === date;
                return (
                    <AriaButton
                        key={d.id}
                        aria-pressed={on}
                        aria-label={fmtDay(d.id, { weekday: "long", month: "long", day: "numeric" })}
                        onPress={() => pickDate(d.id)}
                        className={cx(tile, "h-14 gap-0.5 py-0", on ? "bg-brand-solid text-white ring-transparent" : "bg-primary text-primary ring-secondary hover:ring-primary")}
                    >
                        <span className={cx("text-[11px] font-medium", on ? "text-white/80" : "text-tertiary")}>{i === 0 ? "Today" : fmtDay(d.id, { weekday: "short" })}</span>
                        <span className="text-md font-semibold tabular-nums">{fmtDay(d.id, { day: "numeric" })}</span>
                    </AriaButton>
                );
            })}
        </div>
    );

    /* ---------- times ---------- */
    const timeTile = (t: (typeof times)[number]) => (
        <li key={t.id}>
            <AriaButton aria-pressed={t.id === picked} onPress={() => setPicked(t.id)} className={cx(tile, t.id === picked ? "bg-brand-solid text-white ring-transparent" : "bg-primary ring-primary hover:ring-brand")}>
                <span className="text-sm font-semibold">{t.time}</span>
                <span className={cx("text-xs", t.id === picked ? "text-white/80" : "text-tertiary")}>
                    {t.holes}h · {currency(t.price).replace(".00", "")}
                </span>
            </AriaButton>
        </li>
    );
    const notifyTile = (className?: string) => (
        <AriaButton onPress={() => setNotify("form")} className={cx(tile, "h-full min-h-[52px] flex-row gap-1.5 bg-primary text-sm font-semibold text-secondary ring-primary hover:bg-primary_hover", className)}>
            <Bell01 className="size-4 shrink-0 text-fg-quaternary" aria-hidden="true" />
            Notify me
        </AriaButton>
    );
    const empty = <p className="s205-box bg-secondary px-4 py-4 text-sm text-tertiary">{closureFor(course, date)?.title ?? "No open times for this many guests."} Pick another day, or get a text if one opens.</p>;
    /** One grid of times with Notify me as the last tile. */
    const timeGrid = (cols: string, max: number) => (
        <>
            {times.length === 0 && empty}
            <ul className={cx("grid gap-2", cols)}>
                {times.slice(0, max).map(timeTile)}
                <li className={cx(times.length === 0 && "col-span-full")}>{notifyTile()}</li>
            </ul>
        </>
    );
    /** Times under Morning / Afternoon / Twilight headings; the Time dropdown narrows it to one. */
    const groups = PERIODS.filter((p) => slot === "Any time" || p.label === slot).map((p) => ({ ...p, times: times.filter((t) => t.period === p.id) }));
    const timeGroups = (
        <div className="flex flex-col gap-4">
            {groups.every((g) => g.times.length === 0) && empty}
            {groups
                .filter((g) => g.times.length > 0)
                .map((g) => (
                    <div key={g.id} className="flex flex-col gap-2">
                        <p className="flex items-baseline gap-2 text-sm font-semibold text-primary">
                            {g.label}
                            <span className="font-normal text-tertiary">
                                {g.range} · {g.times.length} open
                            </span>
                        </p>
                        <ul className="grid grid-cols-6 gap-2">{g.times.slice(0, slot === "Any time" ? 6 : 18).map(timeTile)}</ul>
                    </div>
                ))}
        </div>
    );
    const continueButton = (className?: string) => (
        <AriaButton
            isDisabled={!time}
            className={cx("s205-round flex h-12 items-center justify-center gap-2 bg-brand-solid px-6 text-md font-semibold text-white transition duration-100 ease-linear hover:bg-brand-solid_hover disabled:cursor-not-allowed disabled:opacity-50", className)}
        >
            {time ? `Continue · ${time.time} · ${guestsLabel(players)}` : "Pick a time"}
            {time && <ArrowRight className="size-5" aria-hidden="true" />}
        </AriaButton>
    );
    const checkoutNote = time && <p className="-mt-2 text-center text-xs text-tertiary">Opens checkout at {checkoutHost}/tee-times/checkout</p>;

    /* ---------- Notify me ---------- */
    const notifyPanel =
        notify === "form" ? (
            <div className="s205-box flex flex-col gap-4 p-4 ring-1 ring-secondary ring-inset">
                <div className="flex items-start gap-3">
                    <Bell01 className="mt-0.5 size-5 shrink-0 text-fg-brand-secondary" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                        <p className="text-md font-semibold text-primary">Get a text when a time opens</p>
                        <p className="text-sm text-tertiary">
                            {course.shortName} · {when}
                        </p>
                    </div>
                    <AriaButton aria-label="Close" onPress={() => setNotify("off")} className="-m-1 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-fg-quaternary outline-none hover:bg-primary_hover focus-visible:ring-4 focus-visible:ring-brand-300/60">
                        <XClose className="size-4" aria-hidden="true" />
                    </AriaButton>
                </div>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Time of day">
                    {WINDOWS.map((w) => (
                        <AriaButton
                            key={w}
                            aria-pressed={w === slot}
                            onPress={() => setSlot(w)}
                            className={cx("s205-round h-9 px-3 text-sm font-semibold ring-1 ring-inset transition duration-100 ease-linear outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60", w === slot ? "bg-brand-solid text-white ring-transparent" : "bg-primary text-secondary ring-primary hover:bg-primary_hover")}
                        >
                            {w}
                        </AriaButton>
                    ))}
                </div>
                <div className={cx("flex flex-col gap-4", !narrow && "flex-row items-end")}>
                    <AriaTextField type="tel" value={phone} onChange={setPhone} className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <AriaLabel className="text-sm font-medium text-secondary">Mobile number</AriaLabel>
                        <AriaInput placeholder="(555) 555-0123" className="s205-round h-11 w-full bg-primary px-4 text-md text-primary ring-1 ring-primary ring-inset outline-none placeholder:text-placeholder focus:ring-2 focus:ring-brand" />
                    </AriaTextField>
                    <AriaButton
                        isDisabled={!phoneOk}
                        onPress={() => setNotify("done")}
                        className={cx("s205-round flex h-11 items-center justify-center bg-brand-solid px-6 text-md font-semibold text-white transition duration-100 ease-linear hover:bg-brand-solid_hover disabled:cursor-not-allowed disabled:opacity-50", !narrow && "w-56")}
                    >
                        Turn on alert
                    </AriaButton>
                </div>
                <p className="-mt-1 text-center text-xs text-tertiary">One text per opening. Reply STOP to cancel.</p>
            </div>
        ) : (
            <div className="s205-box flex flex-col items-center gap-2 bg-secondary px-4 py-6 text-center">
                <CheckCircle className="size-8 text-fg-success-primary" aria-hidden="true" />
                <p className="text-md font-semibold text-primary">You're on the list</p>
                <p className="text-sm text-tertiary">
                    We'll text {phone} if a{slot === "Any time" ? "" : ` ${slot.toLowerCase()}`} tee time opens at {course.shortName} on {fmtDay(date, { weekday: "long", month: "short", day: "numeric" })} for {guestsLabel(players)}.
                </p>
                <AriaButton onPress={() => setNotify("off")} className="mt-1 cursor-pointer text-sm font-semibold text-brand-secondary outline-none hover:underline focus-visible:ring-4 focus-visible:ring-brand-300/60">
                    Back to tee times
                </AriaButton>
            </div>
        );

    const powered = (
        <p className="flex items-center justify-center gap-1.5 text-xs text-tertiary">
            Powered by <TfLogo height={14} />
        </p>
    );
    const heading = <p className="text-md font-semibold text-primary">Select a time</p>;

    /* ---------- layouts ---------- */
    let body: React.ReactNode;
    if (layout === "split") {
        body = (
            <div className="grid grid-cols-[340px_1fr]">
                <div className="border-r border-secondary p-5">
                    <p className="mb-3 text-sm font-medium text-secondary">Date</p>
                    {calendar()}
                </div>
                <div className="flex flex-col gap-4 p-5">
                    <div className={cx("grid gap-2", multi ? "grid-cols-[1.5fr_1fr]" : "grid-cols-1")}>
                        {courseSelect}
                        {guestsSelect}
                    </div>
                    {notify === "off" ? (
                        <>
                            <div className="flex flex-col gap-2.5">
                                <p className="flex items-baseline justify-between gap-3 text-md font-semibold text-primary">
                                    {longDate}
                                    <span className="text-sm font-normal text-tertiary">{times.length} open</span>
                                </p>
                                {timeGrid("grid-cols-4", 11)}
                            </div>
                            {continueButton("mt-auto")}
                            {checkoutNote}
                        </>
                    ) : (
                        notifyPanel
                    )}
                    {powered}
                </div>
            </div>
        );
    } else if (layout === "filter") {
        body = (
            <div className="flex flex-col gap-5 p-5">
                {segmentBar}
                {notify === "off" ? (
                    <>
                        {timeGroups}
                        <div className="flex items-center justify-between gap-4 border-t border-secondary pt-4">
                            <div className="w-40">{notifyTile("h-12")}</div>
                            <div className="flex items-center gap-4">
                                {time && <p className="text-xs text-tertiary">Opens checkout at {checkoutHost}/tee-times/checkout</p>}
                                {continueButton("min-w-64")}
                            </div>
                        </div>
                    </>
                ) : (
                    notifyPanel
                )}
                {powered}
            </div>
        );
    } else if (layout === "overlay") {
        body = (
            <div className="flex min-h-0 flex-col gap-4 overflow-y-auto p-6 *:shrink-0">
                {note && (
                    <div>
                        <p className="text-sm font-semibold text-primary">Need to know</p>
                        <p className="mt-0.5 text-sm text-tertiary">{note}</p>
                    </div>
                )}
                {courseSelect}
                {segmentBar}
                {week}
                {notify === "off" ? (
                    <>
                        <div className="flex flex-col gap-2.5">
                            <p className="text-md font-semibold text-primary">{slot === "Any time" ? longDate : `${slot} · ${longDate}`}</p>
                            {(() => {
                                const shown = slot === "Any time" ? times : times.filter((t) => PERIODS.find((p) => p.id === t.period)?.label === slot);
                                return (
                                    <>
                                        {shown.length === 0 && empty}
                                        <ul className="grid grid-cols-3 gap-2">
                                            {shown.slice(0, 8).map(timeTile)}
                                            <li className={cx(shown.length === 0 && "col-span-full")}>{notifyTile()}</li>
                                        </ul>
                                    </>
                                );
                            })()}
                        </div>
                        {continueButton()}
                        {checkoutNote}
                    </>
                ) : (
                    notifyPanel
                )}
                {(club.address || club.phone) && (
                    <div className="s205-box ring-1 ring-secondary ring-inset">
                        <div className="px-4 py-3">
                            <p className="text-md font-semibold text-primary">{club.name}</p>
                            {club.address && <p className="text-sm text-tertiary">{club.address}</p>}
                        </div>
                        {club.address && (
                            <p className="flex items-center gap-3 border-t border-secondary px-4 py-3 text-sm font-semibold text-brand-secondary">
                                <MarkerPin01 className="size-4 shrink-0" aria-hidden="true" />
                                Directions
                            </p>
                        )}
                        {club.phone && (
                            <p className="flex items-center gap-3 border-t border-secondary px-4 py-3 text-sm font-semibold text-brand-secondary">
                                <Phone className="size-4 shrink-0" aria-hidden="true" />
                                {club.phone}
                            </p>
                        )}
                    </div>
                )}
                {powered}
            </div>
        );
    } else {
        body = (
            <div className="flex flex-col gap-4 p-5">
                {/* Course (multi-course only) · Guests · Date */}
                <div className={cx("grid gap-2", narrow ? "grid-cols-2" : multi ? "grid-cols-[1.4fr_1fr_1fr]" : "grid-cols-2")}>
                    {courseSelect}
                    {guestsSelect}
                    {dateSelect}
                </div>
                {week}
                {notify === "off" ? (
                    <>
                        <div className="flex flex-col gap-2.5">
                            {heading}
                            {timeGrid(narrow ? "grid-cols-3" : "grid-cols-8", narrow ? 8 : 15)}
                        </div>
                        {continueButton()}
                        {checkoutNote}
                    </>
                ) : (
                    notifyPanel
                )}
                {/* On the TenFore marketplace the page already says who runs booking. */}
                {!rail && powered}
            </div>
        );
    }

    return (
        <ClubSurface club={club}>
            {/* Popovers portal in here so they keep the club's colours and type. */}
            <div ref={setPortal} className={cx("crane-web font-body s205-card relative overflow-hidden bg-primary text-primary ring-1 ring-secondary", WIDGET_WIDTH[layout])}>
                {portal && (
                    <UNSAFE_PortalProvider getContainer={() => portal}>
                        {rail ? (
                            <p className="px-5 pt-5 text-center text-lg font-semibold text-primary">Book a tee time</p>
                        ) : (
                            <div className="flex shrink-0 items-center gap-3 bg-brand-solid px-5 py-4 text-white">
                                <p className="flex-1 text-md font-semibold">Book a tee time</p>
                                <img src={club.logo.onDark} alt={club.name} className="h-7 w-auto" />
                                {onClose && (
                                    <AriaButton aria-label="Close" onPress={onClose} className="-my-1 -mr-2 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-white outline-none hover:bg-white/15 focus-visible:ring-4 focus-visible:ring-white/50">
                                        <XClose className="size-5" aria-hidden="true" />
                                    </AriaButton>
                                )}
                            </div>
                        )}
                        {body}
                    </UNSAFE_PortalProvider>
                )}
            </div>
        </ClubSurface>
    );
};

/* ------------------------------------------------------------------ */
/* Overlay: the widget as a dialog over the club's own page           */
/* ------------------------------------------------------------------ */

export interface BookingOverlayDemoProps {
    club: WidgetClub;
    /** A picture of the club's current website, shown behind the dialog. */
    backdrop: string;
    note?: string;
    /** Start with the dialog open (default) or with only the launcher button showing. */
    defaultOpen?: boolean;
}

/**
 * The overlay version, shown on a picture of the club's current website. The script adds one
 * "Book a tee time" button to the page; pressing it opens the widget as a dialog, so the golfer books
 * without leaving the page they were on. Close it and the page is untouched.
 */
export const BookingOverlayDemo = ({ club, backdrop, note, defaultOpen = true }: BookingOverlayDemoProps) => {
    const [open, setOpen] = useState(defaultOpen);
    const [stage, setStage] = useState<HTMLDivElement | null>(null);
    return (
        <div ref={setStage} className="relative isolate h-[820px] w-[1200px] overflow-hidden rounded-xl bg-secondary shadow-xl ring-1 ring-secondary" style={{ transform: "translateZ(0)" }}>
            <img src={backdrop} alt={`${club.name}'s current website`} className="absolute inset-0 size-full object-cover object-top" />
            {/* The one thing the script adds to the page. */}
            <ClubSurface club={club}>
                <AriaButton onPress={() => setOpen(true)} className="crane-web font-body s205-round absolute right-6 bottom-6 flex h-14 cursor-pointer items-center gap-2 bg-brand-solid px-6 text-md font-semibold text-white shadow-xl outline-none transition duration-100 ease-linear hover:bg-brand-solid_hover focus-visible:ring-4 focus-visible:ring-white/70">
                    <Calendar className="size-5" aria-hidden="true" />
                    Book a tee time
                </AriaButton>
            </ClubSurface>
            {stage && (
                <UNSAFE_PortalProvider getContainer={() => stage}>
                    <AriaModalOverlay isOpen={open} onOpenChange={setOpen} isDismissable className="absolute inset-0 z-40 flex items-center justify-center bg-overlay/60 p-8 entering:animate-in entering:fade-in">
                        <AriaModal className="flex max-h-full outline-none">
                            <AriaDialog aria-label={`Book a tee time at ${club.name}`} className="flex max-h-full outline-none">
                                <BookingWidget club={club} layout="overlay" note={note} onClose={() => setOpen(false)} />
                            </AriaDialog>
                        </AriaModal>
                    </AriaModalOverlay>
                </UNSAFE_PortalProvider>
            )}
        </div>
    );
};
