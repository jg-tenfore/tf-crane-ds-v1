import type { ReactNode } from "react";
import { ArrowRight } from "@untitledui/icons";
import { DOC, DocLink, Eyebrow, ScreenThumb, type LinkTarget } from "../docs-kit/docs-kit";

/* Parts used only by the Square205 summary page. Shared parts live in the docs kit. */

const card = { boxShadow: `inset 0 0 0 1px ${DOC.line}` };
type Link = LinkTarget & { label: ReactNode };

const Links = ({ links }: { links?: Link[] }) =>
    links && links.length > 0 ? (
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2">
            {links.map(({ label, ...t }, i) => (
                <DocLink key={i} {...t}>
                    {label}
                </DocLink>
            ))}
        </div>
    ) : null;

/** Body copy between blocks. */
export const Lead = ({ children }: { children: ReactNode }) => (
    <p className="m-0 mb-4 text-md" style={{ lineHeight: "26px", color: DOC.body, maxWidth: 760 }}>
        {children}
    </p>
);

/** A big number with a line under it. */
export const Stat = ({ value, label, children }: { value: ReactNode; label: ReactNode; children?: ReactNode }) => (
    <div className="flex h-full flex-col gap-1 rounded-2xl bg-white p-5" style={card}>
        <span className="font-semibold tracking-[-1px]" style={{ fontSize: 40, lineHeight: "44px", color: DOC.brandDeep }}>
            {value}
        </span>
        <span className="text-md font-semibold" style={{ color: DOC.ink }}>
            {label}
        </span>
        {children && <span className="text-sm" style={{ lineHeight: "21px" }}>{children}</span>}
    </div>
);

/** The line that started it, set large. */
export const BigQuote = ({ children, cite }: { children: ReactNode; cite: ReactNode }) => (
    <figure className="m-0 flex h-full flex-col justify-center gap-3 rounded-2xl p-7" style={{ background: DOC.brandDeep }}>
        <blockquote className="m-0 font-medium text-white" style={{ fontSize: 26, lineHeight: "34px", letterSpacing: "-0.3px" }}>
            {children}
        </blockquote>
        <figcaption className="text-sm" style={{ color: "rgba(255,255,255,0.75)" }}>
            {cite}
        </figcaption>
    </figure>
);

