import { CORAL_CANYON, MEMPHIS, RIDGES } from "@/data/square205";
import { Callout, DocButton, DocPage, DocTable, Grid, Hero, HeroScreen, Pill, ScreenCard, Section, Steps, screen } from "../docs-kit/docs-kit";
import { BigQuote, CodeBlock, Compare, Decision, Finding, Flow, FoldMap, Lead, ListCard, LookCard, NavStrip, Option, Principles, Shot, Stat, type Look } from "./summary-parts";

const s = (name: string) => screen(`square205-${name}`);
const coral = (page: string) => `square205-coral-canyon--${page}`;
const ridges = (page: string) => `square205-the-ridges-at-sand-creek--${page}`;
const memphis = (page: string) => `square205-memphis-public-links--${page}`;
const widget = (story: string) => `square205-booking-widget--${story}`;
const listing = (story: string) => `square205-listing-page--${story}`;

const LOOKS: Look[] = [
    {
        name: "Coral Canyon",
        place: "Washington, Utah · 18 holes",
        logo: CORAL_CANYON.logo.onLight,
        anchor: CORAL_CANYON.anchor,
        accent: CORAL_CANYON.accent,
        surface: "#f6f0e7",
        sample: "Golf in red rock country",
        face: "serif",
        radius: 0,
        header: "light",
        switches: [
            ["Headline", "Serif"],
            ["Corners", "Sharp"],
            ["Page", "Sand"],
            ["Header", "Light, colour logo"],
        ],
        to: coral("home"),
    },
    {
        name: "The Ridges at Sand Creek",
        place: "Jordan, Minnesota · 18 holes",
        logo: RIDGES.logo.onDark,
        anchor: RIDGES.anchor,
        accent: RIDGES.accent,
        surface: "#ffffff",
        sample: "Minnesota's premier public course",
        face: "sans",
        radius: 999,
        header: "brand",
        switches: [
            ["Headline", "Uppercase sans"],
            ["Corners", "Pill"],
            ["Page", "White"],
            ["Header", "Club colour, white logo"],
        ],
        to: ridges("home"),
    },
    {
        name: "Memphis Public Links",
        place: "Memphis, Tennessee · 7 city courses",
        logo: MEMPHIS.logo.onLight,
        anchor: MEMPHIS.anchor,
        accent: MEMPHIS.accent,
        surface: "#f3f5f2",
        sample: "Seven courses. One city.",
        face: "sans",
        radius: 0,
        header: "light",
        switches: [
            ["Headline", "Uppercase sans"],
            ["Corners", "Sharp"],
            ["Page", "Mist"],
            ["Header", "Light, colour logo"],
        ],
        to: memphis("home"),
    },
];

const SNIPPET = `<script src="https://book.tenfore.golf/widget.js"
        data-club="coral-canyon"
        data-layout="overlay"
        async></script>`;

const SCHEMA = `{
  "@context": "https://schema.org",
  "@type": "GolfCourse",
  "name": "The Ridges at Sand Creek",
  "address": "21775 Ridges Dr, Jordan, MN 55352",
  "openingHours": [
    "Golf shop: Every day · 7:00 AM – 7:00 PM",
    "Season: April – October"
  ],
  "potentialAction": {
    "@type": "ReserveAction",
    "name": "Book a tee time",
    "target": "https://ridgesatsandcreek.com/tee-times"
  }
}`;

