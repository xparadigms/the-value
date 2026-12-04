/** The five layers of the cosmos analogy, one per domain. */
export type Layer = "space" | "energy" | "system" | "molecules" | "bridges";

export type Domain = {
  slug: "perception" | "culture" | "politics" | "industry" | "finance";
  idx: string;
  domain: string;
  role: string;
  /** Short nav label: Perception, Definition, System, Creation, Exchange. */
  label: string;
  short: string;
  question: string;
  trust: string;
  failure: string;
  color: string;
  /** The cosmos analogy: what this domain is in the picture. */
  analogy: { layer: Layer; name: string; line: string; text: string };
  /** The companion site that goes deep on this domain. */
  site: { name: string; url: string; host: string; blurb: string };
};

export const DOMAINS: Domain[] = [
  {
    slug: "perception",
    idx: "01",
    domain: "Perception",
    role: "Value Perception",
    label: "Perception",
    short: "Sensing and feeling",
    question: "What can be perceived, and how does it feel?",
    trust: "Direct experience",
    failure: "Perception distorts",
    color: "var(--color-teal)",
    analogy: {
      layer: "space",
      name: "Space",
      line: "Where things could exist",
      text: "Perception is the space in which anything can appear at all. Before something is wanted, made, or traded, it has to be sensed and felt.",
    },
    site: {
      name: "The Value Perception",
      url: "https://value-perception.heechangkang.org/",
      host: "value-perception.heechangkang.org",
      blurb: "How experience is perceived, described twice: from the inside by Buddhism, and from the outside by neuroscience.",
    },
  },
  {
    slug: "culture",
    idx: "02",
    domain: "Culture",
    role: "Value Definition",
    label: "Definition",
    short: "Wants and needs",
    question: "What do people want and need?",
    trust: "Shared beliefs",
    failure: "Definitions fragment",
    color: "var(--color-purple)",
    analogy: {
      layer: "energy",
      name: "Energy",
      line: "What drives value",
      text: "Definition is the energy behind value. A shared want pulls people and things together into groups, the way an energy cloud gathers molecules around it.",
    },
    site: {
      name: "The Value Definition",
      url: "https://value-definition.heechangkang.org/",
      host: "value-definition.heechangkang.org",
      blurb: "How five countries define value, from their place, history and culture: Korea, Japan, the United States, China and Australia.",
    },
  },
  {
    slug: "politics",
    idx: "03",
    domain: "Politics",
    role: "Value System",
    label: "System",
    short: "Priorities and rules",
    question: "Which values come first, and under which rules?",
    trust: "Support and credibility",
    failure: "Support is withdrawn",
    color: "var(--color-blue)",
    analogy: {
      layer: "system",
      name: "Control",
      line: "How energy is ranked over time",
      text: "The system ranks the energy and controls it over time. It decides which wants come first, sets the rules they move under, and shifts as support moves.",
    },
    site: {
      name: "The Value System",
      url: "https://politics.heechangkang.org/",
      host: "politics.heechangkang.org",
      blurb: "Every country's political system: who holds power, how coalitions form, and what each state promises to deliver.",
    },
  },
  {
    slug: "industry",
    idx: "04",
    domain: "Industry",
    role: "Value Creation",
    label: "Creation",
    short: "Rising productivity",
    question: "How is more value produced?",
    trust: "Reliable output",
    failure: "Productivity stalls",
    color: "var(--color-green)",
    analogy: {
      layer: "molecules",
      name: "Molecules",
      line: "Value that has formed",
      text: "Creation is the molecules: value that has taken form as goods, services, and firms. Industry bonds labor, capital, and knowledge into them.",
    },
    site: {
      name: "The Value Creation",
      url: "https://value-creation.heechangkang.org/",
      host: "value-creation.heechangkang.org",
      blurb: "The industries that make up the world's listed economy, and the startups and investors building what comes next.",
    },
  },
  {
    slug: "finance",
    idx: "05",
    domain: "Finance",
    role: "Value Exchange",
    label: "Exchange",
    short: "Issue, move, regulate",
    question: "How does value move between people and across time?",
    trust: "Credit",
    failure: "Credit contracts",
    color: "var(--color-orange)",
    analogy: {
      layer: "bridges",
      name: "Bridges",
      line: "Channels between groups",
      text: "Exchange is the bridge between groups. Finance opens channels that carry value from one cluster to another, and from the past into the future.",
    },
    site: {
      name: "The Value Exchange",
      url: "https://value-exchange.heechangkang.org/institutions",
      host: "value-exchange.heechangkang.org",
      blurb: "An interactive map of the financial system by function: how value is issued, how it flows, and how it is regulated.",
    },
  },
];

export const domain = (slug: Domain["slug"]) => DOMAINS.find((d) => d.slug === slug)!;

export type NavItem = { href: string; label: string; sub?: string; color?: string };

const navItem = (d: Domain): NavItem => ({ href: `/${d.slug}`, label: d.label, sub: d.domain, color: d.color });

/** Perception comes first, on its own: the space where value can appear. */
export const NAV_START: NavItem = navItem(domain("perception"));

/** Then two pairs, named by the role each plays with value. */
export const NAV_PAIRS: { label: string; items: NavItem[] }[] = [
  { label: "Define and rank value", items: [navItem(domain("culture")), navItem(domain("politics"))] },
  { label: "Create and move value", items: [navItem(domain("industry")), navItem(domain("finance"))] },
];

/** Credit sits apart: the mechanism common to politics and finance. */
export const CREDIT: NavItem = { href: "/credit", label: "Credit", sub: "Common Mechanism" };

/** Writings: essays on the thesis, also on the right of the nav. */
export const WRITINGS: NavItem = { href: "/writings", label: "Writings", sub: "Essays and notes" };

/** Every page in reading order (the landing page carries the full system). */
export const PAGES: NavItem[] = [{ href: "/", label: "Overview", sub: "The Full System" }, NAV_START, ...NAV_PAIRS.flatMap((p) => p.items), CREDIT];

/** Previous / next pages in reading order. */
export function neighbors(href: string) {
  const i = PAGES.findIndex((n) => n.href === href);
  return { prev: PAGES[i - 1], next: PAGES[i + 1] };
}
