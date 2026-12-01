import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BrandedPunchCard } from "@/components/punch-cards/branded-punch-card";
import { PunchDots } from "@/components/punch-cards/punch-card-parts";
import { ClubTheme } from "@/components/club-theme/club-theme";
import { CLUB_PROFILES, type ClubProfile } from "@/data/club-profiles";
import { CLUB_PALETTES, paletteById, paletteRamp } from "@/data/club-themes";
import { courseById } from "@/data/crane";
import { CLUB_PUNCH_LOOKS, PUNCH_CARD_DESIGNS, PUNCH_MARKS, lookMark, punchDesignById, punchLookFor, type PunchCardLook, type PunchDesignId, type PunchMarkId } from "@/data/punch-card-designs";
import { GOLFER_PUNCH_CARDS, type PunchItem } from "@/data/punch-card-use";
import { clubName } from "@/screens/club";
import { PunchCardPage } from "@/screens/web/browse/gift-card-page";
import { BrowseOutlet } from "@/screens/web/browse/browse-routes";
import { cx } from "@/utils/cx";
import { WebScreen } from "../crane-web/web-story-kit";
import conceptLounge from "./images/punch-card-concepts/lounge.webp";
import conceptPhoto from "./images/punch-card-concepts/photo.webp";
import conceptRange from "./images/punch-card-concepts/range.webp";
import conceptScorecard from "./images/punch-card-concepts/scorecard.webp";
import conceptTopo from "./images/punch-card-concepts/topo.webp";

/**
 * Branded punch cards (Dec 1, 2026): five modular designs a course picks in Buck, tinted with its App
 * appearance palette and carrying its logo, name and (Photo) hero photo. Punches come from the real card
 * item via `punchSlots`, the same helper the wallet dots use. Art direction and textures: Higgsfield.
 */
