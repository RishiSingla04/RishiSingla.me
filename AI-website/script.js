const themes = ["pulse", "civic", "signal", "night"];
const consoleCopy = {
  research: "Stakeholder interviews, 30+ legacy docs, and pain-point mapping for SAWI.",
  prototype: "50+ Figma screens and four HTML prototypes to test hierarchy, motion, and real interaction states.",
  test: "Usability sessions with 20 participants, plus accessibility thinking shaped by NVDA and WCAG 2.2 AA work."
};
const caseCopy = {
  role: "Role: UX/UI designer translating stakeholder needs into research-backed interface directions.",
  scope: "Scope: document audit, design priorities, Figma exploration, HTML prototypes, and usability validation.",
  tools: "Tools: Figma for range, HTML/CSS/JS for behavior, and structured testing to sharpen decisions.",
  signal: "Signal: 20 participants, 50+ mockups, four working prototypes, and 30+ legacy documents reviewed."
};

const root = document.documentElement;
const body = document.body;

document.addEventListener("pointermove", (event) => {
  root.style.setProperty("--x", `${event.clientX}px`);
  root.style.setProperty("--y", `${event.clientY}px`);
});

document.querySelectorAll("[data-theme-choice]").forEach((button) => {
  button.addEventListener("click", () => {
    body.dataset.theme = button.dataset.themeChoice;
  });
});

document.querySelectorAll("[data-randomize]").forEach((button) => {
  button.addEventListener("click", () => {
    const current = themes.indexOf(body.dataset.theme);
    body.dataset.theme = themes[(current + 1) % themes.length];
  });
});

const output = document.querySelector("[data-console-output] p");
document.querySelectorAll("[data-panel]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-panel]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    if (output) output.textContent = consoleCopy[button.dataset.panel];
  });
});

document.querySelectorAll("[data-case-stat]").forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.querySelector("[data-stat-output]");
    if (target) target.textContent = caseCopy[button.dataset.caseStat];
  });
});

document.querySelectorAll("[data-expand]").forEach((card) => {
  const button = card.querySelector("button");
  button.addEventListener("click", () => {
    const isOpen = card.classList.toggle("open");
    button.setAttribute("aria-expanded", String(isOpen));
  });
});

document.querySelectorAll("[data-tilt]").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 8;
    const rotateX = ((y / rect.height) - 0.5) * -8;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const marquee = document.querySelector(".marquee-track");
if (marquee) {
  marquee.innerHTML += marquee.innerHTML;
}
