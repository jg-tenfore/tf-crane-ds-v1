import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Clock, Mail01, MarkerPin01, Phone } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { useWebRouter, WebLink } from "@/components/web/web-router";
import { courseById, currency } from "@/data/crane";
import { memphisCourseBySlug, type ClubCourse, type ClubSite, type HoursRow } from "@/data/square205";
import { CART_FEE, DAYS, fmtDay, fromPrice, greenFee } from "@/screens/web/tee-times/tee-times-data";
import type { WebRoute } from "@/screens/web/web-app";
import { webRoutes } from "@/screens/web/web-app";
import { useWebSession, WebShell } from "@/screens/web/web-shell";
import { cx } from "@/utils/cx";
import {
    BookingBar,
    Display,
    Eyebrow,
    FaqList,
    FeatureCard,
    FeatureRows,
    InquiryForm,
    LiveTeeTimes,
    PhotoHero,
    RateTable,
    Reviews,
    Section,
    SectionHead,
    SiteButton,
    StatBand,
    StructuredData,
    useClubCourses,
    useClubSite,
} from "./site-kit";

/* ------------------------------------------------------------------ */
/* Shared bits                                                        */
/* ------------------------------------------------------------------ */

/** Scroll to `#id` in the path (e.g. /events#inquire) once the page is in. */
const useHashScroll = () => {
    const { path } = useWebRouter();
    useEffect(() => {
        const id = path.split("#")[1];
        if (!id) return;
        const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 60);
        return () => window.clearTimeout(t);
    }, [path]);
};