/** One club, today and rebuilt, side by side. */
export const Compare = ({ club, before, after, today, rebuilt, links }: { club: ReactNode; before: string; after: string; today: ReactNode; rebuilt: ReactNode; links?: Link[] }) => (
    <div className="mb-4 rounded-2xl bg-white p-5" style={card}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="m-0 text-lg font-semibold" style={{ color: DOC.ink }}>
                {club}
            </h3>
            <Links links={links} />
        </div>
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[1fr_auto_1fr]">
            <div className="flex flex-col gap-3">
                <ScreenThumb src={before} plain alt="" />
                <div className="text-sm" style={{ lineHeight: "22px" }}>
                    <Eyebrow color={DOC.muted}>Today</Eyebrow>
                    <div className="mt-1">{today}</div>
                </div>
            </div>
            <span aria-hidden="true" className="mt-24 hidden size-9 items-center justify-center rounded-full md:flex" style={{ background: DOC.mint, color: DOC.brandDeep }}>
                <ArrowRight className="size-5" />
            </span>
            <div className="flex flex-col gap-3">
                <ScreenThumb src={after} plain alt="" />
                <div className="text-sm" style={{ lineHeight: "22px" }}>
                    <Eyebrow>Rebuilt</Eyebrow>
                    <div className="mt-1" style={{ color: DOC.ink }}>
                        {rebuilt}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

/** A numbered finding. */
export const Finding = ({ n, title, children }: { n: number; title: ReactNode; children: ReactNode }) => (
    <div className="flex h-full flex-col gap-2 rounded-2xl bg-white p-5" style={card}>
        <span className="flex size-8 items-center justify-center rounded-full text-sm font-semibold" style={{ background: DOC.amber, color: "#8a5a0b" }}>
            {n}
        </span>
        <h3 className="m-0 text-md font-semibold" style={{ color: DOC.ink }}>
            {title}
        </h3>
        <div className="text-sm" style={{ lineHeight: "22px" }}>{children}</div>
    </div>
);

/** The shared menu, drawn as the header it becomes. */
export const NavStrip = ({ items, actions }: { items: string[]; actions: string[] }) => (
    <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-white px-6 py-4" style={card}>
        <span className="text-sm font-semibold" style={{ color: DOC.muted }}>
            Club logo
        </span>
        <span className="flex flex-1 flex-wrap items-center gap-x-5 gap-y-2">
            {items.map((it, i) => (
                <span key={it} className="flex items-center gap-2 text-sm font-semibold tracking-[0.6px] uppercase" style={{ color: DOC.ink }}>
                    <span className="flex size-5 items-center justify-center rounded-full text-[11px]" style={{ background: DOC.mint, color: DOC.brandDeep }}>
                        {i + 1}
                    </span>
                    {it}
                </span>
            ))}
        </span>
        <span className="flex items-center gap-2">
            {actions.map((a, i) => (
                <span key={a} className="inline-flex h-9 items-center rounded-lg px-3.5 text-sm font-semibold" style={i === actions.length - 1 ? { background: DOC.brand, color: "#fff" } : { boxShadow: `inset 0 0 0 1px ${DOC.line}`, color: DOC.ink }}>
                    {a}
                </span>
            ))}
        </span>
    </div>
);

/** Where the old menu's links went: old labels on the left, the page they fold into on the right. */
export const FoldMap = ({ rows }: { rows: { from: string[]; to: string }[] }) => (
    <div className="overflow-hidden rounded-2xl bg-white" style={card}>
        {rows.map((r, i) => (
            <div key={r.to} className="grid grid-cols-1 items-center gap-3 px-5 py-3.5 sm:grid-cols-[1fr_auto_180px]" style={{ borderTop: i ? `1px solid ${DOC.line}` : undefined }}>
                <span className="flex flex-wrap gap-1.5">
                    {r.from.map((f) => (
                        <span key={f} className="inline-flex h-7 items-center rounded-full px-3 text-sm" style={{ background: DOC.cream, boxShadow: `inset 0 0 0 1px ${DOC.line}`, color: DOC.body }}>
                            {f}
                        </span>
                    ))}
                </span>
                <ArrowRight aria-hidden="true" className="hidden size-4 sm:block" style={{ color: DOC.muted }} />
                <span className="inline-flex h-8 items-center justify-center rounded-lg px-3 text-sm font-semibold text-white" style={{ background: DOC.brand }}>
                    {r.to}
                </span>
            </div>
        ))}
    </div>
);

export interface Look {
    name: string;
    place: string;
    logo: string;
    anchor: string;
    accent: string;
    surface: string;
    /** Headline sample and the font it's set in. */
    sample: string;
    face: "serif" | "sans";
    radius: number;
    header: "light" | "brand";
    switches: [string, string][];
    to: string;
}

/** One club's look: a miniature of its header, headline, button and palette, plus its four switches. */
export const LookCard = ({ look }: { look: Look }) => (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white" style={card}>
        <div style={{ background: look.surface, borderBottom: `1px solid ${DOC.line}` }}>
            <div className="flex h-12 items-center justify-between px-4" style={{ background: look.header === "brand" ? look.anchor : "transparent", borderBottom: look.header === "brand" ? undefined : "1px solid rgba(0,0,0,0.08)" }}>
                <img src={look.logo} alt="" className="h-7 w-auto" style={{ margin: 0 }} />
                <span className="inline-flex h-7 items-center px-3 text-xs font-semibold" style={{ borderRadius: look.radius, background: look.header === "brand" ? "#fff" : look.anchor, color: look.header === "brand" ? look.anchor : "#fff" }}>
                    Book a tee time
                </span>
            </div>
            <div className="flex flex-col gap-3 px-5 py-6">
                <span
                    style={
                        look.face === "serif"
                            ? { fontFamily: "'Fraunces Variable', Georgia, serif", fontSize: 30, lineHeight: "34px", color: "#1d1a16", letterSpacing: "-0.5px" }
                            : { fontFamily: DOC.font, fontSize: 26, lineHeight: "30px", fontWeight: 700, textTransform: "uppercase", color: "#14211a", letterSpacing: "0.2px" }
                    }
                >
                    {look.sample}
                </span>
                <span className="flex items-center gap-2">
                    <span className="inline-flex h-9 items-center px-4 text-sm font-semibold text-white" style={{ borderRadius: look.radius, background: look.anchor }}>
                        Find tee times
                    </span>
                    <span className="size-9" style={{ borderRadius: look.radius > 20 ? 999 : look.radius, background: look.accent }} title="Accent" />
                    <span className="size-9" style={{ borderRadius: look.radius > 20 ? 999 : look.radius, background: look.surface, boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.12)" }} title="Page" />
                </span>
            </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
            <Eyebrow>{look.place}</Eyebrow>
            <h3 className="m-0 text-lg font-semibold" style={{ color: DOC.ink }}>
                {look.name}
            </h3>
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                {look.switches.map(([k, v]) => (
                    <div key={k} className="contents">
                        <dt style={{ color: DOC.muted }}>{k}</dt>
                        <dd className="m-0 font-medium" style={{ color: DOC.ink }}>
                            {v}
                        </dd>
                    </div>
                ))}
            </dl>
            <Links links={[{ label: "Open the site", to: look.to }]} />
        </div>
    </div>
);

/** A numbered run of screens with an arrow between them (the booking path). */
export const Flow = ({ steps }: { steps: { src: string; title: ReactNode; body: ReactNode; to?: string }[] }) => (
    <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
            <li key={i} className="relative flex flex-col gap-3 rounded-2xl bg-white p-3" style={card}>
                <ScreenThumb src={s.src} alt="" badge={`Step ${i + 1}`} />
                <div className="flex flex-1 flex-col gap-1.5 px-2 pb-2">
                    <h3 className="m-0 text-md font-semibold" style={{ color: DOC.ink }}>
                        {s.title}
                    </h3>
                    <div className="text-sm" style={{ lineHeight: "22px" }}>{s.body}</div>
                    {s.to && <Links links={[{ label: "Open it", to: s.to }]} />}
                </div>
                {i < steps.length - 1 && (
                    <span aria-hidden="true" className="absolute top-24 -right-[22px] z-10 hidden size-7 items-center justify-center rounded-full bg-white lg:flex" style={{ boxShadow: `inset 0 0 0 1px ${DOC.line}`, color: DOC.brandDeep }}>
                        <ArrowRight className="size-4" />
                    </span>
                )}
            </li>
        ))}
    </ol>
);

