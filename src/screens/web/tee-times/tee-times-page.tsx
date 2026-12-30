import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Calendar, CalendarCheck01, Flag01, Monitor01, SearchMd, Users01 } from "@untitledui/icons";
import { SIM_BAYS } from "@/screens/web/events/events-data";
import { cx } from "@/utils/cx";
import { Button } from "@/components/base/button";
import { WebCoursePicker } from "@/components/web/web-course-picker";
import { useWebFrame } from "@/components/web/web-frame";
import { PageHeader, Panel, WebPage } from "@/components/web/web-layout";
import { useWebRouter, WebLink } from "@/components/web/web-router";
import { COURSES } from "@/data/crane";
import { CourseLogo } from "@/screens/chrome/course-logo";
import { useWebSession, WebShell } from "../web-shell";
import {
    CLOSED_DAY,
    PERIODS,
    TODAY_ID,
    WINDOW_DAYS,
    bookableDays,
    bookingWindow,
    checkoutPath,
    lastBookableDay,
    closureFor,
    clubLayout,
    dayType,
    fmtDay,
    fromPrice,
    isBookable,
    playersLabel,
    queryOf,
    teeTimesFor,
    type Period,
    type WebTeeTime,
} from "./tee-times-data";
import { RoundPunchNote } from "./round-punch-note";
import { ChipGroup, CourseAnnouncement, MembershipAd, MenuRow, MonthCalendar, SelectorCell, TeeTimeTile, WebDateStrip, focusRing, webBtn } from "./tee-times-ui";

export interface TeeTimesPageProps {
    /** Start on this date (ISO). Defaults to `?d=` in the URL, then today. */
    date?: string;
    players?: number;
    /** Fox "Dismissible Banner" — a course announcement above the sheet. */
    banner?: boolean;
    /** Fox "18 Holes + Membership Ads" — a dismissible membership ad. */
    membershipAd?: boolean;
    /** Live CraneWeb's "No Golf Course Selected" state (first visit, no home course). */
    noCourse?: boolean;
}

type HolesFilter = "any" | "18" | "9";
type PeriodFilter = "all" | Period;

/**
 * Tee Times — ports Fox "Global Nav / Tee Times / 18 Holes (Sagamore)": the Course · Date ·
 * Players · Holes selector bar over a 4-column grid of tee times (2 on tablet, the app's
 * one-per-row list on mobile web). Adds the app's date strip and FULL / few-spots states,
 * Morning / Afternoon / Twilight grouping, and the multi-course split label from
 * "3 Courses (Kettle Hills)" for clubs with several nines.
 */
/**
 * The search bar's band. On desktop it sticks right under the site header (Crane Web's is 118px tall;
 * a club site sets `--web-sticky-top` to its own header height), and once it's stuck the sheet fades
 * out beneath it instead of being cut off.
 */
const StickyBand = ({ children }: { children: ReactNode }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [stuck, setStuck] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const scroller = el.closest<HTMLElement>(".\\@container");
        const target: HTMLElement | Window = scroller ?? window;
        const check = () => {
            const style = getComputedStyle(el);
            const scrolled = scroller ? scroller.scrollTop : window.scrollY;
            if (style.position !== "sticky" || scrolled <= 0) return setStuck(false);
            const rect = el.getBoundingClientRect();
            /* The frame can be scaled to fit, so compare in the frame's own pixels. */
            const scale = el.offsetWidth ? rect.width / el.offsetWidth : 1;
            const top = (rect.top - (scroller?.getBoundingClientRect().top ?? 0)) / scale;
            setStuck(top <= parseFloat(style.top) + 1);
        };
        check();
        target.addEventListener("scroll", check, { passive: true });
        return () => target.removeEventListener("scroll", check);
    }, []);
    return (
        <div ref={ref} className="relative z-20 -mx-4 mt-4 bg-secondary px-4 py-2 @tablet:mx-0 @tablet:mt-6 @tablet:px-0 @desktop:sticky @desktop:top-[var(--web-sticky-top,118px)]">
            {children}
            <div
                aria-hidden="true"
                className={cx("pointer-events-none absolute inset-x-0 top-full h-10 bg-secondary [mask-image:linear-gradient(to_bottom,black,transparent)] transition duration-100 ease-linear", stuck ? "opacity-100" : "opacity-0")}
            />
        </div>
    );
};

