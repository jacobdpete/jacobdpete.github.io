import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"

const IGNORED_SLUGS = new Set([
  "index",
  "Wiki",
  "Etcetera",
  "Graph",
  "Recent-Updates",
  "Book-Club",
  "Deposition",
])

function getCategory(slug: string): string {
  if (slug.startsWith("Culture/")) return "culture"
  if (slug.startsWith("Economics-and-Technology/")) return "economics"
  if (slug.startsWith("History/")) return "history"
  if (slug.startsWith("People/")) return "people"
  if (slug.startsWith("Places/")) return "places"
  if (slug.startsWith("Politics/")) return "politics"
  if (slug.startsWith("World/") || slug.startsWith("States/")) return "world"
  if (slug.startsWith("Fiction/")) return "fiction"
  if (slug.startsWith("Commentary/")) return "commentary"
  return "default"
}

const CustomTOC: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
  const slug = fileData.slug || ""
  if (
    IGNORED_SLUGS.has(slug) ||
    slug.endsWith("-Index") ||
    slug.endsWith("/index")
  ) {
    return null
  }

  const toc = fileData.toc
  if (!toc || toc.length < 2) {
    return null
  }

  const category = getCategory(slug)

  return (
    <aside class={classNames(displayClass, "avaya-toc-wrapper")} data-category={category}>
      <details class="avaya-toc-details" open>
        <summary class="avaya-toc-summary">
          <span class="avaya-toc-title">Contents</span>
          <svg class="avaya-toc-chevron" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </summary>
        <nav class="avaya-toc-nav">
          <ul class="avaya-toc-list">
            {toc.map((entry) => (
              <li key={entry.slug} class={`avaya-toc-item depth-${entry.depth}`}>
                <a href={`#${entry.slug}`} data-for={entry.slug}>
                  {entry.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </details>
    </aside>
  )
}

CustomTOC.afterDOMLoaded = `
document.addEventListener("nav", () => {
  const details = document.querySelector(".avaya-toc-details");
  if (!details) return;

  const syncOpenState = () => {
    if (window.innerWidth < 1280) {
      details.removeAttribute("open");
    } else {
      details.setAttribute("open", "");
    }
  };
  syncOpenState();

  const links = Array.from(document.querySelectorAll(".avaya-toc-list a"));
  if (!links.length) return;

  const targets = links
    .map(a => document.getElementById(a.getAttribute("data-for") || ""))
    .filter(Boolean);

  const updateActive = () => {
    let activeId = targets[0] ? targets[0].id : "";
    const offset = 140;
    for (const el of targets) {
      if (el.getBoundingClientRect().top <= offset) {
        activeId = el.id;
      }
    }
    links.forEach(a => {
      if (a.getAttribute("data-for") === activeId) {
        a.classList.add("active");
      } else {
        a.classList.remove("active");
      }
    });
  };

  window.addEventListener("scroll", updateActive, { passive: true });
  updateActive();
});
`

export default (() => CustomTOC) satisfies QuartzComponentConstructor
