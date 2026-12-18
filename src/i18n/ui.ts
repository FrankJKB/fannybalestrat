export const languages = { en: "English", fr: "Français" } as const;
export type Lang = keyof typeof languages;
export const langs = Object.keys(languages) as Lang[];
export const defaultLang: Lang = "en";

export const ui = {
  en: {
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
    "hero.intro": "I've been building for the web for ten years, the last five of them professionally in tech. These days I work mostly in Angular, with a solid grounding in Java. This site is where I keep the things I make, at work and off the clock.",
    "hero.meta": ["10 yrs web", "5 yrs in tech", "Angular · TypeScript · Java"],

    "about.title": "About",
    "about.heading": "A developer who likes things quiet and well made.",
    "about.bio": [
      "I'm a front-end developer who likes clean interfaces and the quiet satisfaction of things that just work. I've been making websites for about ten years and have spent the last five working in tech, mostly with Angular and with a good grounding in Java.",
      "Outside work I'm a science-fiction nerd with a soft spot for paradoxes. I travel, take photos, generate sci-fi images, build small things out of wood, ride motorcycles and read a lot. Psychology, boxing, music and board games fill in the gaps.",
    ],
    "about.photo": "Photo coming soon",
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
    "room.writing": "Writing",
    "room.writing.title": "Notes & essays",
    "room.writing.text": "Notes, ideas and the occasional long thought.",
    "room.visions": "SciFi Visions",
    "room.visions.text": "A visual odyssey through the realms of science fiction.",
    "visions.instagram": "Follow along on Instagram:",
    "pages.label": "Pages",
    "pages.prev": "← Previous",
    "pages.next": "Next →",
    "pages.page": "Page",
    "room.ram": "RAM",
    "room.ram.title": "RAM — Random Access Memories",
    "room.ram.text": "The memory card filled up; these are the keepers.",
    "room.wood": "Woodworking",
    "room.wood.title": "From the workbench",
    "room.wood.text": "Because I love wood and I love creating things.",
    "wood.photos": "photos",
    "room.drawings": "Drawings",
    "room.drawings.text": "Sketches and drawings, made by hand.",
    "room.book": "The book",
    "room.book.text": "A personal story, in book form.",
    "room.book.out": "On Amazon ↗",
    "room.book.soon": "Link coming soon",
    "empty": "Nothing here yet. Check back soon.",

    "ram.allTrips": "← All trips",
    "ram.nextTrip": "Next trip →",
    "writing.allPosts": "← All writing",
    "writing.older": "Older post →",
    "writing.min": "min read",
    "lightbox.label": "Image viewer",
    "lightbox.prev": "Previous image",
    "lightbox.next": "Next image",
    "lightbox.close": "Close",
    "lightbox.open": "Open image",

    "footer.contact": "Want to say hi? Find me on LinkedIn.",
  },
  fr: {
    "meta.description": "Fanny Balestrat : développeuse front-end (Angular, avec Java), dix ans à créer pour le web. Projets, photos de voyage, visions de science-fiction, menuiserie et écrits.",
    "skip": "Aller au contenu",
    "nav.home": "Accueil",
    "nav.about": "À propos",
    "nav.work": "Projets",
    "nav.off": "Off the clock",
    "nav.menu": "Menu",
    "nav.lang": "Langue",
    "theme.toLight": "Passer au thème clair",
    "theme.toDark": "Passer au thème sombre",

    "hero.line1": "Salut, moi c'est Fanny.",
    "hero.line2": "Développeuse front-end. Angular le jour, curieuse de tout le reste.",
    "hero.intro": "Je crée pour le web depuis dix ans, dont cinq dans la tech. Aujourd'hui je travaille surtout avec Angular, avec de bonnes bases en Java. Ce site rassemble ce que je fabrique, au travail comme en dehors.",
    "hero.meta": ["10 ans de web", "5 ans dans la tech", "Angular · TypeScript · Java"],

    "about.title": "À propos",
    "about.heading": "Une développeuse qui aime le travail calme et bien fait.",
    "about.bio": [
      "Je suis développeuse front-end, attirée par les interfaces épurées et la satisfaction discrète de ce qui fonctionne bien. Je crée des sites web depuis une dizaine d'années, dont cinq dans la tech, surtout avec Angular et avec de bonnes bases en Java.",
      "En dehors du travail, je suis passionnée de science-fiction et j'ai un faible pour les paradoxes. Je voyage, je photographie, je génère des images de science-fiction, je fabrique de petits objets en bois, je fais de la moto et je lis beaucoup. La psychologie, la boxe, la musique et les jeux de société complètent le tout.",
    ],
    "about.photo": "Photo bientôt disponible",
    "skills.core": "Au quotidien",
    "skills.also": "Aussi",
    "skills.ways": "Façons de travailler",
    "cv.download": "Télécharger mon CV",
    "cv.soon": "CV bientôt disponible",
    "certs.title": "Certifications",
    "certs.credly": "Voir tous mes badges sur Credly",
    "certs.credlySoon": "Badges Credly : lien bientôt disponible",

    "home.work": "Projets choisis",
    "home.allWork": "Tous les projets →",

    "work.title": "Projets",
    "work.dek": "Quelques projets que j'ai conçus et développés, pour des clients, pour ma famille et pour moi.",
    "work.role": "Rôle",
    "work.year": "Année",
    "work.type": "Type",
    "work.stack": "Technos",
    "work.visit": "Voir le site",
    "work.source": "Code sur GitHub",
    "status.rebuilding": "En refonte",
    "status.offline": "Site hors ligne",

    "off.title": "Off the clock",
    "off.dek": "Ce que je fabrique quand personne ne me le demande : des photos de voyage, des mondes imaginés, du bois et des mots.",
    "room.writing": "Écrits",
    "room.writing.title": "Notes et réflexions",
    "room.writing.text": "Des notes, des idées et quelques réflexions plus longues.",
    "room.visions": "SciFi Visions",
    "room.visions.text": "Une odyssée visuelle aux confins de la science-fiction.",
    "visions.instagram": "À suivre aussi sur Instagram :",
    "pages.label": "Pages",
    "pages.prev": "← Précédente",
    "pages.next": "Suivante →",
    "pages.page": "Page",
    "room.ram": "RAM",
    "room.ram.title": "RAM — Random Access Memories",
    "room.ram.text": "La carte mémoire a débordé ; voici celles que j'ai gardées.",
    "room.wood": "Menuiserie",
    "room.wood.title": "Depuis l'établi",
    "room.wood.text": "Par amour du bois et du plaisir de créer.",
    "wood.photos": "photos",
    "room.drawings": "Dessins",
    "room.drawings.text": "Croquis et dessins, faits à la main.",
    "room.book": "Le livre",
    "room.book.text": "Une histoire personnelle, en livre.",
    "room.book.out": "Sur Amazon ↗",
    "room.book.soon": "Lien bientôt disponible",
    "empty": "Rien pour l'instant. Revenez bientôt.",

    "ram.allTrips": "← Tous les voyages",
    "ram.nextTrip": "Voyage suivant →",
    "writing.allPosts": "← Tous les écrits",
    "writing.older": "Texte précédent →",
    "writing.min": "min de lecture",
    "lightbox.label": "Visionneuse d'images",
    "lightbox.prev": "Image précédente",
    "lightbox.next": "Image suivante",
    "lightbox.close": "Fermer",
    "lightbox.open": "Ouvrir l'image",

    "footer.contact": "Envie d'échanger ? Retrouvez-moi sur LinkedIn.",
  },
} as const;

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

export function formatDate(date: Date, lang: Lang, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-CA" : "en-CA", { ...opts, timeZone: "UTC" }).format(date);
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
