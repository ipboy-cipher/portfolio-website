const toggle = document.getElementById("menuToggle");
const nav = document.getElementById("navMenu");

if (toggle && nav) {
  const closeMenu = () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
    toggle.textContent = "☰";
  };

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    toggle.textContent = open ? "×" : "☰";
  });

  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Subtle cursor-responsive depth effect for the hero artwork.
const heroArt = document.getElementById("heroArt");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pointerFine = window.matchMedia("(pointer: fine)").matches;

if (heroArt && !reducedMotion && pointerFine) {
  let frame = null;

  heroArt.addEventListener("pointermove", event => {
    const rect = heroArt.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      heroArt.style.setProperty("--mx", `${(x * 22).toFixed(1)}px`);
      heroArt.style.setProperty("--my", `${(y * 18).toFixed(1)}px`);
    });
  });

  heroArt.addEventListener("pointerleave", () => {
    heroArt.style.setProperty("--mx", "0px");
    heroArt.style.setProperty("--my", "0px");
  });
}

// Keep the navigation's active item aligned with the section in view.
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll("#navMenu a[href^='#']");

if ("IntersectionObserver" in window && sections.length && navLinks.length) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        const active = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("active", active);
      });
    });
  }, { rootMargin: "-30% 0px -55% 0px" });

  sections.forEach(section => observer.observe(section));
}
