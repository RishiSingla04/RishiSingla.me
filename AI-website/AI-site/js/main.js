(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ─── Preloader ─── */
  const preloader = $(".preloader");
  if (preloader) {
    document.body.classList.add("loading");
    const finish = () => {
      preloader.classList.add("done");
      document.body.classList.remove("loading");
    };
    window.addEventListener("load", () => setTimeout(finish, prefersReducedMotion ? 0 : 600));
  }

  /* ─── Throttled scroll handler ─── */
  const onScrollThrottled = (() => {
    let ticking = false;
    const callbacks = [];

    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          callbacks.forEach((fn) => fn());
          ticking = false;
        });
      },
      { passive: true }
    );

    return (fn) => callbacks.push(fn);
  })();

  /* ─── Scroll Progress ─── */
  const progress = $(".scroll-progress");
  if (progress) {
    onScrollThrottled(() => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = docHeight > 0 ? `${(window.scrollY / docHeight) * 100}%` : "0%";
    });
  }

  /* ─── Nav Scroll State ─── */
  const nav = $(".site-nav");
  if (nav) {
    const updateNav = () => nav.classList.toggle("scrolled", window.scrollY > 40);
    onScrollThrottled(updateNav);
    updateNav();
  }

  /* ─── Mobile Menu ─── */
  const toggle = $(".nav-toggle");
  const mobileMenu = $(".mobile-menu");
  if (toggle && mobileMenu) {
    toggle.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    $$(".mobile-menu a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ─── Mode Switcher ─── */
  const modeCopy = {
    design: {
      headline: "Interfaces people<br><span class=\"gradient\">trust instantly.</span>",
      lead: "I turn stakeholder interviews, legacy audits, and usability sessions into clear, accessible government and product interfaces.",
      terminal: [
        { cls: "comment", text: "// design mode active" },
        { cls: "prompt", text: "research", suffix: " → ", val: "50+ Figma screens" },
        { cls: "prompt", text: "testing", suffix: " → ", val: "20 participants" },
        { cls: "prompt", text: "access", suffix: " → ", val: "WCAG 2.2 AA" },
        { cls: "comment", text: "// ready to ship ✦" }
      ]
    },
    dev: {
      headline: "Systems that<br><span class=\"gradient\">ship and scale.</span>",
      lead: "I write front-end code, optimize databases, and build full-stack applications with the same care I bring to pixel-perfect design.",
      terminal: [
        { cls: "comment", text: "// dev mode active" },
        { cls: "prompt", text: "stack", suffix: " → ", val: "Java · SQL · JS" },
        { cls: "prompt", text: "perf", suffix: " → ", val: "20% faster queries" },
        { cls: "prompt", text: "test", suffix: " → ", val: "Playwright + NVDA" },
        { cls: "comment", text: "// build passing ✓" }
      ]
    },
    both: {
      headline: "Design intent.<br><span class=\"gradient\">Working code.</span>",
      lead: "My sweet spot is the bridge between research-backed interfaces and production-ready software — messy input, clean product.",
      terminal: [
        { cls: "comment", text: "// dual mode active" },
        { cls: "prompt", text: "design", suffix: " + ", val: "development" },
        { cls: "prompt", text: "figma", suffix: " → ", val: "HTML prototype" },
        { cls: "prompt", text: "research", suffix: " → ", val: "shipped feature" },
        { cls: "comment", text: "// full stack designer ✦" }
      ]
    }
  };

  const heroHeadline = $("[data-hero-headline]");
  const heroLead = $("[data-hero-lead]");
  const heroTerminal = $("[data-hero-terminal]");

  const renderTerminal = (lines) => {
    if (!heroTerminal) return;
    heroTerminal.innerHTML = lines
      .map((line) => {
        if (line.cls === "comment") {
          return `<div class="line"><span class="comment">${line.text}</span></div>`;
        }
        return `<div class="line"><span class="key">${line.text}</span>${line.suffix || ""}<span class="val">${line.val}</span></div>`;
      })
      .join("");
  };

  const setMode = (mode) => {
    document.body.dataset.mode = mode;
    $$("[data-mode-btn]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.modeBtn === mode);
    });

    const copy = modeCopy[mode];
    if (heroHeadline && copy) heroHeadline.innerHTML = copy.headline;
    if (heroLead && copy) heroLead.textContent = copy.lead;
    if (copy) renderTerminal(copy.terminal);
  };

  $$("[data-mode-btn]").forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.dataset.modeBtn));
  });

  /* ─── Counter Animation ─── */
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || "";
    if (prefersReducedMotion) {
      el.textContent = target + suffix;
      return;
    }

    const duration = 1200;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  $$("[data-count]").forEach((el) => counterObserver.observe(el));

  /* ─── Reveal on Scroll ─── */
  if (!prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );

    $$(".reveal").forEach((el) => revealObserver.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("in-view"));
  }

  /* ─── Marquee Duplicate ─── */
  const marquee = $(".marquee-track");
  if (marquee && !prefersReducedMotion) marquee.innerHTML += marquee.innerHTML;

  /* ─── SAWI Case Study: Meta Lens ─── */
  const caseCopy = {
    role: "Role: UX/UI Designer at ISED — translating stakeholder needs into research-backed interface directions for a federal website modernization.",
    scope: "Scope: End-to-end from document audit and stakeholder interviews through Figma exploration, HTML prototypes, and usability validation.",
    tools: "Tools: Figma for visual range, HTML/CSS/JS for behavioral prototypes, structured testing protocols, and WCAG 2.2 AA alignment.",
    signal: "Signal: 20 test participants, 50+ mockups, 4 working HTML prototypes, and 30+ legacy documents reviewed and synthesized."
  };

  $$("[data-case-stat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-case-stat]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const lens = $("[data-stat-output]");
      if (lens) lens.textContent = caseCopy[btn.dataset.caseStat];
    });
  });

  /* ─── Process Steps Accordion ─── */
  $$("[data-process-step]").forEach((step) => {
    const btn = step.querySelector(".process-step-btn");
    btn.addEventListener("click", () => {
      const isOpen = step.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });

  /* ─── Before/After Comparison Slider ─── */
  const compareWrapper = $(".compare-wrapper");
  if (compareWrapper) {
    const after = $(".compare-after", compareWrapper);
    const handle = $(".compare-handle", compareWrapper);
    let dragging = false;

    const setPosition = (x) => {
      const rect = compareWrapper.getBoundingClientRect();
      let pct = ((x - rect.left) / rect.width) * 100;
      pct = Math.max(5, Math.min(95, pct));
      after.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      handle.style.left = `${pct}%`;
    };

    handle.addEventListener("mousedown", () => { dragging = true; });
    handle.addEventListener("touchstart", () => { dragging = true; }, { passive: true });
    window.addEventListener("mouseup", () => { dragging = false; });
    window.addEventListener("touchend", () => { dragging = false; });

    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      setPosition(e.clientX);
    });

    window.addEventListener("touchmove", (e) => {
      if (!dragging) return;
      setPosition(e.touches[0].clientX);
    }, { passive: true });

    compareWrapper.addEventListener("click", (e) => {
      if (e.target === handle) return;
      setPosition(e.clientX);
    });
  }

  /* ─── Case Study Section Nav ─── */
  const caseSections = $$("[data-case-section]");
  const caseNavLinks = $$(".case-nav a");

  if (caseSections.length && caseNavLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            caseNavLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { threshold: 0.3, rootMargin: "-80px 0px -40% 0px" }
    );
    caseSections.forEach((section) => sectionObserver.observe(section));
  }

  /* ─── Smooth anchor offset for fixed nav ─── */
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (id === "#") return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-height"), 10) || 72;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - offset - 16,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });
  });
})();