/** A picture at its own proportions on the widget stories' grey (widgets, overlays). */
export const Shot = ({ src, title, children, tag, links, bare }: { src: string; title: ReactNode; children?: ReactNode; tag?: ReactNode; links?: Link[]; bare?: boolean }) => (
    <figure className="m-0 flex h-full flex-col overflow-hidden rounded-2xl bg-white" style={card}>
        <div className="relative flex items-center justify-center" style={{ background: "#f2f2f7", padding: bare ? 12 : 0 }}>
            <img src={src} alt="" className={bare ? "block w-full rounded-lg" : "block w-full"} style={{ margin: 0 }} />
            {tag && (
                <span className="absolute top-3 left-3 inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold text-white" style={{ background: DOC.brand }}>
                    {tag}
                </span>
            )}
        </div>
        <figcaption className="flex flex-1 flex-col gap-1.5 p-5">
            <h3 className="m-0 text-md font-semibold" style={{ color: DOC.ink }}>
                {title}
            </h3>
            {children && <div className="text-sm" style={{ lineHeight: "22px" }}>{children}</div>}
            <Links links={links} />
        </figcaption>
    </figure>
);

/** Option A or B: a labelled card with a picture, who it's for, and what the golfer gets. */
export const Option = ({ letter, title, src, children, forWho, links }: { letter: string; title: ReactNode; src: string; children: ReactNode; forWho: ReactNode; links?: Link[] }) => (
    <div className="flex h-full flex-col gap-4 rounded-2xl bg-white p-4" style={card}>
        <ScreenThumb src={src} plain alt="" />
        <div className="flex flex-1 flex-col gap-2 px-1 pb-1">
            <span className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ background: DOC.brand }}>
                    {letter}
                </span>
                <h3 className="m-0 text-lg font-semibold" style={{ color: DOC.ink }}>
                    {title}
                </h3>
            </span>
            <div className="text-sm" style={{ lineHeight: "22px" }}>{children}</div>
            <div className="rounded-xl p-3 text-sm" style={{ background: DOC.mint, color: DOC.ink, lineHeight: "21px" }}>
                <strong>Best for:</strong> {forWho}
            </div>
            <Links links={links} />
        </div>
    </div>
);

