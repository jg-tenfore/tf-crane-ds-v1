/**
 * Branded punch cards (Explorations › Club customization › Punch cards, Dec 1, 2026).
 *
 * The same curated approach as the club's palette and hero photo: a course never draws its own card.
 * It picks one of five designs and one of five punch styles in Buck. The card then takes everything
 * else from the club's App appearance: the palette (any of the 12, so the ramp is contrast-checked),
 * the logo and name, and for the Photo design the hero photo. The punches come from the card's real
 * data (`punchSlots` in punch-card-use.ts: used, held, this booking, left), so a branded card always
 * agrees with the dots on the wallet, the checkout and the bay booking.
 *
 * Art direction and textures: Higgsfield (GPT Image 2.6), Dec 1, 2026. The textures are grayscale and
 * carry no text or logos, so the club's palette tints them.
 */

export type PunchDesignId = "scorecard" | "topo" | "range" | "photo" | "lounge";
export type PunchMarkId = "stamp" | "hole" | "ball" | "chip" | "bar";

export interface PunchCardDesign {
    id: PunchDesignId;
    name: string;
    /** One line for the picker. */
    blurb: string;
    /** The kind of club it suits. */
    bestFor: string;
    /** The punch style it ships with (any style works on any design). */
    defaultMark: PunchMarkId;
    /** The card's own surface: punches and text pick light-on-dark or dark-on-light from this. */
    surface: "light" | "dark";
}

export const PUNCH_CARD_DESIGNS: PunchCardDesign[] = [
    {
        id: "scorecard",
        name: "Scorecard",
        blurb: "Cream letterpress paper, ruled like a scorecard, each punch a numbered box stamped in the club's ink.",
        bestFor: "Private and historic clubs",
        defaultMark: "stamp",
        surface: "light",
    },
    {
        id: "topo",
        name: "Topo",
        blurb: "A solid card in the club's colour with the contour lines of a green, and punches that read as holes punched through it.",
        bestFor: "Public courses and county systems",
        defaultMark: "hole",
        surface: "dark",
    },
    {
        id: "range",
        name: "Range",
        blurb: "Embossed golf-ball dimples across the card. Each punch is a ball: white until it's used, then the club's colour.",
        bestFor: "Ranges, buckets and family courses",
        defaultMark: "ball",
        surface: "dark",
    },
    {
        id: "photo",
        name: "Photo",
        blurb: "The club's hero photo with a shade in its colour, and glass punches across the bottom. No photo: TenFore's default set.",
        bestFor: "Destination and resort courses",
        defaultMark: "chip",
        surface: "dark",
    },
    {
        id: "lounge",
        name: "Lounge",
        blurb: "Night mode: near-black with a glow in the club's colour, and punches as a lit meter like a launch monitor.",
        bestFor: "Simulator lounges and indoor golf",
        defaultMark: "bar",
        surface: "dark",
    },
];

export const PUNCH_MARKS: { id: PunchMarkId; name: string; blurb: string }[] = [
    { id: "stamp", name: "Stamp", blurb: "An ink stamp with a check, slightly off-square like a real one." },
    { id: "hole", name: "Punched hole", blurb: "A hole through the card; unused punches are a ring." },
    { id: "ball", name: "Golf ball", blurb: "A white ball, turned the club's colour when used." },
    { id: "chip", name: "Glass chip", blurb: "Frosted glass that turns solid white when used." },
    { id: "bar", name: "Meter", blurb: "Segments of a bar that light up as punches are used." },
];

export const DEFAULT_PUNCH_DESIGN: PunchDesignId = "topo";

export const punchDesignById = (id: PunchDesignId | undefined): PunchCardDesign => PUNCH_CARD_DESIGNS.find((d) => d.id === id) ?? PUNCH_CARD_DESIGNS.find((d) => d.id === DEFAULT_PUNCH_DESIGN)!;
export const punchMarkById = (id: PunchMarkId) => PUNCH_MARKS.find((m) => m.id === id)!;

/** What a course picks in Buck: a design, and optionally a punch style other than the design's own. */
export interface PunchCardLook {
    design: PunchDesignId;
    mark?: PunchMarkId;
}

/** The punch style a look draws with. */
export const lookMark = (look: PunchCardLook): PunchMarkId => look.mark ?? punchDesignById(look.design).defaultMark;

/** Each sample club's pick, chosen to suit it (kept beside club-profiles.ts, keyed by course id). */
export const CLUB_PUNCH_LOOKS: Record<string, PunchCardLook> = {
    "sagamore-spring": { design: "scorecard" },
    "falls-road": { design: "topo" },
    "kettle-hills": { design: "range" },
    "memorial-park": { design: "photo" },
    flogolf: { design: "lounge" },
};

/** A club's punch card look; clubs that haven't picked get Topo with punched holes. */
export const punchLookFor = (courseId: string | undefined): PunchCardLook => (courseId && CLUB_PUNCH_LOOKS[courseId]) || { design: DEFAULT_PUNCH_DESIGN };
