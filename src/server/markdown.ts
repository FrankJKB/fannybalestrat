import { Marked } from "marked";

/** Markdown → HTML for blog posts. Raw HTML in a post is shown as text, never run. */
const md = new Marked({
  gfm: true,
  renderer: {
    html({ text }) {
      return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    },
  },
});

const SAFE_URL = /^(https?:|mailto:|\/|#)/i;

export function renderMarkdown(source: string) {
  const html = md.parse(source, { async: false }) as string;
  // Drop links and images whose address isn't http(s), mailto or a site path (e.g. "javascript:")
  return html
    .replace(/<a href="([^"]*)"/g, (_m, url) => (SAFE_URL.test(url) ? `<a href="${url}" rel="noopener"` : "<a"))
    .replace(/<img src="([^"]*)"/g, (_m, url) => (SAFE_URL.test(url) ? `<img loading="lazy" src="${url}"` : '<img src=""'));
}