/** A block of code or data, as the page would carry it. */
export const CodeBlock = ({ label, children }: { label: ReactNode; children: string }) => (
    <div className="shrink-0 overflow-hidden rounded-2xl" style={{ background: "#14211a" }}>
        <div className="px-5 py-2.5 text-xs font-semibold tracking-[0.6px] uppercase" style={{ color: "rgba(255,255,255,0.6)", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
            {label}
        </div>
        <pre className="m-0 overflow-x-auto px-5 py-4 text-[13px]" style={{ lineHeight: "21px", color: "#d7eadd", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", background: "transparent", border: "none" }}>
            {children}
        </pre>
    </div>
);

/** Numbered principles in one row. */
export const Principles = ({ items }: { items: { title: ReactNode; body: ReactNode }[] }) => (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {items.map((p, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-2xl p-5" style={{ background: i === 0 ? DOC.brandDeep : "#fff", boxShadow: i === 0 ? undefined : card.boxShadow }}>
                <span className="font-semibold" style={{ fontSize: 28, lineHeight: "32px", color: i === 0 ? "#bfe3cd" : DOC.brand }}>
                    {i + 1}
                </span>
                <h3 className="m-0 text-md font-semibold" style={{ color: i === 0 ? "#fff" : DOC.ink }}>
                    {p.title}
                </h3>
                <div className="text-sm" style={{ lineHeight: "21px", color: i === 0 ? "rgba(255,255,255,0.82)" : DOC.body }}>
                    {p.body}
                </div>
            </div>
        ))}
    </div>
);

/** A tinted list card (what's real / what's a placeholder / open questions). */
export const ListCard = ({ title, tone, items }: { title: ReactNode; tone: "mint" | "amber" | "plain"; items: ReactNode[] }) => (
    <div className="flex h-full flex-col gap-3 rounded-2xl p-5" style={{ background: tone === "mint" ? DOC.mint : tone === "amber" ? DOC.amber : "#fff", boxShadow: tone === "plain" ? card.boxShadow : undefined }}>
        <h3 className="m-0 text-md font-semibold" style={{ color: DOC.ink }}>
            {title}
        </h3>
        <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm" style={{ lineHeight: "22px", color: DOC.ink }}>
            {items.map((it, i) => (
                <li key={i} className="relative pl-4">
                    <span aria-hidden="true" className="absolute top-[9px] left-0 size-1.5 rounded-full" style={{ background: tone === "amber" ? "#d6a046" : DOC.brand }} />
                    {it}
                </li>
            ))}
        </ul>
    </div>
);

/** An open decision: the question, the choices (first one is what's built), and where to look. */
export const Decision = ({ question, options, links }: { question: ReactNode; options: ReactNode[]; links?: Link[] }) => (
    <div className="flex h-full flex-col gap-3 rounded-2xl bg-white p-5" style={card}>
        <h3 className="m-0 text-md font-semibold" style={{ color: DOC.ink }}>
            {question}
        </h3>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm" style={{ lineHeight: "21px" }}>
            {options.map((o, i) => (
                <li key={i} className="rounded-lg px-3 py-2" style={{ background: DOC.cream }}>
                    {o}
                </li>
            ))}
        </ul>
        <Links links={links} />
    </div>
);
