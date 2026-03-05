(function () {
  const TOP_LEVEL = new Set([
    "case-studies",
    "leadership",
    "about",
    "contact",
    "cv",
    "private",
    "assets"
  ]);

  function computeBasePrefix() {
    const host = window.location.host || "";
    const parts = window.location.pathname.split("/").filter(Boolean);

    // If GitHub Pages project site: /<repo>/...
    if (host.endsWith("github.io") && parts.length > 0 && !TOP_LEVEL.has(parts[0])) {
      return "/" + parts[0];
    }
    return "";
  }

  function prefixInternalLinks(basePrefix) {
    if (!basePrefix) return;

    // Rewrite only root-absolute internal hrefs ("/...") to "/<repo>/..."
    document.querySelectorAll('a[href^="/"]').forEach((a) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("//")) return;
      a.setAttribute("href", basePrefix + href);
    });

    // Optional: rewrite favicon if you use root-absolute
    document.querySelectorAll('link[href^="/"]').forEach((l) => {
      const href = l.getAttribute("href");
      if (!href || href.startsWith("//")) return;
      l.setAttribute("href", basePrefix + href);
    });
  }

  function setActiveNav(basePrefix) {
    const path = window.location.pathname.replace(basePrefix, "");
    const normalized = path.endsWith("/") ? path : path + "/";

    document.querySelectorAll(".nav-links a").forEach((a) => {
      a.removeAttribute("aria-current");
      const href = a.getAttribute("href") || "";
      const clean = href.replace(basePrefix, "");
      const hrefNorm = clean.endsWith("/") ? clean : clean + "/";

      if (
        (hrefNorm === "/" && normalized === "/") ||
        (hrefNorm !== "/" && normalized.startsWith(hrefNorm))
      ) {
        a.setAttribute("aria-current", "page");
      }
    });
  }

  function navScrollShadow() {
    const nav = document.querySelector(".site-nav");
    if (!nav) return;
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function revealSections() {
    const items = Array.from(document.querySelectorAll(".section.reveal"));
    if (!items.length) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("visible");
        });
      },
      { threshold: 0.16 }
    );

    items.forEach((el) => io.observe(el));
  }

  function caseStudyFilters() {
    const grid = document.querySelector("[data-cases]");
    if (!grid) return;

    const cards = Array.from(grid.querySelectorAll("[data-case]"));
    const search = document.querySelector("[data-search]");
    const buttons = Array.from(document.querySelectorAll("[data-filter]"));

    let active = "all";
    function apply() {
      const q = (search?.value || "").trim().toLowerCase();

      cards.forEach((card) => {
        const tags = (card.getAttribute("data-tags") || "").toLowerCase();
        const title = (card.getAttribute("data-title") || "").toLowerCase();
        const client = (card.getAttribute("data-client") || "").toLowerCase();

        const matchTag = active === "all" ? true : tags.includes(active);
        const matchQ = !q ? true : (tags + " " + title + " " + client).includes(q);

        card.style.display = matchTag && matchQ ? "" : "none";
      });
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.setAttribute("aria-pressed", "false"));
        btn.setAttribute("aria-pressed", "true");
        active = btn.getAttribute("data-filter") || "all";
        apply();
      });
    });

    search?.addEventListener("input", apply);
    apply();
  }

  function privateGate() {
    const gate = document.querySelector("[data-private-gate]");
    if (!gate) return;

    const form = gate.querySelector("form");
    const input = gate.querySelector("input");
    const error = gate.querySelector("[data-error]");
    const content = document.querySelector("[data-private-content]");

    const ok = window.localStorage.getItem("jv_private_ok") === "true";
    if (ok) {
      gate.style.display = "none";
      if (content) content.hidden = false;
      return;
    }

    if (content) content.hidden = true;

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = (input?.value || "").trim();
      if (val === "changeme") {
        window.localStorage.setItem("jv_private_ok", "true");
        window.location.reload();
      } else {
        if (error) error.textContent = "Incorrect password.";
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const base = computeBasePrefix();
    prefixInternalLinks(base);
    setActiveNav(base);
    navScrollShadow();
    revealSections();
    caseStudyFilters();
    privateGate();
  });
})();