/** Square205 › Summary: the whole category on one page, told with the screens that were built. */
export const SummaryPage = () => (
    <DocPage>
        <Hero
            eyebrow="Square205 · Dec 30, 2026"
            title="Three club websites, one template, booking built in."
            art="docs/square205-hero.webp"
            pills={
                <>
                    <Pill>3 clubs</Pill>
                    <Pill>9 courses</Pill>
                    <Pill>47 working stories</Pill>
                    <Pill>Sample golfers and orders</Pill>
                </>
            }
            actions={
                <>
                    <DocButton to={coral("home")}>Open Coral Canyon</DocButton>
                    <DocButton variant="secondary" to={widget("overlay-coral")}>
                        Try the booking widget
                    </DocButton>
                </>
            }
            screens={
                <>
                    <HeroScreen src={s("coral-home")} label="Coral Canyon" to={coral("home")} />
                    <HeroScreen src={s("ridges-home")} label="The Ridges at Sand Creek" to={ridges("home")} />
                    <HeroScreen src={s("memphis-home")} label="Memphis Public Links" to={memphis("home")} />
                </>
            }
            footnote="Logos, colours, photos, course facts and rates are the clubs' own, taken from their sites on Dec 30. Golfers, orders, 555 phone numbers and reviews tagged Sample are placeholders."
        >
            Coral Canyon, The Ridges at Sand Creek and Memphis Public Links, rebuilt on one golf-site template from our design system. Crane Web booking runs inside each club's own site, so a golfer books and pays without leaving it.
        </Hero>

        <Section title="Why we built this">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr_1fr]">
                <BigQuote cite="Weston's NGCOA contact on the Dec 29 call, about the three sites">"They look like they were built by a 7th grader using WordPress."</BigQuote>
                <Stat value="0" label="pages you can book on">
                    Coral Canyon and The Ridges send every Book button to fox.tenfore.golf. The Memphis home page has no Book button at all.
                </Stat>
                <Stat value="1" label="template for all three">
                    The same agency built all three sites, so one better template fixes all three, and the next club after them.
                </Stat>
            </div>
        </Section>

        <Section title="Today and rebuilt" intro="Left: each club's home page as it loaded on Dec 30, 2026. Right: the same club on the new template. Open any of them and click around.">
            <Compare
                club="Coral Canyon"
                before={s("live-coral")}
                after={s("coral-home")}
                today="The first thing you see is a cart-policy pop-up over the hero. Book Tee Time leaves for a second website."
                rebuilt="Date and players sit in the hero. The cart policy is one line under the house rules on Visit."
                links={[
                    { label: "Home", to: coral("home") },
                    { label: "Mobile", to: coral("home-mobile") },
                    { label: "The course", to: coral("the-course") },
                    { label: "Visit", to: coral("visit") },
                ]}
            />
            <Compare
                club="The Ridges at Sand Creek"
                before={s("live-ridges")}
                after={s("ridges-home")}
                today={'A "Closed for the 2026 season" pop-up covers the page, and there\'s nothing to do next.'}
                rebuilt="The season notice is one line above the header, and it sells 2027 Players Passes. The page behind it still works."
                links={[
                    { label: "Home", to: ridges("home") },
                    { label: "Mobile", to: ridges("home-mobile") },
                    { label: "Rates", to: ridges("rates") },
                    { label: "Dine", to: ridges("dine") },
                ]}
            />
            <Compare
                club="Memphis Public Links"
                before={s("live-memphis")}
                after={s("memphis-home")}
                today='No way to book from the first screen. Each of the seven courses has its own page and its own rates. The footer still reads "ADDRESS GOES HERE".'
                rebuilt="Course, date and players sit in the hero. All seven courses book with one account, and their rates sit side by side."
                links={[
                    { label: "Home", to: memphis("home") },
                    { label: "Mobile", to: memphis("home-mobile") },
                    { label: "Courses", to: memphis("courses") },
                    { label: "Rates", to: memphis("rates") },
                ]}
            />
        </Section>

        <Section title="What we saw on the three live sites" intro="From the Dec 30 scrape of all three sites: logos, colours, photos, copy, menus and rates.">
            <Grid cols={3}>
                <Finding n={1} title="Booking is a separate website">
                    Every Book button leaves for fox.tenfore.golf: a different address, a different design and a different menu.
                </Finding>
                <Finding n={2} title="Same template, different menus">
                    Coral Canyon has 7 top-level items, and its Golf menu holds 9 links. The Ridges puts Shop in the main menu. Memphis keeps rates on each course page, so you can't compare them.
                </Finding>
                <Finding n={3} title="Pop-ups do the talking">
                    Coral Canyon opens on its cart policy. The Ridges opens on "Closed for the 2026 season". Both cover the page before a golfer has seen it.
                </Finding>
                <Finding n={4} title="Unfinished content">
                    The Memphis footer still reads "ADDRESS GOES HERE / PHONE GOES HERE". Coral Canyon lists slope and rating the wrong way round (the black tees should read 75.2 / 148).
                </Finding>
                <Finding n={5} title="Little for search or AI to read">
                    None of the three home pages has a description for search results. None describes a golf course, its rates or its hours as data. Rates and hours sit in images or long paragraphs.
                </Finding>
                <Finding n={6} title="Heavy first screens">
                    Video heroes load from a video site. Weather and review widgets are bolted on from other services.
                </Finding>
            </Grid>
            <Callout title="The good news:">all three have strong photography, real facts (designers, yardages, rates, hours) and clear brand colours. The problem is the structure, not the content.</Callout>
        </Section>

        <Section title="One menu for all three" intro="Every site now has the same pages in the same order. A club can rename one (The Course, Courses) or leave one out, but the order and what lives on each page stay the same.">
            <NavStrip items={["Play", "Rates", "Practice & Learn", "Events", "Dine", "Visit"]} actions={["Shop", "Account", "Book a tee time"]} />
            <Grid cols={4}>
                <ScreenCard src={s("ridges-home")} eyebrow="Home" title="Book from the first screen" links={[{ label: "Coral", to: coral("home") }, { label: "Ridges", to: ridges("home") }, { label: "Memphis", to: memphis("home") }]}>
                    Hero with the booking bar, next open tee times, key numbers, highlights, reviews and questions.
                </ScreenCard>
                <ScreenCard src={s("memphis-courses")} eyebrow="1 · Play" title="The course, or the courses" links={[{ label: "Coral", to: coral("the-course") }, { label: "Ridges", to: ridges("the-course") }, { label: "Memphis", to: memphis("courses") }, { label: "Audubon", to: memphis("audubon") }]}>
                    Designer, facts, tees, scorecard and gallery. Memphis gets an index of seven, then a page per course.
                </ScreenCard>
                <ScreenCard src={s("memphis-rates")} eyebrow="2 · Rates" title="Every price in one place" links={[{ label: "Coral", to: coral("rates") }, { label: "Ridges", to: ridges("rates") }, { label: "Memphis", to: memphis("rates") }]}>
                    Green fees, carts and passes. Memphis shows all seven courses side by side.
                </ScreenCard>
                <ScreenCard src={s("coral-practice")} eyebrow="3 · Practice & Learn" title="Range, lessons, juniors" links={[{ label: "Coral", to: coral("practice") }, { label: "Ridges", to: ridges("practice") }, { label: "Memphis", to: memphis("practice") }]}>
                    Driving range, lessons, leagues, junior golf and club fitting.
                </ScreenCard>
                <ScreenCard src={s("ridges-events")} eyebrow="4 · Events" title="Outings and celebrations" links={[{ label: "Coral", to: coral("events") }, { label: "Ridges", to: ridges("events") }, { label: "Memphis", to: memphis("events") }]}>
                    Tournaments, outings, weddings, the calendar and one inquiry form.
                </ScreenCard>
                <ScreenCard src={s("ridges-dine")} eyebrow="5 · Dine" title="Hours and order ahead" links={[{ label: "Coral", to: coral("dine") }, { label: "Ridges", to: ridges("dine") }]}>
                    Hours, highlights and ordering ahead. Memphis leaves this page out until Audubon's restaurant opens.
                </ScreenCard>
                <ScreenCard src={s("coral-visit")} eyebrow="6 · Visit" title="One answer per question" links={[{ label: "Coral", to: coral("visit") }, { label: "Ridges", to: ridges("visit") }, { label: "Memphis", to: memphis("visit") }]}>
                    Hours, directions, contact, house rules, questions and a contact form.
                </ScreenCard>
                <ScreenCard src={s("coral-home-mobile")} frame="phone" eyebrow="Every page" title="Works at 390px" links={[{ label: "Coral", to: coral("home-mobile") }, { label: "Ridges", to: ridges("home-mobile") }, { label: "Memphis", to: memphis("home-mobile") }]}>
                    The booking bar stacks, and the menu opens in place.
                </ScreenCard>
            </Grid>
            <h3 className="m-0 mt-8 mb-3 text-md font-semibold" style={{ color: "#14211a" }}>
                Where Coral Canyon's old Golf menu went
            </h3>
            <FoldMap
                rows={[
                    { from: ["Course Tour", "Photos & Videos", "Course Policies"], to: "Play" },
                    { from: ["Lessons", "Driving Range", "Rental Clubs", "Club Fitting Events"], to: "Practice & Learn" },
                    { from: ["Tournaments & Outings", "Stay & Play"], to: "Events" },
                    { from: ["Ship Sticks"], to: "Rates › Extras" },
                ]}
            />
        </Section>

        <Section title="One template, three looks" intro="Each club is one config file of content and facts, plus four switches. The club's main colour becomes the whole colour ramp: buttons, links, focus rings and every Crane Web page.">
            <Grid cols={3}>
                {LOOKS.map((look) => (
                    <LookCard key={look.name} look={look} />
                ))}
            </Grid>
            <div className="mt-4">
                <DocTable
                    columns={["Switch", "Options", "What it changes"]}
                    widths={["18%", "34%"]}
                    rows={[
                        ["Headline face", "Serif or uppercase sans", "Page titles and section headings. Body text is always the same sans."],
                        ["Corners", "Sharp, soft or pill", "Buttons and one-line fields follow it fully. Tall boxes (text areas, tiles) stop at a gentle curve."],
                        ["Page colour", "Sand, white or mist", "The page background, including the tee sheet and checkout."],
                        ["Header", "Light or club colour", "Colour logo on the page colour, or white logo on the club's colour."],
                    ]}
                />
            </div>
        </Section>

        <Section title="Booking, built in" intro="Tee times, checkout, shop and account open at coralcanyongolf.com/tee-times, not on a second site. Crane Web's pages render inside the club's own header, footer and colours.">
            <Flow
                steps={[
                    { src: s("coral-home"), title: "Pick a date on the home page", body: "Date and players in the hero open the tee sheet already filtered. The header button is on every page.", to: coral("home") },
                    { src: s("coral-next-times"), title: "Or take the next open time", body: "The next six open times sit under the hero. One click goes straight to checkout.", to: coral("home") },
                    { src: s("coral-tee-times"), title: "The tee sheet, in club colours", body: "Crane Web's tee sheet, on the club's address, in the club's type and colour.", to: coral("tee-times") },
                    { src: s("coral-checkout"), title: "Check out without leaving", body: "Same logo, same address bar, all the way to the confirmation.", to: coral("checkout") },
                ]}
            />
            <div className="mt-4">
                <Grid cols={3}>
                    <ScreenCard src={s("memphis-tee-sticky")} eyebrow="Multi-course" title="Seven courses, one account" links={[{ label: "Memphis tee times", to: memphis("tee-times") }]}>
                        The course picker sits in the booking bar, on the home page and on every course page.
                    </ScreenCard>
                    <ScreenCard src={s("ridges-rates")} eyebrow="Prices match" title="The rate card is the tee sheet" links={[{ label: "Ridges rates", to: ridges("rates") }, { label: "Ridges tee times", to: ridges("tee-times") }]}>
                        The Ridges and Memphis tee sheets use each course's published rates, so the price on Rates is the price at checkout.
                    </ScreenCard>
                    <ScreenCard src={s("coral-rates")} eyebrow="No rate card?" title="Rates read from the tee sheet" links={[{ label: "Coral rates", to: coral("rates") }]}>
                        Coral Canyon doesn't publish a rate card, so its Rates page reads prices from the tee sheet.
                    </ScreenCard>
                </Grid>
            </div>
        </Section>

        <Section title="Two ways to plug in" intro="Not every club will want a site we host, so booking comes in two forms.">
            <Grid cols={2}>
                <Option
                    letter="A"
                    title="We host the site"
                    src={s("ridges-home")}
                    forWho="clubs whose site is weak today, or who want one bill and one login."
                    links={[
                        { label: "Coral Canyon", to: coral("home") },
                        { label: "The Ridges", to: ridges("home") },
                        { label: "Memphis", to: memphis("home") },
                    ]}
                >
                    The full template with booking built in: the three prototypes above. The club gives us content; we give them the site.
                </Option>
                <Option
                    letter="B"
                    title="The club keeps its site"
                    src={s("overlay-ridges")}
                    forWho="clubs happy with their site, or tied to an agency contract."
                    links={[
                        { label: "Overlay", to: widget("overlay-ridges") },
                        { label: "Card", to: widget("ridges-card") },
                        { label: "Wide", to: widget("wide-filter") },
                    ]}
                >
                    One line of code puts live tee times on the page they already have, in their colour. Shown here over The Ridges' current site.
                </Option>
            </Grid>
        </Section>

        <Section title="The booking widget" intro="Guests and date are dropdowns, the bookable week stays open, and the last tile is Notify me. It takes the club's colour, corners and logo from the same config as the full site.">
            <Grid cols={3}>
                <Shot src={s("widget-coral")} title="Card · Coral Canyon" tag="400px" links={[{ label: "Open it", to: widget("coral-canyon-card") }]}>
                    Sharp corners, the club's brown. Fits a sidebar or a column.
                </Shot>
                <Shot src={s("widget-ridges")} title="Card · The Ridges" tag="400px" links={[{ label: "Open it", to: widget("ridges-card") }]}>
                    The same widget with pill corners and the club's green.
                </Shot>
                <Shot src={s("widget-memphis")} title="Card · Memphis" tag="Course picker" links={[{ label: "Open it", to: widget("memphis-card") }]}>
                    Clubs with several courses get a course dropdown on top.
                </Shot>
            </Grid>

            <h3 className="m-0 mt-8 mb-1 text-md font-semibold" style={{ color: "#14211a" }}>
                Three wide layouts to compare
            </h3>
            <Lead>For a full-width band on a club's home page. Same parts, arranged three ways.</Lead>
            <Grid cols={3}>
                <Shot src={s("widget-bar")} title="A · Week strip" tag="960px" links={[{ label: "Open it", to: widget("coral-canyon-bar") }]}>
                    Fields in a row, the week, then one long run of times. The shortest of the three.
                </Shot>
                <Shot src={s("widget-split")} title="B · Calendar open" tag="960px" links={[{ label: "Coral", to: widget("wide-calendar") }, { label: "Memphis", to: widget("wide-calendar-memphis") }]}>
                    The month on the left with a price under each day, that day's times on the right.
                </Shot>
                <Shot src={s("widget-filter")} title="C · One bar, grouped times" tag="960px" links={[{ label: "Ridges", to: widget("wide-filter") }, { label: "Memphis", to: widget("wide-filter-memphis") }]}>
                    Guests, Date and Time in one bar. Times sit under Morning, Afternoon and Twilight.
                </Shot>
            </Grid>

            <h3 className="m-0 mt-8 mb-1 text-md font-semibold" style={{ color: "#14211a" }}>
                Or an overlay
            </h3>
            <Lead>The script adds one Book a tee time button to the club's page. Pressing it opens the widget as a dialog, with the club's own booking notes on top and its address and phone underneath. The pictures behind are the clubs' real sites.</Lead>
            <Grid cols={2}>
                <Shot src={s("overlay-coral")} bare title="Overlay · Coral Canyon" links={[{ label: "Open it", to: widget("overlay-coral") }, { label: "Closed, button only", to: widget("overlay-closed") }]}>
                    "Need to know" carries the cart policy that is a pop-up on the site today.
                </Shot>
                <Shot src={s("overlay-memphis")} bare title="Overlay · Memphis Public Links" links={[{ label: "Open it", to: widget("overlay-memphis") }, { label: "The Ridges", to: widget("overlay-ridges") }]}>
                    A course picker above the bar. This gives the Memphis home page its first Book button.
                </Shot>
            </Grid>

            <h3 className="m-0 mt-8 mb-1 text-md font-semibold" style={{ color: "#14211a" }}>
                Notify me
            </h3>
            <Lead>When the time a golfer wants is gone, the last tile takes a mobile number and a time of day, and sends one text per opening.</Lead>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr_1.3fr]">
                <Shot src={s("widget-notify")} title="1 · Ask" links={[{ label: "Try it", to: widget("memphis-card") }]}>
                    Time of day and a mobile number. Nothing else.
                </Shot>
                <Shot src={s("widget-notify-done")} title="2 · Confirm">
                    The confirmation repeats the course, day and party size.
                </Shot>
                <div className="flex flex-col gap-4">
                    <CodeBlock label="What the club pastes in">{SNIPPET}</CodeBlock>
                    <ListCard
                        title="What the widget does"
                        tone="plain"
                        items={["Shows live tee times for 7 days, in the club's colour and corners.", "Opens checkout on the club's booking address, signed in to the same account as the app.", "Always shows the TenFore logo next to Powered by."]}
                    />
                </div>
            </div>
        </Section>

        <Section title="On a TenFore listing page" intro="The same widget, without its header, sits in the side rail of a club page on tenfore.golf/clubs. The template comes from Sagamore Spring's page; the three clubs fill it from the same config as their sites.">
            <Grid cols={4}>
                <ScreenCard src={s("listing-sagamore")} eyebrow="Template" title="Sagamore Spring" links={[{ label: "Open it", to: listing("sagamore") }]}>
                    Photos, tabs, what to book, events, the restaurant, reviews and details, with booking in the rail.
                </ScreenCard>
                <ScreenCard src={s("listing-sagamore-mobile")} frame="phone" eyebrow="Mobile" title="Booking comes first" links={[{ label: "Open it", to: listing("sagamore-mobile") }]}>
                    At 390px the widget moves above the page content.
                </ScreenCard>
                <ScreenCard src={s("listing-menu")} eyebrow="Restaurant" title="Menus in the page" links={[{ label: "Open it", to: listing("sagamore") }]}>
                    Five menus as real text, so a golfer (or a search engine) can read them.
                </ScreenCard>
                <ScreenCard src={s("listing-memphis")} eyebrow="Applied" title="The three clubs" links={[{ label: "Coral", to: listing("coral-canyon") }, { label: "Ridges", to: listing("ridges") }, { label: "Memphis", to: listing("memphis") }]}>
                    Each listing is built from the club's site config. Memphis keeps its course picker.
                </ScreenCard>
            </Grid>
        </Section>

        <Section title="Ready for search and AI">
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
                <div className="flex flex-col gap-4">
                    <ListCard
                        title="What each page carries"
                        tone="mint"
                        items={[
                            "Real text everywhere: rates in tables, hours in lists, questions and answers in the page.",
                            <>
                                Each home page describes the club as a <strong>golf course</strong>: name, address, phone, hours and a Book a tee time action.
                            </>,
                            <>
                                Each Visit page marks up its <strong>questions and answers</strong>.
                            </>,
                            "One address per club, so links and reviews build up on the club's own site.",
                        ]}
                    />
                    <Callout title="What that buys:">a search engine or an AI assistant can answer "how much is twilight at The Ridges?" from the page, and offer the booking link with it.</Callout>
                </div>
                <CodeBlock label="In The Ridges' home page (shortened)">{SCHEMA}</CodeBlock>
            </div>
        </Section>

        <Section title="Golfer experience principles">
            <Principles
                items={[
                    { title: "Book from anywhere in two taps", body: "The booking bar, the next open times and the header button are always in reach." },
                    { title: "Never leave the club's website", body: "Same logo, same colours, same address bar, all the way to the confirmation." },
                    { title: "One answer per question", body: "One rates page, one hours list, one set of questions." },
                    { title: "Show what's open now", body: "Real times and prices, not just a Book button." },
                    { title: "Mobile first", body: "Every page works at 390px. The booking bar stacks and the menu opens in place." },
                ]}
            />
        </Section>

        <Section title="What's real and what's a placeholder">
            <Grid cols={2}>
                <ListCard
                    title="Real, from the clubs' own sites"
                    tone="mint"
                    items={["Logos, colours and photos.", "Course facts, tees and Coral Canyon's scorecard.", "Rates for The Ridges and Memphis, hours and addresses.", "The pictures of today's sites, taken Dec 30, 2026."]}
                />
                <ListCard
                    title="Placeholders"
                    tone="amber"
                    items={[
                        "555 phone numbers and example.com emails.",
                        "Calendar dates, menu details and the Coral Canyon restaurant name.",
                        "Reviews for The Ridges and Memphis, tagged Sample. Coral Canyon's are short paraphrases of public reviews.",
                        "Coral Canyon and Sagamore tee times use Crane's sample prices. The shop and checkout data are Crane's sample data.",
                        "Sagamore's listing (menus, events, reviews, rating) is the template's own content.",
                    ]}
                />
            </Grid>
        </Section>

        <Section title="Decisions to make in review">
            <Grid cols={2}>
                <Decision
                    question="Which wide widget do we lead with?"
                    options={["A · Week strip: the shortest, closest to the card.", "B · Calendar open: best when golfers plan days ahead.", "C · One bar, grouped times: best when a club has many times a day."]}
                    links={[
                        { label: "A", to: widget("coral-canyon-bar") },
                        { label: "B", to: widget("wide-calendar") },
                        { label: "C", to: widget("wide-filter") },
                    ]}
                />
                <Decision
                    question="In the page, or as an overlay?"
                    options={["In the page: times are visible without a click.", "Overlay: one button, nothing else changes on the club's site."]}
                    links={[
                        { label: "Card", to: widget("coral-canyon-card") },
                        { label: "Overlay", to: widget("overlay-coral") },
                    ]}
                />
                <Decision question="Which switches stay open to clubs?" options={["All four: headline face, corners, page colour, header.", "Colour and logo only, with the rest fixed per template."]} links={[{ label: "Compare the three", to: ridges("home") }]} />
                <Decision question="Which club is the pilot, and does it want A or B?" options={["A · We host the site.", "B · The club keeps its site and adds the widget."]} />
            </Grid>
            <div className="mt-6">
                <Steps
                    steps={[
                        { label: "Dec 29", status: "done", title: "The call", body: "A few polished templates, filled with each course's content." },
                        { label: "Dec 30", status: "now", title: "Working prototypes", body: "Three sites, the widget in six shapes and the listing page, all in this Storybook." },
                        { label: "This week", status: "next", title: "Review", body: "Walk through with Jared and Jonathan, and settle the four decisions above." },
                        { label: "Jan 7", status: "next", title: "Weston is back", body: "Pick the pilot club and the option it wants." },
                    ]}
                />
            </div>
        </Section>
    </DocPage>
);