export const TeeTimesPage = ({ date: dateProp, players: playersProp, banner, membershipAd, noCourse: noCourseProp }: TeeTimesPageProps) => {
    const { course, setCourse } = useWebSession();
    const { path, navigate } = useWebRouter();
    const { scrollToTop } = useWebFrame();
    const q = queryOf(path);
    const qd = q.get("d");

    const [noCourse, setNoCourse] = useState(!!noCourseProp);
    const [picker, setPicker] = useState(false);
    const [date, setDate] = useState(() => dateProp ?? (qd && isBookable(qd, course) ? qd : TODAY_ID));
    const advance = bookingWindow(course) > WINDOW_DAYS;
    /** The Course cell's icon is the club's logo (real logo for branded clubs, initials otherwise). */
    const courseMark = useMemo(() => {
        const Mark = ({ className }: { className?: string }) => <CourseLogo course={course} size={24} className={cx(className, "size-6 rounded-md")} />;
        return Mark;
    }, [course]);
    // Switching to a course with a shorter window drops a date it doesn't take bookings for.
    useEffect(() => {
        if (!isBookable(date, course)) setDate(TODAY_ID);
    }, [course, date]);
    const [players, setPlayers] = useState(() => playersProp ?? Math.min(4, Math.max(1, Number(q.get("p")) || 1)));
    const [holes, setHoles] = useState<HolesFilter>("any");
    const [period, setPeriod] = useState<PeriodFilter>("all");
    const [sub, setSub] = useState("all");
    const [open, setOpen] = useState<null | "course" | "date" | "players" | "holes">(null);

    const layout = clubLayout(course);
    const multi = !!layout.courses;
    const sheet = useMemo(() => teeTimesFor(course, date), [course, date]);
    const closure = closureFor(course, date);
    const priceFor = (id: string) => fromPrice(course, id);

    const matches = (t: WebTeeTime) =>
        (t.spots === 0 || t.spots >= players) &&
        (holes === "any" || String(t.holes) === holes) &&
        (period === "all" || t.period === period) &&
        (sub === "all" || t.startCourse === sub);
    const visible = sheet.filter(matches);
    const openCount = visible.filter((t) => t.spots > 0).length;
    const filtersOn = holes !== "any" || period !== "all" || sub !== "all" || players > 1;

    const book = (t: WebTeeTime) => {
        navigate(checkoutPath({ date, teeTimeId: t.id, players }));
        scrollToTop();
    };
    const resetFilters = () => {
        setHoles("any");
        setPeriod("all");
        setSub("all");
        setPlayers(1);
    };
    const cell = (k: NonNullable<typeof open>) => ({ isOpen: open === k, onOpenChange: (o: boolean) => setOpen(o ? k : null) });

    const header = (
        <PageHeader
            eyebrow={noCourse ? "Book a round" : course.name}
            title="Tee Times"
            subtitle={noCourse ? undefined : `${course.indoor ? "Indoor simulator venue" : advance ? "This week, or up to 3 months ahead" : "Book up to 7 days ahead"} · ${course.city}, ${course.state}`}
            actions={
                <WebLink href="/tee-times/my-rounds" className={cx("inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-md font-semibold text-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover", focusRing)}>
                    <CalendarCheck01 className="size-5 text-fg-quaternary" aria-hidden="true" /> My Rounds
                </WebLink>
            }
        />
    );

    /* ---- No course selected (live CraneWeb) ---- */
    if (noCourse) {
        return (
            <WebShell active="tee-times">
                <WebPage>
                    {header}
                    <Panel className="mt-8" bodyClassName="flex flex-col items-center px-6 py-16 text-center @tablet:py-24">
                        <span className="flex size-16 items-center justify-center rounded-full bg-brand-primary_alt">
                            <Flag01 className="size-8 text-fg-brand-primary" aria-hidden="true" />
                        </span>
                        <h2 className="mt-5 text-display-xs font-semibold text-primary">No Golf Course Selected</h2>
                        <p className="mt-2 max-w-sm text-md text-tertiary">Select a golf course to start booking tee times</p>
                        <Button size="lg" iconLeading={Flag01} onPress={() => setPicker(true)} className={cx("mt-7", webBtn)}>
                            Select Course
                        </Button>
                    </Panel>
                </WebPage>
                <WebCoursePicker
                    isOpen={picker}
                    onOpenChange={setPicker}
                    onSelect={(c) => {
                        setCourse(c);
                        setNoCourse(false);
                    }}
                />
            </WebShell>
        );
    }

    /* ---- Indoor-only venue (e.g. FloGolf Lounge): no tee sheet — book a simulator bay instead ---- */
    if (course.indoor) {
        return (
            <WebShell active="tee-times">
                <WebPage>
                    {header}
                    <div className="mt-8 grid grid-cols-1 overflow-hidden rounded-2xl bg-primary ring-1 ring-secondary ring-inset @tablet:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
                        <div className="relative aspect-[16/10] bg-tertiary @tablet:aspect-auto">
                            {course.photo && <img src={course.photo} alt={`${course.name} simulator lounge`} className="absolute inset-0 size-full object-cover" />}
                            <span className="caps absolute top-4 left-4 rounded-full bg-black/60 px-3 py-1.5 text-[11px] text-white backdrop-blur">Indoor golf</span>
                        </div>
                        <div className="flex flex-col gap-5 p-6 @desktop:p-8">
                            <div>
                                <h2 className="text-display-xs font-semibold tracking-[-0.3px] text-primary">No tee times here: book a bay</h2>
                                <p className="mt-2 text-md text-tertiary">
                                    {course.name} is an indoor simulator venue, so there's no tee sheet. Book a bay by the hour instead and play a world course, the range or a game with friends.
                                </p>
                            </div>
                            <ul className="flex flex-col divide-y divide-secondary rounded-xl ring-1 ring-secondary ring-inset">
                                {SIM_BAYS.map((b) => (
                                    <li key={b.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                                        <span className="flex items-center gap-3">
                                            <Monitor01 className="size-5 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                                            <span>
                                                <span className="block font-semibold text-primary">{b.name}</span>
                                                <span className="block text-tertiary">{b.seating}</span>
                                            </span>
                                        </span>
                                        <span className="flex items-center gap-1.5 text-tertiary">
                                            <Users01 className="size-4" aria-hidden="true" /> Up to {b.capacity}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                            <p className="text-sm text-tertiary">$45 / hr before 5 PM · $65 / hr evenings & weekends · per bay, not per player</p>
                            <div className="flex flex-wrap items-center gap-3">
                                <WebLink href="/activities" className={cx("inline-flex h-12 items-center gap-2 rounded-lg bg-brand-solid px-5 text-md font-semibold text-white hover:bg-brand-solid_hover", focusRing)}>
                                    Book a bay <ArrowRight className="size-5" aria-hidden="true" />
                                </WebLink>
                                <Button size="lg" color="outline" iconLeading={Flag01} onPress={() => setPicker(true)} className={webBtn}>
                                    Find an outdoor course
                                </Button>
                            </div>
                        </div>
                    </div>
                </WebPage>
                <WebCoursePicker isOpen={picker} onOpenChange={setPicker} onSelect={(c) => setCourse(c)} />
            </WebShell>
        );
    }

    /* ---- Selector bar ---- */
    const bar = (
        <div className="relative grid grid-cols-3 divide-secondary rounded-xl bg-primary shadow-md ring-1 ring-secondary ring-inset @tablet:grid-cols-[minmax(0,1.6fr)_1fr_1fr_1fr] @tablet:divide-x">
            <SelectorCell label="Course" value={course.name} icon={courseMark} {...cell("course")} className="col-span-3 border-b border-secondary @tablet:col-span-1 @tablet:border-b-0" panelClassName="@tablet:w-[340px]">
                {(close) => (
                    <div className="scrollbar-hide flex max-h-[360px] flex-col gap-0.5 overflow-y-auto">
                        <p className="caps px-3 pt-1 pb-2 text-[11px] text-quaternary">Golf courses</p>
                        {COURSES.map((c) => (
                            <MenuRow
                                key={c.id}
                                selected={c.id === course.id}
                                leading={<CourseLogo course={c} size={32} className="rounded-md [&>span]:text-[12px]" />}
                                label={c.name}
                                detail={`${c.city}, ${c.state}`}
                                onPress={() => {
                                    setCourse(c);
                                    setSub("all");
                                    close();
                                }}
                            />
                        ))}
                    </div>
                )}
            </SelectorCell>
            <SelectorCell
                label="Date"
                value={
                    <>
                        <span className="@tablet:hidden">{fmtDay(date, { month: "short", day: "numeric" })}</span>
                        <span className="hidden @tablet:inline">{fmtDay(date)}</span>
                    </>
                } icon={Calendar} {...cell("date")} panelClassName="@tablet:w-[320px]">
                {(close) => (
                    <MonthCalendar
                        key={course.id}
                        value={date}
                        days={bookableDays(course)}
                        priceFor={priceFor}
                        onChange={(d) => {
                            setDate(d);
                            close();
                        }}
                    />
                )}
            </SelectorCell>
            <SelectorCell label="Players" value={playersLabel(players)} icon={Users01} {...cell("players")} className="border-l border-secondary @tablet:border-l-0">
                {(close) => (
                    <div className="flex flex-col gap-0.5">
                        {[1, 2, 3, 4].map((n) => (
                            <MenuRow
                                key={n}
                                selected={players === n}
                                label={playersLabel(n)}
                                onPress={() => {
                                    setPlayers(n);
                                    close();
                                }}
                            />
                        ))}
                        <p className="px-3 pt-2 text-sm text-tertiary">Only times with room for your whole group are shown.</p>
                    </div>
                )}
            </SelectorCell>
            <SelectorCell label="Holes" value={holes === "any" ? "Any" : `${holes} holes`} icon={Flag01} align="right" {...cell("holes")} className="border-l border-secondary @tablet:border-l-0">
                {(close) => (
                    <div className="flex flex-col gap-0.5">
                        {(
                            [
                                ["any", "Any", "18-hole rounds and nines"],
                                ["18", "18 holes", undefined],
                                ["9", "9 holes", multi ? "Any single nine" : `${layout.nine} only`],
                            ] as const
                        ).map(([id, label, detail]) => (
                            <MenuRow
                                key={id}
                                selected={holes === id}
                                label={label}
                                detail={detail}
                                onPress={() => {
                                    setHoles(id);
                                    close();
                                }}
                            />
                        ))}
                    </div>
                )}
            </SelectorCell>
        </div>
    );

    /* ---- Results ---- */
    const groups = (period === "all" ? PERIODS : PERIODS.filter((p) => p.id === period))
        .map((p) => ({ ...p, times: visible.filter((t) => t.period === p.id) }))
        .filter((g) => g.times.length > 0);

    const empty = closure ? (
        <EmptyResults
            title={closure.title}
            body={closure.body}
            action={
                <Button size="md" color="outline" onPress={() => setDate(nextOpenDay(date))} className={webBtn}>
                    See {fmtDay(nextOpenDay(date), { weekday: "long" })}
                </Button>
            }
        />
    ) : (
        <EmptyResults
            title="No tee times match"
            body={`Nothing on ${fmtDay(date, { weekday: "long", month: "short", day: "numeric" })} fits your filters. Try fewer players, any holes, or another part of the day.`}
            action={
                filtersOn && (
                    <Button size="md" color="outline" onPress={resetFilters} className={webBtn}>
                        Clear filters
                    </Button>
                )
            }
        />
    );

    return (
        <WebShell active="tee-times">
            <WebPage>
                {header}

                {/* Punch cards (Nov 30): nothing is redeemed online, just a reminder */}
                <RoundPunchNote className="mt-6" />

                {(banner || membershipAd) && (
                    <div className="mt-6 flex flex-col gap-2 @tablet:mt-8">
                        {banner && <CourseAnnouncement dateLabel={fmtDay(CLOSED_DAY, { weekday: "short", month: "short", day: "numeric" })} />}
                        {membershipAd && <MembershipAd />}
                    </div>
                )}
                {/* Sticks under the header on desktop while the sheet scrolls (Fox behaviour). */}
                <StickyBand>{bar}</StickyBand>
                <div className="mt-2">
                    <WebDateStrip value={date} onChange={setDate} priceFor={priceFor} moreUntil={advance ? lastBookableDay(course) : undefined} onMore={() => setOpen("date")} />
                </div>

                <div className={cx("mt-6 flex flex-wrap items-center justify-between gap-3", closure && "hidden")}>
                    <ChipGroup<PeriodFilter>
                        label="Time of day"
                        value={period}
                        onChange={setPeriod}
                        options={[{ id: "all", label: "All day" }, ...PERIODS.map((p) => ({ id: p.id, label: p.label }))]}
                        className="-mx-4 px-4 @tablet:mx-0 @tablet:px-0"
                    />
                    {!closure && (
                        <p className="text-sm text-tertiary" aria-live="polite">
                            <span className="font-semibold text-secondary">{openCount}</span> open {openCount === 1 ? "time" : "times"} · {fmtDay(date, { weekday: "long", month: "short", day: "numeric" })} · {dayType(date)} rates
                        </p>
                    )}
                </div>
                {multi && !closure && (
                    <div className="mt-3 flex items-center gap-3">
                        <span className="caps hidden shrink-0 text-[11px] text-quaternary @tablet:block">Starting course</span>
                        <ChipGroup
                            label="Starting course"
                            value={sub}
                            onChange={setSub}
                            options={[{ id: "all", label: "All courses" }, ...layout.courses!.map((c) => ({ id: c, label: c }))]}
                            className="-mx-4 px-4 @tablet:mx-0 @tablet:px-0"
                        />
                    </div>
                )}

                <div className="mt-6 flex flex-col gap-8">
                    {groups.length === 0
                        ? empty
                        : groups.map((g) => (
                              <section key={g.id} aria-labelledby={`period-${g.id}`}>
                                  <div className="mb-3 flex items-center gap-3">
                                      <h2 id={`period-${g.id}`} className="text-xl font-semibold text-primary">
                                          {g.label}
                                      </h2>
                                      <span className="text-sm text-tertiary">{g.range}</span>
                                      <span className="h-px flex-1 bg-border-secondary" aria-hidden="true" />
                                      <span className="caps shrink-0 text-[11px] text-quaternary">{g.times.filter((t) => t.spots > 0).length} open</span>
                                  </div>
                                  <div className="grid grid-cols-1 gap-2.5 @tablet:grid-cols-2 @tablet:gap-3 @desktop:grid-cols-4">
                                      {g.times.map((t) => (
                                          <TeeTimeTile key={t.id} teeTime={t} dayLabel={dayType(date)} multiCourse={multi} onPress={book} />
                                      ))}
                                  </div>
                              </section>
                          ))}
                </div>
            </WebPage>
        </WebShell>
    );
};

const nextOpenDay = (id: string) => {
    const d = new Date(`${id}T12:00:00`);
    d.setDate(d.getDate() + 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const EmptyResults = ({ title, body, action }: { title: string; body: string; action?: ReactNode }) => (
    <Panel bodyClassName="flex flex-col items-center px-6 py-14 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-tertiary">
            <SearchMd className="size-6 text-fg-quaternary" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-primary">{title}</h2>
        <p className="mt-1.5 max-w-md text-md text-tertiary">{body}</p>
        {action && <div className="mt-6">{action}</div>}
    </Panel>
);