/** Text-only page opener for pages without a photo hero. */
const PageIntro = ({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) => (
    <Section className="pt-16! pb-10! @desktop:pt-24! @desktop:pb-14!">
        <Eyebrow>{eyebrow}</Eyebrow>
        <Display as="h1" text={title} className="mt-4 max-w-4xl text-display-md @tablet:text-display-lg @desktop:text-display-xl" />
        <p className="mt-5 max-w-2xl text-lg text-(--s205-ink)/70 @tablet:text-xl">{body}</p>
    </Section>
);

const HoursCard = ({ title, rows, className }: { title: string; rows: HoursRow[]; className?: string }) => (
    <div className={cx("s205-card bg-(--s205-raised) p-6 ring-1 ring-(--s205-line) ring-inset", className)}>
        <p className="flex items-center gap-2 text-md font-semibold text-(--s205-ink)">
            <Clock className="size-5 text-brand-secondary" aria-hidden="true" /> {title}
        </p>
        <dl className="mt-4 flex flex-col gap-3">
            {rows.map((r) => (
                <div key={r.label} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 text-md">
                    <dt className="text-(--s205-ink)/60">{r.label}</dt>
                    <dd className="font-medium text-(--s205-ink)">{r.value}</dd>
                </div>
            ))}
        </dl>
    </div>
);

/** Book-now band at the bottom of content pages: the next open times, one click to checkout. */
const BookBand = ({ courseId }: { courseId?: string }) => {
    const courses = useClubCourses();
    const course = courseId ? courseById(courseId) : courses[0];
    return (
        <Section tone="raised">
            <SectionHead
                eyebrow={`Open today · ${course.shortName}`}
                title="Ready to *play*?"
                action={
                    <SiteButton href="/tee-times" tone="secondary" icon={ArrowRight}>
                        Full tee sheet
                    </SiteButton>
                }
            />
            <LiveTeeTimes course={course} className="mt-10" />
        </Section>
    );
};

const clubSchema = (club: ClubSite) => ({
    "@context": "https://schema.org",
    "@type": "GolfCourse",
    name: club.name,
    description: club.hero.body,
    url: `https://${club.host}`,
    telephone: club.phone,
    address: club.address,
    openingHours: club.visit.hours.map((h) => `${h.label}: ${h.value}`),
    potentialAction: { "@type": "ReserveAction", target: `https://${club.host}/tee-times`, name: "Book a tee time" },
});

const faqSchema = (club: ClubSite) => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: club.visit.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/* ------------------------------------------------------------------ */
/* Home                                                               */
/* ------------------------------------------------------------------ */

/** Memphis-style course card: photo, facts, from-price, Book + Details. */
const CourseCard = ({ c }: { c: ClubCourse }) => {
    const { selectCourse } = useWebSession();
    const { navigate } = useWebRouter();
    return (
        <article className="s205-card group flex flex-col overflow-hidden bg-(--s205-raised) ring-1 ring-(--s205-line) ring-inset">
            <WebLink href={`/courses/${c.slug}`} className="block aspect-[16/10] overflow-hidden outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60">
                <img src={c.image} alt="" className="size-full object-cover transition duration-300 ease-out group-hover:scale-[1.03]" />
            </WebLink>
            <div className="flex flex-1 flex-col gap-2 p-5">
                <Eyebrow>
                    {c.holes} holes · Par {c.par}
                </Eyebrow>
                <h3 className="s205-display text-xl">{c.name}</h3>
                <p className="flex-1 text-md text-(--s205-ink)/70">{c.tagline}</p>
                <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="text-md text-(--s205-ink)/60">
                        From <span className="font-semibold text-(--s205-ink)">{currency(c.from).replace(".00", "")}</span>
                    </p>
                    <SiteButton
                        size="sm"
                        onPress={() => {
                            selectCourse(courseById(c.courseId));
                            navigate("/tee-times");
                        }}
                    >
                        Book
                    </SiteButton>
                </div>
            </div>
        </article>
    );
};

export const ClubHomePage = () => {
    const club = useClubSite();
    const courses = useClubCourses();
    const multi = !!club.courses;
    const [liveId, setLiveId] = useState(courses[0].id);
    return (
        <WebShell>
            <PhotoHero tall image={club.hero.image} eyebrow={club.hero.eyebrow} title={club.hero.title} body={club.hero.body} caption={club.hero.caption}>
                <BookingBar />
            </PhotoHero>

            <Section>
                <SectionHead
                    eyebrow={multi ? "Open today" : `Open today · ${courses[0].shortName}`}
                    title="Next open *tee times*"
                    body="Pick a time and you're at checkout. No second website, no new account."
                    action={
                        <SiteButton href="/tee-times" tone="secondary" icon={ArrowRight}>
                            Full tee sheet
                        </SiteButton>
                    }
                />
                {multi && (
                    <div className="mt-8 flex gap-2 overflow-x-auto pb-1" role="radiogroup" aria-label="Course">
                        {courses.map((c) => (
                            <AriaButton
                                key={c.id}
                                onPress={() => setLiveId(c.id)}
                                aria-pressed={liveId === c.id}
                                className={cx("s205-round h-10 shrink-0 px-4 text-sm font-semibold ring-1 ring-inset", liveId === c.id ? "bg-brand-solid text-white ring-transparent" : "text-(--s205-ink) ring-(--s205-line) hover:bg-(--s205-ink)/5")}
                            >
                                {c.shortName}
                            </AriaButton>
                        ))}
                    </div>
                )}
                <LiveTeeTimes course={courseById(liveId)} className="mt-8" />
            </Section>

            {multi ? (
                <Section tone="raised">
                    <SectionHead eyebrow="Seven courses" title="Find *your* course" action={<SiteButton href="/rates" tone="secondary">Compare rates</SiteButton>} />
                    <div className="mt-10 grid gap-5 @tablet:grid-cols-2 @desktop:grid-cols-4">
                        {club.courses!.map((c) => (
                            <CourseCard key={c.slug} c={c} />
                        ))}
                    </div>
                </Section>
            ) : (
                <Section tone="raised">
                    <StatBand stats={club.stats} />
                </Section>
            )}

            <Section>
                <div className="grid items-center gap-10 @desktop:grid-cols-2 @desktop:gap-16">
                    <div className="s205-card aspect-[4/3] overflow-hidden">
                        <img src={club.intro.image} alt="" className="size-full object-cover" />
                    </div>
                    <div className="flex flex-col gap-5">
                        <Eyebrow>{club.intro.eyebrow}</Eyebrow>
                        <Display text={club.intro.title} className="text-display-sm @tablet:text-display-md" />
                        <p className="text-lg text-(--s205-ink)/70">{club.intro.body}</p>
                        <SiteButton href={multi ? "/practice" : "/play"} tone="secondary" className="self-start">
                            {multi ? "Learn & practice" : "Explore the course"}
                        </SiteButton>
                    </div>
                </div>
            </Section>

            {multi && (
                <Section tone="brand">
                    <StatBand stats={club.stats} light />
                </Section>
            )}

            <Section tone={multi ? "page" : "raised"}>
                <SectionHead eyebrow="More at the club" title="Beyond the *first tee*" />
                <div className="mt-10 grid gap-10 @tablet:grid-cols-3 @tablet:gap-6">
                    {club.explore.map((f) => (
                        <FeatureCard key={f.title} f={f} />
                    ))}
                </div>
            </Section>

            <Section tone={multi ? "raised" : "page"}>
                <SectionHead eyebrow="Reviews" title="What golfers *say*" />
                <Reviews items={club.reviews} />
            </Section>

            <Section tone={multi ? "page" : "raised"}>
                <div className="grid gap-10 @desktop:grid-cols-[1fr_1.6fr]">
                    <SectionHead eyebrow="Good to know" title="Before you *come*" action={<SiteButton href="/visit" tone="secondary">Plan your visit</SiteButton>} className="@desktop:flex-col @desktop:items-start" />
                    <FaqList items={club.visit.faq.slice(0, 4)} />
                </div>
            </Section>
            <StructuredData data={clubSchema(club)} />
        </WebShell>
    );
};

/* ------------------------------------------------------------------ */
/* Play (single course) · Courses + course detail (multi-course)      */
/* ------------------------------------------------------------------ */

const Scorecard = ({ club }: { club: ClubSite }) => {
    const holes = club.play.holes!;
    const nines = [holes.slice(0, 9), holes.slice(9)];
    const sum = (h: typeof holes, k: "par" | "yards") => h.reduce((a, x) => a + x[k], 0);
    return (
        <div className="flex flex-col gap-6">
            {nines.map((nine, i) => (
                <div key={i} className="s205-card overflow-x-auto bg-(--s205-raised) ring-1 ring-(--s205-line) ring-inset">
                    <table className="w-full min-w-[640px] text-center text-md">
                        <thead>
                            <tr className="bg-brand-solid text-white">
                                <th scope="col" className="px-4 py-3 text-left font-semibold">
                                    Hole
                                </th>
                                {nine.map((h) => (
                                    <th key={h.n} scope="col" className="px-2 py-3 font-semibold">
                                        {h.n}
                                    </th>
                                ))}
                                <th scope="col" className="px-4 py-3 font-semibold">
                                    {i === 0 ? "Out" : "In"}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="text-(--s205-ink)">
                            {(["par", "yards", "hcp"] as const).map((k) => (
                                <tr key={k} className="border-t border-(--s205-line)">
                                    <th scope="row" className="px-4 py-3 text-left font-medium text-(--s205-ink)/60">
                                        {k === "par" ? "Par" : k === "yards" ? "Black" : "Handicap"}
                                    </th>
                                    {nine.map((h) => (
                                        <td key={h.n} className={cx("px-2 py-3", k === "par" && "font-semibold")}>
                                            {h[k]}
                                        </td>
                                    ))}
                                    <td className="px-4 py-3 font-semibold">{k === "hcp" ? "" : sum(nine, k).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ))}
        </div>
    );
};

const TeesTable = ({ tees }: { tees: NonNullable<ClubSite["play"]["tees"]> }) => (
    <ul className="grid gap-3 @tablet:grid-cols-2 @desktop:grid-cols-4">
        {tees.map((t) => (
            <li key={t.name} className="s205-card flex flex-col gap-1 bg-(--s205-raised) p-5 ring-1 ring-(--s205-line) ring-inset">
                <span className="flex items-center gap-2 text-md font-semibold text-(--s205-ink)">
                    <span className="size-3.5 rounded-full ring-1 ring-black/20" style={{ background: t.color }} aria-hidden="true" />
                    {t.name}
                </span>
                <span className="s205-display text-display-xs">{t.yards.toLocaleString()} yds</span>
                {t.rating !== "—" && (
                    <span className="text-sm text-(--s205-ink)/60">
                        Rating {t.rating} · Slope {t.slope}
                    </span>
                )}
            </li>
        ))}
    </ul>
);

export const ClubPlayPage = () => {
    const club = useClubSite();
    const p = club.play;
    return (
        <WebShell>
            <PhotoHero image={p.image} eyebrow={`Designed by ${p.designer}`} title={club.intro.title} body={p.body} />
            <Section>
                <StatBand stats={p.facts} />
            </Section>
            {p.tees && (
                <Section tone="raised">
                    <SectionHead eyebrow="Tees" title="Pick your *tees*" body="Four sets of tees, from 4,676 to 7,146 yards." />
                    <div className="mt-10">
                        <TeesTable tees={p.tees} />
                    </div>
                </Section>
            )}
            {p.holes && (
                <Section>
                    <SectionHead eyebrow="Scorecard" title="Hole by *hole*" />
                    <div className="mt-10">
                        <Scorecard club={club} />
                    </div>
                </Section>
            )}
            <Section tone="raised">
                <SectionHead eyebrow="Gallery" title="The course in *pictures*" />
                <div className="mt-10 grid grid-cols-2 gap-4 @desktop:grid-cols-3">
                    {p.gallery.map((g, i) => (
                        <figure key={g.src} className={cx(i === 0 && "col-span-2 @desktop:row-span-2")}>
                            <div className={cx("s205-card overflow-hidden", i === 0 ? "aspect-[4/3]" : "aspect-square")}>
                                <img src={g.src} alt={g.caption} className="size-full object-cover" />
                            </div>
                            <figcaption className="mt-2 text-sm text-(--s205-ink)/60">{g.caption}</figcaption>
                        </figure>
                    ))}
                </div>
            </Section>
            {p.notes.length > 0 && (
                <Section>
                    <SectionHead eyebrow="On the course" title="Good to *know*" />
                    <div className="mt-10 grid gap-8 @tablet:grid-cols-3">
                        {p.notes.map((n) => (
                            <FeatureCard key={n.title} f={{ ...n, cta: n.cta ?? (n.href ? "More" : undefined) }} />
                        ))}
                    </div>
                </Section>
            )}
            <BookBand />
        </WebShell>
    );
};

export const ClubCoursesPage = () => {
    const club = useClubSite();
    return (
        <WebShell>
            <PageIntro eyebrow={club.name} title={club.play.title} body={club.play.body} />
            <Section className="pt-0!">
                <div className="grid gap-5 @tablet:grid-cols-2 @desktop:grid-cols-3">
                    {club.courses?.map((c) => (
                        <CourseCard key={c.slug} c={c} />
                    ))}
                </div>
            </Section>
            <Section tone="brand">
                <StatBand stats={club.play.facts} light />
            </Section>
        </WebShell>
    );
};

export const ClubCourseDetailPage = ({ slug }: { slug: string }) => {
    const club = useClubSite();
    const c = memphisCourseBySlug(slug);
    const { selectCourse } = useWebSession();
    const { navigate } = useWebRouter();
    if (!c) return <ClubCoursesPage />;
    const course = courseById(c.courseId);
    const others = club.courses!.filter((o) => o.slug !== c.slug).slice(0, 3);
    return (
        <WebShell>
            <PhotoHero image={c.image} eyebrow={`${c.holes} holes · Par ${c.par}${c.yards ? ` · ${c.yards} yds` : ""}`} title={c.name} body={c.summary}>
                <SiteButton
                    tone="light"
                    icon={ArrowRight}
                    onPress={() => {
                        selectCourse(course);
                        navigate("/tee-times");
                    }}
                >
                    Book {c.name}
                </SiteButton>
            </PhotoHero>
            <Section>
                <div className="grid gap-8 @desktop:grid-cols-[1.4fr_1fr]">
                    <div className="flex flex-col gap-8">
                        <ul className="flex flex-wrap gap-2">
                            {c.features.map((f) => (
                                <li key={f} className="s205-round bg-(--s205-raised) px-4 py-2 text-sm font-semibold text-(--s205-ink) ring-1 ring-(--s205-line) ring-inset">
                                    {f}
                                </li>
                            ))}
                        </ul>
                        <RateTable group={c.rates} />
                        {c.tees && <TeesTable tees={c.tees} />}
                    </div>
                    <div className="flex flex-col gap-5">
                        <HoursCard title="Hours" rows={[{ label: "Open", value: c.hours }]} />
                        <div className="s205-card flex flex-col gap-3 bg-(--s205-raised) p-6 text-md ring-1 ring-(--s205-line) ring-inset">
                            <p className="flex gap-2 text-(--s205-ink)">
                                <MarkerPin01 className="mt-0.5 size-5 shrink-0 text-brand-secondary" aria-hidden="true" />
                                {course.address}
                            </p>
                            <p className="flex gap-2 text-(--s205-ink)">
                                <Phone className="mt-0.5 size-5 shrink-0 text-brand-secondary" aria-hidden="true" />
                                {course.phone}
                            </p>
                            {c.manager && <p className="text-(--s205-ink)/60">Golf manager: {c.manager}</p>}
                        </div>
                    </div>
                </div>
            </Section>
            <BookBand courseId={c.courseId} />
            <Section>
                <SectionHead eyebrow="Also in the city" title="More *courses*" action={<SiteButton href="/courses" tone="secondary">All courses</SiteButton>} />
                <div className="mt-10 grid gap-5 @tablet:grid-cols-3">
                    {others.map((o) => (
                        <CourseCard key={o.slug} c={o} />
                    ))}
                </div>
            </Section>
        </WebShell>
    );
};

/* ------------------------------------------------------------------ */
/* Rates                                                              */
/* ------------------------------------------------------------------ */

/** Rates read from the tee sheet (no published rate card): weekday/weekend/twilight + this week's from-prices. */
const LiveRates = () => {
    const courses = useClubCourses();
    const course = courses[0];
    const weekday = DAYS.find((d) => ![0, 6].includes(new Date(`${d.id}T12:00:00`).getDay()))!.id;
    const weekend = DAYS.find((d) => [0, 6].includes(new Date(`${d.id}T12:00:00`).getDay()))!.id;
    const morning = 8 * 60;
    const twilight = 16 * 60;
    const $ = (n: number) => `$${n}`;
    const week = useMemo(() => DAYS.map((d) => ({ ...d, from: fromPrice(course, d.id) })), [course]);
    return (
        <div className="flex flex-col gap-8">
            <div className="grid gap-6 @desktop:grid-cols-2">
                <RateTable
                    group={{
                        title: "Green fees",
                        note: `Per player. Cart $${CART_FEE} per player, added at checkout.`,
                        columns: ["9 holes", "18 holes"],
                        rows: [
                            { label: "Weekday", prices: [$(greenFee(9, morning, weekday)), $(greenFee(18, morning, weekday))] },
                            { label: "Weekend", prices: [$(greenFee(9, morning, weekend)), $(greenFee(18, morning, weekend))] },
                            { label: "Twilight", detail: "After 3 PM", prices: [$(greenFee(9, twilight, weekday)), $(greenFee(18, twilight, weekday))] },
                        ],
                    }}
                />
                <div className="s205-card bg-(--s205-raised) p-6 ring-1 ring-(--s205-line) ring-inset @tablet:p-8">
                    <h3 className="s205-display text-display-xs">This week</h3>
                    <p className="mt-2 text-md text-(--s205-ink)/60">Lowest open price each day. Tap a day to see its tee sheet.</p>
                    <ul className="mt-5 grid grid-cols-4 gap-2 @tablet:grid-cols-7">
                        {week.map((d) => (
                            <li key={d.id}>
                                <WebLink
                                    href={`/tee-times?d=${d.id}`}
                                    className="s205-round flex flex-col items-center gap-0.5 bg-(--s205-surface) py-3 text-center ring-1 ring-(--s205-line) ring-inset outline-none hover:ring-2 hover:ring-brand focus-visible:ring-4 focus-visible:ring-brand-300/60"
                                >
                                    <span className="text-xs text-(--s205-ink)/60">{d.weekday}</span>
                                    <span className="text-sm font-semibold text-(--s205-ink)">{fmtDay(d.id, { day: "numeric" })}</span>
                                    <span className="text-sm font-semibold text-brand-secondary">{d.from ? `$${d.from}` : "—"}</span>
                                </WebLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export const ClubRatesPage = () => {
    const club = useClubSite();
    const r = club.rates;
    return (
        <WebShell>
            <PageIntro eyebrow="Rates" title={club.courses ? "Every course, *every rate*" : "Rates & *passes*"} body={r.intro} />
            <Section className="pt-0!">
                {r.live && <LiveRates />}
                {r.groups.length > 0 && (
                    <div className="grid items-start gap-6 @desktop:grid-cols-2">
                        {r.groups.map((g) => (
                            <RateTable key={g.title} group={g} />
                        ))}
                    </div>
                )}
                {club.courses && (
                    <div className="grid items-start gap-6 @tablet:grid-cols-2 @desktop:grid-cols-3">
                        {club.courses.map((c) => (
                            <div key={c.slug} className="flex flex-col gap-3">
                                <RateTable group={{ ...c.rates, title: c.name }} />
                                <WebLink href={`/courses/${c.slug}`} className="inline-flex items-center gap-1.5 self-start text-md font-semibold text-brand-secondary">
                                    About {c.name} <ArrowRight className="size-4" aria-hidden="true" />
                                </WebLink>
                            </div>
                        ))}
                    </div>
                )}
            </Section>
            {r.passes && r.passes.length > 0 && (
                <Section tone="raised">
                    <SectionHead eyebrow="Save all season" title={club.id === "ridges" ? "Passes & *cards*" : "Extras"} />
                    <div className="mt-10 grid gap-6 @tablet:grid-cols-2">
                        {r.passes.map((p) => (
                            <div key={p.title} className="s205-card flex flex-col gap-3 bg-(--s205-raised) p-6 ring-1 ring-(--s205-line) ring-inset @tablet:p-8">
                                <h3 className="s205-display text-display-xs">{p.title}</h3>
                                <p className="text-md text-(--s205-ink)/70">{p.body}</p>
                                {p.meta && <p className="text-lg font-semibold text-(--s205-ink)">{p.meta}</p>}
                                {p.href && p.cta && (
                                    <SiteButton href={p.href} className="mt-2 self-start">
                                        {p.cta}
                                    </SiteButton>
                                )}
                            </div>
                        ))}
                    </div>
                </Section>
            )}
            <BookBand />
        </WebShell>
    );
};

/* ------------------------------------------------------------------ */
/* Practice · Events · Dine · Visit                                   */
/* ------------------------------------------------------------------ */

export const ClubPracticePage = () => {
    const club = useClubSite();
    const label = club.nav.find((n) => n.id === "practice")?.label ?? "Practice & Learn";
    return (
        <WebShell>
            <PageIntro eyebrow={label} title="Get *better* here" body={club.practice.intro} />
            <Section className="pt-0!">
                <FeatureRows items={club.practice.items} />
            </Section>
            <BookBand />
        </WebShell>
    );
};

export const ClubEventsPage = () => {
    const club = useClubSite();
    useHashScroll();
    return (
        <WebShell>
            <PageIntro eyebrow="Events" title="Tournaments, outings & *celebrations*" body={club.events.intro} />
            <Section className="pt-0!">
                <div className="grid gap-10 @tablet:grid-cols-2 @desktop:grid-cols-3">
                    {club.events.items.map((f) => (
                        <FeatureCard key={f.title} f={f} />
                    ))}
                </div>
            </Section>
            <Section tone="raised">
                <div className="grid gap-10 @desktop:grid-cols-[1fr_1.2fr]">
                    <div>
                        <SectionHead eyebrow="Calendar" title="Coming *up*" />
                        <ol className="mt-8 divide-y divide-(--s205-line) border-y border-(--s205-line)">
                            {club.events.calendar.map((e) => (
                                <li key={e.title} className="flex items-baseline gap-5 py-5">
                                    <span className="s205-display w-24 shrink-0 text-xl text-brand-secondary">{e.date}</span>
                                    <span>
                                        <span className="block text-lg font-semibold text-(--s205-ink)">{e.title}</span>
                                        <span className="text-md text-(--s205-ink)/60">{e.detail}</span>
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </div>
                    <div id="inquire" className="scroll-mt-28">
                        <InquiryForm title="Plan an event" topics={club.id === "memphis" ? ["Tournament", "Junior camp", "Banquet or wedding"] : ["Tournament or outing", "Wedding", "Stay & play", "Something else"]} />
                    </div>
                </div>
            </Section>
        </WebShell>
    );
};

export const ClubDinePage = () => {
    const club = useClubSite();
    const d = club.dine;
    if (!d) return <ClubHomePage />;
    return (
        <WebShell>
            <PhotoHero image={d.image} eyebrow="Dine" title={d.name} body={d.body}>
                <div className="flex flex-wrap gap-3">
                    <SiteButton href="/restaurant" tone="light" icon={ArrowRight}>
                        Order ahead
                    </SiteButton>
                    <SiteButton href="/visit#contact" tone="ghost-light">
                        Private dining
                    </SiteButton>
                </div>
            </PhotoHero>
            <Section>
                <div className="grid gap-8 @desktop:grid-cols-[1fr_1.4fr]">
                    <div className="flex flex-col gap-5">
                        <HoursCard title="Hours" rows={d.hours} />
                        <ul className="flex flex-col gap-3">
                            {d.highlights.map((h) => (
                                <li key={h} className="flex items-center gap-3 border-b border-(--s205-line) pb-3 text-lg text-(--s205-ink)">
                                    <span className="size-1.5 rounded-full bg-(--s205-accent)" aria-hidden="true" />
                                    {h}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        {d.images.map((src) => (
                            <div key={src} className="s205-card aspect-[3/4] overflow-hidden">
                                <img src={src} alt="" className="size-full object-cover" />
                            </div>
                        ))}
                    </div>
                </div>
            </Section>
        </WebShell>
    );
};

export const ClubVisitPage = () => {
    const club = useClubSite();
    useHashScroll();
    const v = club.visit;
    return (
        <WebShell>
            <PageIntro eyebrow="Visit" title="Plan your *visit*" body={v.directions} />
            <Section className="pt-0!">
                <div className="grid gap-5 @tablet:grid-cols-2 @desktop:grid-cols-3">
                    <HoursCard title="Hours" rows={v.hours} />
                    <div className="s205-card flex flex-col gap-3 bg-(--s205-raised) p-6 text-md ring-1 ring-(--s205-line) ring-inset">
                        <p className="flex items-center gap-2 font-semibold text-(--s205-ink)">
                            <MarkerPin01 className="size-5 text-brand-secondary" aria-hidden="true" /> Find us
                        </p>
                        <p className="text-(--s205-ink)">{club.address}</p>
                        <p className="text-(--s205-ink)/60">{v.directions}</p>
                    </div>
                    <div className="s205-card flex flex-col gap-3 bg-(--s205-raised) p-6 text-md ring-1 ring-(--s205-line) ring-inset">
                        <p className="flex items-center gap-2 font-semibold text-(--s205-ink)">
                            <Phone className="size-5 text-brand-secondary" aria-hidden="true" /> {club.phone}
                        </p>
                        <p className="flex items-center gap-2 font-semibold text-(--s205-ink)">
                            <Mail01 className="size-5 text-brand-secondary" aria-hidden="true" /> {club.email}
                        </p>
                        <p className="text-(--s205-ink)/60">The golf shop answers every day during open hours.</p>
                    </div>
                </div>
            </Section>
            <Section tone="raised">
                <div className="grid gap-10 @desktop:grid-cols-[1fr_1.6fr]">
                    <div>
                        <SectionHead eyebrow="Policies" title="The *house* rules" />
                        <ul className="mt-8 flex flex-col gap-3">
                            {v.policies.map((p) => (
                                <li key={p} className="flex items-center gap-3 border-b border-(--s205-line) pb-3 text-md text-(--s205-ink)">
                                    <span className="size-1.5 shrink-0 rounded-full bg-(--s205-accent)" aria-hidden="true" />
                                    {p}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <SectionHead eyebrow="FAQ" title="Questions, *answered*" />
                        <div className="mt-8">
                            <FaqList items={v.faq} />
                        </div>
                    </div>
                </div>
            </Section>
            <Section>
                <div id="contact" className="scroll-mt-28">
                    <InquiryForm title="Send the golf shop a note" topics={["Tee times", "Lessons", "Rentals", "Something else"]} />
                </div>
            </Section>
            <StructuredData data={faqSchema(club)} />
        </WebShell>
    );
};

/* ------------------------------------------------------------------ */
/* Routes                                                             */
/* ------------------------------------------------------------------ */

/**
 * The club site's pages first, then every Crane Web route (tee times, checkout, shop, account, restaurant,
 * events detail…), which render inside the club's header and footer through WebChromeProvider.
 */
export const clubRoutes = (club: ClubSite): WebRoute[] => [
    { pattern: "/", render: () => <ClubHomePage /> },
    { pattern: "/play", render: () => (club.courses ? <ClubCoursesPage /> : <ClubPlayPage />) },
    { pattern: "/courses", render: () => (club.courses ? <ClubCoursesPage /> : <ClubPlayPage />) },
    { pattern: "/courses/:slug", render: ({ slug }) => <ClubCourseDetailPage slug={slug} /> },
    { pattern: "/rates", render: () => <ClubRatesPage /> },
    { pattern: "/practice", render: () => <ClubPracticePage /> },
    { pattern: "/events", render: () => <ClubEventsPage /> },
    { pattern: "/dine", render: () => <ClubDinePage /> },
    { pattern: "/visit", render: () => <ClubVisitPage /> },
    ...webRoutes(),
];
