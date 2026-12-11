// Page inspector: measures this page's own accessibility properties live and
// draws them as redline annotations. Nothing here is hard-coded: contrast is
// computed from the rendered colours, tab order from the DOM.
(() => {
  const toggle = document.getElementById("inspect-toggle");
  const status = document.getElementById("inspect-status");
  if (!toggle) return;

  const TEXT_SAMPLES = [
    ".top__name", ".hero__lede", ".hero__status", ".inspect__hint",
    ".case__summary", ".facts dt",
    ".job__when", ".job__org", ".foot__mail a", ".foot__note",
  ];

  let layer = null;
  let resizeTimer = 0;

  // ---- colour maths (WCAG 2.2 relative luminance) ----
  const parse = (str) => {
    const m = str.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = ({ r, g, b }) => {
    const c = [r, g, b].map((v) => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const backgroundOf = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const bg = parse(getComputedStyle(n).backgroundColor);
      if (bg && bg.a > 0.99) return bg;
    }
    return parse(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255 };
  };
  const contrast = (el) => {
    const fg = parse(getComputedStyle(el).color);
    const bg = backgroundOf(el);
    const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
    return (hi + 0.05) / (lo + 0.05);
  };
  const isLarge = (el) => {
    const s = getComputedStyle(el);
    const px = parseFloat(s.fontSize);
    return px >= 24 || (px >= 18.66 && parseInt(s.fontWeight, 10) >= 700);
  };
  const grade = (ratio, large) => {
    if (ratio >= (large ? 4.5 : 7)) return "AAA";
    if (ratio >= (large ? 3 : 4.5)) return "AA";
    return "fails";
  };

  // ---- what to measure ----
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && !el.closest(".sr, [hidden]");
  };
  const tabStops = () =>
    [...document.querySelectorAll("a[href], button, input, select, textarea, [tabindex]")]
      .filter((el) => el.tabIndex >= 0 && !el.disabled && visible(el) && !el.classList.contains("skip"));

  // ---- drawing ----
  const place = (cls, rect, text) => {
    const d = document.createElement("div");
    d.className = cls;
    d.style.left = `${rect.left + scrollX}px`;
    d.style.top = `${rect.top + scrollY}px`;
    if (rect.width != null) { d.style.width = `${rect.width}px`; d.style.height = `${rect.height}px`; }
    if (text) d.textContent = text;
    layer.appendChild(d);
    return d;
  };
  const tagAbove = (rect, text) => {
    const t = place("ix-tag", { left: rect.left, top: rect.top }, text);
    t.style.top = `${rect.top + scrollY - t.offsetHeight - 3}px`;
    const overflow = rect.left + t.offsetWidth - document.documentElement.clientWidth + 4;
    if (overflow > 0) t.style.left = `${rect.left + scrollX - overflow}px`;
  };

  const draw = () => {
    layer?.remove();
    layer = document.createElement("div");
    layer.className = "ix-layer ix-on";
    layer.setAttribute("aria-hidden", "true");
    layer.style.height = `${document.documentElement.scrollHeight}px`;
    document.body.appendChild(layer);

    let headings = 0, samples = 0, failing = 0, lowest = Infinity;

    document.querySelectorAll("h1, h2, h3, h4").forEach((h) => {
      if (!visible(h)) return;
      const r = h.getBoundingClientRect();
      const ratio = contrast(h);
      const g = grade(ratio, isLarge(h));
      headings++; lowest = Math.min(lowest, ratio); if (g === "fails") failing++;
      place("ix-box", { left: r.left, top: r.top, width: r.width, height: r.height });
      tagAbove(r, `${h.tagName}  ${ratio.toFixed(1)}:1 ${g}`);
    });

    TEXT_SAMPLES.forEach((sel) => {
      const el = document.querySelector(sel);
      if (!el || !visible(el)) return;
      const r = el.getBoundingClientRect();
      const ratio = contrast(el);
      const g = grade(ratio, isLarge(el));
      samples++; lowest = Math.min(lowest, ratio); if (g === "fails") failing++;
      place("ix-box", { left: r.left, top: r.top, width: r.width, height: r.height });
      tagAbove(r, `text  ${ratio.toFixed(1)}:1 ${g}`);
    });

    document.querySelectorAll("img").forEach((img) => {
      if (!visible(img)) return;
      const r = img.getBoundingClientRect();
      const alt = img.getAttribute("alt");
      place("ix-box", { left: r.left, top: r.top, width: r.width, height: r.height });
      tagAbove({ left: r.left, top: r.top + 26 }, alt ? `alt="${alt}"` : `alt="" decorative`);
    });

    document.querySelectorAll(".btn").forEach((el) => {
      if (!visible(el)) return;
      const r = el.getBoundingClientRect();
      place("ix-tag", { left: r.left, top: r.bottom + 4 },
        `target ${Math.round(r.width)}×${Math.round(r.height)}`);
    });

    const stops = tabStops();
    stops.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      place("ix-tab", { left: r.left - 11, top: r.top - 11 }, String(i + 1));
    });

    return { headings, samples, failing, lowest, stops: stops.length };
  };

  const setOn = (on) => {
    toggle.setAttribute("aria-pressed", String(on));
    toggle.querySelector(".inspect__label").textContent = on ? "Hide inspector" : "Inspect this page";
    if (on) {
      const s = draw();
      status.textContent =
        `Inspector on. ${s.headings} headings and ${s.samples} text samples measured, ` +
        (s.failing ? `${s.failing} below WCAG AA. ` : `all pass WCAG AA, lowest contrast ${s.lowest.toFixed(1)} to 1. `) +
        `${s.stops} keyboard tab stops numbered in order.`;
    } else {
      layer?.remove(); layer = null;
      status.textContent = "Inspector off.";
    }
  };

  toggle.addEventListener("click", () => setOn(toggle.getAttribute("aria-pressed") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && layer) { setOn(false); toggle.focus(); }
  });
  addEventListener("resize", () => {
    if (!layer) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { draw(); layer.classList.remove("ix-on"); }, 150);
  });
})();