const meta: Meta = {
    title: "Explorations/Club customization/Punch cards",
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

/* ------------------------------------------------------------------ */
/* Sample data                                                          */
/* ------------------------------------------------------------------ */

const club = (courseId: string): ClubProfile => CLUB_PROFILES.find((c) => c.courseId === courseId)!;

/** What each sample club's card is for, so every design shows a real use. */
const SAMPLE: Record<string, { title: string; item: PunchItem; number: string }> = {
    "sagamore-spring": { title: "Golf & Range Card", number: "19581", item: { id: "s", kind: "round", label: "Any round", total: 20, used: 6, held: 1 } },
    "falls-road": { title: "Punch Card", number: "30112", item: { id: "m", kind: "round", label: "10 rounds", total: 10, used: 4 } },
    "kettle-hills": { title: "Range Card", number: "41207", item: { id: "k", kind: "product", label: "Range buckets", total: 10, used: 3 } },
    "memorial-park": { title: "Green Fees", number: "52690", item: { id: "p", kind: "round", label: "Any round", total: 8, used: 5 } },
    flogolf: { title: "Sim Bay Pass", number: "20417", item: { id: "f", kind: "activity", label: "Any activity", total: 8, used: 5, held: 1 } },
};

const CLUB_IDS = Object.keys(CLUB_PUNCH_LOOKS);
const CLUB_LABEL: Record<string, string> = { "sagamore-spring": "Sagamore Spring", "falls-road": "MCG", "kettle-hills": "Kettle Hills", "memorial-park": "Memorial Park", flogolf: "FloGolf" };

const Page = ({ title, intro, children, className }: { title: string; intro?: ReactNode; children: ReactNode; className?: string }) => (
    <div className={cx("min-h-screen bg-secondary p-8", className)}>
        <h1 className="text-display-xs font-semibold text-primary">{title}</h1>
        {intro && <p className="mt-2 max-w-3xl text-md text-tertiary">{intro}</p>}
        <div className="mt-8">{children}</div>
    </div>
);

const Swatch = ({ paletteId }: { paletteId: string }) => (
    <span className="inline-flex items-center gap-1.5 text-xs text-tertiary">
        <span className="size-3 rounded-full ring-1 ring-black/10" style={{ background: paletteRamp(paletteId)[600] }} />
        {paletteById(paletteId).name}
    </span>
);

/* ------------------------------------------------------------------ */
/* 1. The five designs                                                  */
/* ------------------------------------------------------------------ */

/** Each design on the sample club it suits, with what it is and who it's for. */
export const FiveDesigns: Story = {
    name: "The five designs",
    render: () => (
        <Page
            title="Five punch card designs"
            intro="A course picks a design and a punch style in Buck. Everything else comes from its App appearance: palette, logo, name and hero photo. Any design works with any of the 12 palettes, and any punch style works on any design."
        >
            <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
                {CLUB_IDS.map((id) => {
                    const p = club(id);
                    const look = CLUB_PUNCH_LOOKS[id];
                    const d = punchDesignById(look.design);
                    const s = SAMPLE[id];
                    return (
                        <figure key={id} className="flex flex-col">
                            <BrandedPunchCard profile={p} look={look} item={s.item} title={s.title} number={s.number} />
                            <figcaption className="mt-4">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <h2 className="text-lg font-semibold text-primary">{d.name}</h2>
                                    <span className="text-xs font-medium text-quaternary">{PUNCH_MARKS.find((m) => m.id === lookMark(look))!.name} punches</span>
                                </div>
                                <p className="mt-1 text-sm text-tertiary">{d.blurb}</p>
                                <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-tertiary">
                                    <span>
                                        <span className="font-semibold text-secondary">Best for</span> {d.bestFor.toLowerCase()}
                                    </span>
                                    <span>·</span>
                                    <span>{clubName(p, courseById(p.courseId))}</span>
                                    <Swatch paletteId={p.paletteId} />
                                </p>
                            </figcaption>
                        </figure>
                    );
                })}
            </div>
        </Page>
    ),
};

/* ------------------------------------------------------------------ */
/* 2. Customize                                                         */
/* ------------------------------------------------------------------ */

const Chips = <T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; name: ReactNode }[]; onChange: (v: T) => void }) => (
    <fieldset>
        <legend className="mb-2 text-xs font-semibold tracking-wide text-tertiary uppercase">{label}</legend>
        <div className="flex flex-wrap gap-1.5">
            {options.map((o) => (
                <button
                    key={o.id}
                    type="button"
                    aria-pressed={o.id === value}
                    onClick={() => onChange(o.id)}
                    className={cx(
                        "cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition duration-100 ease-linear ring-inset outline-none focus-visible:ring-4 focus-visible:ring-brand-300/60",
                        o.id === value ? "bg-brand-solid text-white ring-transparent" : "bg-primary text-secondary ring-secondary hover:bg-primary_hover",
                    )}
                >
                    {o.name}
                </button>
            ))}
        </div>
    </fieldset>
);

