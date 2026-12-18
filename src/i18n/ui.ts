export const languages = { en: "English", fr: "Français" } as const;
export type Lang = keyof typeof languages;
export const langs = Object.keys(languages) as Lang[];
export const defaultLang: Lang = "en";

const en = {
  "meta.description": "Fanny Balestrat: front-end developer (Angular, with Java), ten years building for the web. Projects, travel photos, sci-fi visions, woodworking and writing.",
  "skip": "Skip to content",
  "nav.home": "Home",
  "nav.about": "About",
  "nav.work": "Work",
  "nav.off": "Off the clock",
  "nav.menu": "Menu",
  "nav.lang": "Language",
  "theme.toLight": "Switch to light theme",
  "theme.toDark": "Switch to dark theme",

  "hero.line1": "Hi, I'm Fanny.",
  "hero.line2": "Front-end developer. Angular by day, curious about everything else.",
  "hero.intro": "I've been building for the web for ten years, the last four of them professionally in tech. These days I work mostly in Angular, with a solid grounding in Java. This site is where I keep the things I make, at work and off the clock.",
  "hero.meta": ["10 yrs web", "4 yrs in tech", "Angular · Java"],

  "about.title": "About",
  "about.heading": "A developer who likes things quiet and well made.",
  "about.bio": [
    "I'm a tech enthusiast with a background in aerospace engineering. I've been making websites for about ten years and have spent the last four working in tech, across full-stack development, agile project delivery and process optimization. Day to day that means Angular on the front end, with a solid grounding in Java behind it.",
    "What drives me is using technology to improve how people work and interact with systems. I love learning, I love working as a team, and I like interfaces that are clean and just work. I'm fluent in French, English and Spanish.",
    "I'm at home with the way software is built today, alongside AI: I use AI assistants to explore ideas, prototype, review and ship faster, while keeping a developer's judgment on the result. The tools change every few months, and I adapt quickly to whatever comes next.",
    "Outside work I'm a science-fiction nerd with a soft spot for paradoxes. I dance, box, play the piano, read about psychology, build things out of wood and travel. I also ride motorcycles, read a lot of books and never say no to a board game. It all keeps me curious, creative and balanced.",
  ],
  "skills.core": "Core",
  "skills.also": "Also",
  "skills.ways": "Ways of working",
  "cv.download": "Download my CV",
  "cv.soon": "CV coming soon",
  "certs.title": "Certifications",
  "certs.credly": "See all my badges on Credly",
  "certs.credlySoon": "Credly badges: link coming soon",

  "home.work": "Selected work",
  "home.allWork": "All projects →",

  "work.title": "Work",
  "work.dek": "A few things I've designed and built, for clients, for family, and for myself.",
  "work.role": "Role",
  "work.year": "Year",
  "work.type": "Type",
  "work.stack": "Stack",
  "work.visit": "Visit the site",
  "work.source": "Source on GitHub",
  "status.rebuilding": "Being rebuilt",
  "status.offline": "Site offline",

  "off.title": "Off the clock",
  "off.dek": "The things I make when nobody's asking: photos from the road, imagined worlds, wood and words.",
  "room.writing": "Thoughts & Questions",
  "room.writing.text": "Because I like philosophical thoughts, paradoxes, and staying curious about the universe.",
  "room.writing.out": "Read →",
  "room.visions": "SciFi Visions",
  "room.visions.text": "A visual odyssey through the realms of science fiction.",
  "visions.instagram": "Follow along on Instagram:",
  "pages.label": "Pages",
  "pages.prev": "← Previous",
  "pages.next": "Next →",
  "pages.page": "Page",
  "room.ram": "RAM",
  "room.ram.title": "RAM",
  "room.ram.text": "Random Access Memories from exploring the world.",
  "room.wood": "Woodworking",
  "room.wood.title": "From the workbench",
  "room.wood.text": "Because I love wood and making things with my hands.",
  "wood.photos": "photos",
  "room.drawings": "Drawings",
  "room.drawings.text": "Doodles and drawings (let's be honest - psychedelics inspired).",
  "room.book": "The book",
  "room.book.text": "A personal story, in book form.",
  "room.book.out": "On Amazon ↗",
  "room.book.soon": "Link coming soon",
  "empty": "Nothing here yet. Check back soon.",

  "ram.allTrips": "← All trips",
  "ram.nextTrip": "Next trip →",
  "writing.allPosts": "← All thoughts",
  "writing.older": "Older post →",
  "writing.min": "min read",
  "lightbox.label": "Image viewer",
  "lightbox.prev": "Previous image",
  "lightbox.next": "Next image",
  "lightbox.close": "Close",
  "lightbox.open": "Open image",

  "footer.contact": "Want to say hi? Find me on LinkedIn.",

} as const;

/**
 * The French pages use the English text for now, until the French wording is decided.
 * To translate, give `fr` its own object with the same keys as `en`.
 */
export const ui = { en, fr: en } as const;

type Dict = (typeof ui)["en"];

export function useTranslations<L extends Lang>(lang: L) {
  return function t<K extends keyof Dict>(key: K): (typeof ui)[L][K] {
    return ui[lang][key];
  };
}

/** Localized text stored in data files: { en: "...", fr: "..." } */
export type Localized = { en: string; fr: string };
export const pick = (value: Localized, lang: Lang) => value[lang] || value.en;

/** "/en/work/" → path for another language, keeping the rest of the URL */
export function switchLang(pathname: string, to: Lang) {
  const parts = pathname.split("/");
  if (langs.includes(parts[1] as Lang)) parts[1] = to;
  else parts.splice(1, 0, to);
  return parts.join("/");
}

export const href = (lang: Lang, path = "") => `/${lang}/${path}`.replace(/\/+$/, "/").replace(/([^/])$/, "$1/");

export function formatDate(date: Date, _lang: Lang, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  // English month names on the French pages too, for now (see `ui` above)
  return new Intl.DateTimeFormat("en-CA", { ...opts, timeZone: "UTC" }).format(date);
}

export function formatMonth(ym: string, lang: Lang) {
  return formatDate(new Date(`${ym}-01T00:00:00Z`), lang, { month: "short", year: "numeric" });
}

/** Trip dates as months: "Sep 2020", or "Sep 2020 – Oct 2020" when the trip spans two months */
export function formatTripDates(start: string, end: string, lang: Lang) {
  if (!start) return "";
  const from = formatMonth(start.slice(0, 7), lang);
  return !end || end.slice(0, 7) === start.slice(0, 7) ? from : `${from} – ${formatMonth(end.slice(0, 7), lang)}`;
}

export const langPaths = () => langs.map((lang) => ({ params: { lang } }));
