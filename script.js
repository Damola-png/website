const mainNav = document.getElementById("main-nav");
const menuToggle = document.querySelector(".menu-toggle");
const mobileLayout = window.matchMedia("(max-width: 760px)");

if (mainNav && menuToggle) {
  function closeMenu() {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  mainNav.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || !mobileLayout.matches) return;

    closeMenu();
    const href = link.getAttribute("href");
    if (href.startsWith("#")) {
      const section = document.getElementById(href.slice(1));
      section?.setAttribute("tabindex", "-1");
      section?.focus({ preventScroll: true });
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mainNav.classList.contains("open")) {
      closeMenu();
      menuToggle.focus();
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });

  mobileLayout.addEventListener("change", closeMenu);
  document.documentElement.classList.add("menu-ready");
  menuToggle.hidden = false;
}

const scrollNavs = [...document.querySelectorAll("[data-scroll-nav]")].map((nav) =>
  [...nav.querySelectorAll('a[href^="#"]')].map((link) => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  })).filter(({ section }) => section)
);

function updateActiveLinks() {
  const marker = Math.min(window.innerHeight * 0.33, 190);
  const scrollRoot = document.scrollingElement;
  const nearBottom = scrollRoot.scrollTop > 0 &&
    scrollRoot.scrollHeight - scrollRoot.clientHeight - scrollRoot.scrollTop < 4;

  for (const items of scrollNavs) {
    let active = items[0];
    for (const item of items) {
      if (item.section.getBoundingClientRect().top <= marker || nearBottom) active = item;
    }

    // Short sections near the bottom can share the same scroll position.
    if (nearBottom) {
      const linkedSection = items.find(({ link }) => link.hash === window.location.hash);
      if (linkedSection) {
        const { section } = linkedSection;
        const scrollMargin = parseFloat(getComputedStyle(section).scrollMarginTop);
        if (section.getBoundingClientRect().top > scrollMargin + 1) active = linkedSection;
      }
    }

    for (const item of items) {
      if (item === active) item.link.setAttribute("aria-current", "location");
      else item.link.removeAttribute("aria-current");
    }
  }
}

let scrollFrame = 0;
function queueActiveLinks() {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    scrollFrame = 0;
    updateActiveLinks();
  });
}

if (scrollNavs.length) {
  window.addEventListener("scroll", queueActiveLinks, { passive: true });
  window.addEventListener("resize", queueActiveLinks, { passive: true });
  window.addEventListener("load", queueActiveLinks);
  window.addEventListener("hashchange", queueActiveLinks);
  updateActiveLinks();
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("in-view");
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll("[data-reveal]").forEach((item) => revealObserver.observe(item));
}