const Stepper = ({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) => (
    <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-secondary">{label}</span>
        <span className="inline-flex items-center gap-1">
            <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="size-7 cursor-pointer rounded-md bg-primary text-secondary ring-1 ring-secondary ring-inset disabled:cursor-not-allowed disabled:opacity-50">
                −
            </button>
            <span className="w-7 text-center text-sm font-semibold text-primary tabular-nums">{value}</span>
            <button type="button" aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="size-7 cursor-pointer rounded-md bg-primary text-secondary ring-1 ring-secondary ring-inset disabled:cursor-not-allowed disabled:opacity-50">
                +
            </button>
        </span>
    </div>
);

const Customizer = () => {
    const [clubId, setClubId] = useState("sagamore-spring");
    const [design, setDesign] = useState<PunchDesignId>(CLUB_PUNCH_LOOKS[clubId].design);
    const [mark, setMark] = useState<PunchMarkId | "auto">("auto");
    const [palette, setPalette] = useState<string>("club");
    const [total, setTotal] = useState(10);
    const [used, setUsed] = useState(3);
    const [held, setHeld] = useState(1);
    const [pending, setPending] = useState(0);

    const p = club(clubId);
    const look: PunchCardLook = { design, mark: mark === "auto" ? undefined : mark };
    const u = Math.min(used, total);
    const h = Math.min(held, total - u);
    const item: PunchItem = { id: "custom", kind: "round", label: "Any round", total, used: u, held: h };
    const paletteId = palette === "club" ? p.paletteId : palette;
    const pickClub = (id: string) => {
        setClubId(id);
        setDesign(CLUB_PUNCH_LOOKS[id].design);
        setMark("auto");
        setPalette("club");
    };

    return (
        <Page title="Customize a punch card" intro="The dials a course gets in Buck (design, punch style), plus the club's own palette, logo and name. The punches are a real card item: change used, held and this booking and the card, the dots and the counts all follow.">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[360px_1fr]">
                <div className="flex flex-col gap-6 rounded-xl bg-primary p-5 ring-1 ring-secondary ring-inset">
                    <Chips label="Club" value={clubId} onChange={pickClub} options={CLUB_IDS.map((id) => ({ id, name: CLUB_LABEL[id] }))} />
                    <Chips label="Design" value={design} onChange={setDesign} options={PUNCH_CARD_DESIGNS.map((d) => ({ id: d.id, name: d.name }))} />
                    <Chips
                        label="Punch style"
                        value={mark}
                        onChange={setMark}
                        options={[{ id: "auto" as const, name: `Design's own (${PUNCH_MARKS.find((m) => m.id === punchDesignById(design).defaultMark)!.name})` }, ...PUNCH_MARKS.map((m) => ({ id: m.id, name: m.name }))]}
                    />
                    <Chips
                        label="Palette"
                        value={palette}
                        onChange={setPalette}
                        options={[{ id: "club", name: `Club's (${paletteById(p.paletteId).name})` }, ...CLUB_PALETTES.map((x) => ({ id: x.id, name: <Swatch paletteId={x.id} /> }))]}
                    />
                    <Chips
                        label="Punches on the card"
                        value={String(total)}
                        onChange={(v) => setTotal(Number(v))}
                        options={[5, 8, 10, 12, 20].map((n) => ({ id: String(n), name: n }))}
                    />
                    <div className="flex flex-col gap-2">
                        <Stepper label="Used" value={u} min={0} max={total} onChange={setUsed} />
                        <Stepper label="Held by a booking" value={h} min={0} max={total - u} onChange={setHeld} />
                        <Stepper label="This booking" value={pending} min={0} max={Math.max(0, total - u - h)} onChange={setPending} />
                    </div>
                </div>
                <div className="flex flex-col gap-8">
                    <BrandedPunchCard profile={p} look={look} item={item} title="Golf Card" number="19581" pending={pending} paletteId={paletteId} className="max-w-[560px]" />
                    <div className="max-w-[560px] rounded-xl bg-primary p-5 ring-1 ring-secondary ring-inset">
                        <p className="text-xs font-semibold tracking-wide text-tertiary uppercase">The same item in the app's dots</p>
                        <ClubTheme paletteId={paletteId}>
                            <PunchDots item={item} pending={pending} className="mt-3" />
                        </ClubTheme>
                    </div>
                    <div className="flex flex-wrap items-end gap-5">
                        <BrandedPunchCard profile={p} look={look} item={item} title="Golf Card" pending={pending} paletteId={paletteId} width={260} />
                        <BrandedPunchCard profile={p} look={look} item={item} title="Golf Card" pending={pending} paletteId={paletteId} width={180} />
                    </div>
                </div>
            </div>
        </Page>
    );
};

/** Pick a club, design, punch style, palette and punch counts. */
export const Customize: Story = { name: "Customize", render: () => <Customizer /> };

/* ------------------------------------------------------------------ */
/* 3. Every club × every design                                         */
/* ------------------------------------------------------------------ */

/** The modular promise: every design in every club's palette, logo and name. */
export const EveryClubEveryDesign: Story = {
    name: "Every club × every design",
    render: () => (
        <Page title="Every club, every design" intro="Rows are the five sample clubs in their own palettes; columns are the five designs with their own punch style. Nothing is drawn per club.">
            <div className="overflow-x-auto">
                <table className="border-separate border-spacing-4">
                    <thead>
                        <tr>
                            <th />
                            {PUNCH_CARD_DESIGNS.map((d) => (
                                <th key={d.id} className="text-left text-sm font-semibold text-primary">
                                    {d.name}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {CLUB_IDS.map((id) => {
                            const p = club(id);
                            const s = SAMPLE[id];
                            return (
                                <tr key={id}>
                                    <th className="w-32 pr-2 text-left align-middle text-sm font-semibold text-secondary">
                                        {CLUB_LABEL[id]}
                                        <div className="mt-1">
                                            <Swatch paletteId={p.paletteId} />
                                        </div>
                                    </th>
                                    {PUNCH_CARD_DESIGNS.map((d) => (
                                        <td key={d.id}>
                                            <BrandedPunchCard profile={p} look={{ design: d.id }} item={s.item} title={s.title} number={s.number} width={270} />
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </Page>
    ),
};

/* ------------------------------------------------------------------ */
/* 4. Punch styles                                                      */
/* ------------------------------------------------------------------ */

/** Every punch style on every design (Sagamore's palette), so a course can mix them. */
export const PunchStyles: Story = {
    name: "Punch styles × designs",
    render: () => {
        const p = club("falls-road");
        const s = SAMPLE["falls-road"];
        const item: PunchItem = { ...s.item, used: 4, held: 1 };
        return (
            <Page title="Punch styles on every design" intro="Columns are the five punch styles; the highlighted card in each row is the design's own. Each shows 4 used, 1 held by a booking, 5 left (MCG, Fairway palette).">
                <div className="overflow-x-auto">
                    <table className="border-separate border-spacing-4">
                        <thead>
                            <tr>
                                <th />
                                {PUNCH_MARKS.map((m) => (
                                    <th key={m.id} className="text-left text-sm font-semibold text-primary">
                                        {m.name}
                                        <div className="max-w-[240px] text-xs font-normal text-tertiary">{m.blurb}</div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {PUNCH_CARD_DESIGNS.map((d) => (
                                <tr key={d.id}>
                                    <th className="w-24 text-left text-sm font-semibold text-secondary">{d.name}</th>
                                    {PUNCH_MARKS.map((m) => (
                                        <td key={m.id}>
                                            <div className={cx("rounded-[18px] p-1.5", m.id === d.defaultMark && "ring-2 ring-brand")}>
                                                <BrandedPunchCard profile={p} look={{ design: d.id, mark: m.id }} item={item} title={s.title} width={250} />
                                            </div>
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Page>
        );
    },
};

/* ------------------------------------------------------------------ */
/* 5. States                                                            */
/* ------------------------------------------------------------------ */

const STATES: { label: string; item: PunchItem; pending?: number }[] = [
    { label: "Just bought: 10 left", item: { id: "a", kind: "round", label: "Any round", total: 10, used: 0 } },
    { label: "3 used, 1 held, this booking takes 1", item: { id: "b", kind: "activity", label: "Any activity", total: 8, used: 3, held: 1 }, pending: 1 },
    { label: "Last punch", item: { id: "c", kind: "round", label: "Any round", total: 5, used: 4 } },
    { label: "All used", item: { id: "d", kind: "round", label: "Any round", total: 10, used: 10 } },
    { label: "20 punches", item: { id: "e", kind: "round", label: "Any round", total: 20, used: 7, held: 2 } },
    { label: "12 punches", item: { id: "f", kind: "product", label: "Large Range Bucket", total: 12, used: 5 } },
];

/** One row per design: new, held + this booking, last punch, all used, 20 and 12 punches. */
export const PunchStates: Story = {
    name: "Punch states",
    render: () => (
        <Page title="Every state, every design" intro="Used (filled, checked), held by an upcoming bay booking (ring), this booking (dashed) and left. Layouts adapt from 5 to 20 punches: one row up to 10, two after.">
            <div className="flex flex-col gap-10">
                {PUNCH_CARD_DESIGNS.map((d) => {
                    const id = Object.entries(CLUB_PUNCH_LOOKS).find(([, l]) => l.design === d.id)![0];
                    return (
                        <section key={d.id}>
                            <h2 className="mb-3 text-md font-semibold text-primary">
                                {d.name} <span className="font-normal text-tertiary">· {CLUB_LABEL[id]}</span>
                            </h2>
                            <div className="flex flex-wrap gap-5">
                                {STATES.map((st) => (
                                    <figure key={st.label}>
                                        <BrandedPunchCard profile={club(id)} look={{ design: d.id }} item={st.item} pending={st.pending} title={SAMPLE[id].title} width={250} />
                                        <figcaption className="mt-2 text-xs text-tertiary">{st.label}</figcaption>
                                    </figure>
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>
        </Page>
    ),
};

/* ------------------------------------------------------------------ */
/* 6. The golfer's real cards                                           */
/* ------------------------------------------------------------------ */

/** The sample golfer's two cards from punch-card-use.ts (the Nov 30 flows), one card per item, in Sagamore's Scorecard. */
export const RealCards: Story = {
    name: "The golfer's cards (live data)",
    render: () => {
        const p = club("sagamore-spring");
        return (
            <Page title="The golfer's own cards" intro="GOLFER_PUNCH_CARDS, the data behind checkout, tee times and bays: Golf & Range Card (17 of 20 rounds, 8 of 10 buckets) and Simulator Membership (5 used, 1 held by the Oct 12 bay). One face per item, in Sagamore's design.">
                <div className="flex flex-col gap-10">
                    {[{ id: "sagamore-spring" }, { id: "flogolf" }].map(({ id }) => (
                        <div key={id} className="flex flex-wrap gap-6">
                            {GOLFER_PUNCH_CARDS.flatMap((c) =>
                                c.items.map((i) => <BrandedPunchCard key={`${id}-${i.id}`} profile={id === "sagamore-spring" ? p : club(id)} look={punchLookFor(id)} item={i} title={c.name} number={c.number} width={360} />),
                            )}
                        </div>
                    ))}
                </div>
            </Page>
        );
    },
};

/* ------------------------------------------------------------------ */
/* 7. Concept art                                                       */
/* ------------------------------------------------------------------ */

const CONCEPTS: Record<PunchDesignId, string> = { scorecard: conceptScorecard, topo: conceptTopo, range: conceptRange, photo: conceptPhoto, lounge: conceptLounge };

/** Higgsfield concept boards (left) next to the coded card (right). The concepts set direction; the code is what ships. */
export const ConceptArt: Story = {
    name: "Concept art (Higgsfield)",
    render: () => (
        <Page
            title="From concept to code"
            intro="Five concept boards from Higgsfield (GPT Image 2.6, Dec 1) set the direction, with placeholder clubs. The coded card beside each uses the same idea with a real club's palette, logo and punches. The paper, contour, dimple and lounge textures are also Higgsfield, generated grayscale so any palette can tint them."
        >
            <div className="flex flex-col gap-8">
                {CLUB_IDS.map((id) => {
                    const look = CLUB_PUNCH_LOOKS[id];
                    const s = SAMPLE[id];
                    return (
                        <div key={id} className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
                            <figure>
                                <img src={CONCEPTS[look.design]} alt={`${punchDesignById(look.design).name} concept`} className="w-full rounded-xl ring-1 ring-secondary" />
                                <figcaption className="mt-2 text-xs text-tertiary">Concept · {punchDesignById(look.design).name}</figcaption>
                            </figure>
                            <figure className="px-6">
                                <BrandedPunchCard profile={club(id)} look={look} item={s.item} title={s.title} number={s.number} />
                                <figcaption className="mt-3 text-xs text-tertiary">Coded · {CLUB_LABEL[id]}</figcaption>
                            </figure>
                        </div>
                    );
                })}
            </div>
        </Page>
    ),
};

/* ------------------------------------------------------------------ */
/* 8. In the shop                                                       */
/* ------------------------------------------------------------------ */

const ShopIn = ({ courseId }: { courseId: string }) => (
    <ClubTheme paletteId={club(courseId).paletteId}>
        <WebScreen path="/shop/punch-cards" courseId={courseId}>
            <BrowseOutlet initial={<PunchCardPage />} initialPath="/shop/punch-cards" />
        </WebScreen>
    </ClubTheme>
);

/** Crane Web's /shop/punch-cards at each club: the page takes the club's palette, the card its design. */
export const ShopSagamore: Story = { name: "Shop · Sagamore Spring (Scorecard)", render: () => <ShopIn courseId="sagamore-spring" /> };
export const ShopMcg: Story = { name: "Shop · MCG (Topo)", render: () => <ShopIn courseId="falls-road" /> };
export const ShopKettleHills: Story = { name: "Shop · Kettle Hills (Range)", render: () => <ShopIn courseId="kettle-hills" /> };
export const ShopMemorialPark: Story = { name: "Shop · Memorial Park (Photo)", render: () => <ShopIn courseId="memorial-park" /> };
export const ShopFloGolf: Story = { name: "Shop · FloGolf (Lounge)", render: () => <ShopIn courseId="flogolf" /> };
