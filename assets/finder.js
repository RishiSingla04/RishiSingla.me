// Quick search. The list is plain HTML and works without this script; the
// script filters it and adds the page check. Nothing typed leaves the browser.
(() => {
  const $ = (id) => document.getElementById(id);
  const input = $("finder-in"), list = $("finder-list"), status = $("finder-status"), none = $("finder-none");
  const hits = [...list.querySelectorAll(".hit")];
  const text = new Map(hits.map((h) => [h, `${h.querySelector(".hit__name").textContent} ${h.querySelector(".hit__note").textContent} ${h.dataset.find}`.toLowerCase()]));
  // Prefer whole words, so "java" finds Java and not JavaScript. Fall back to
  // partial matches while someone is still typing.
  const tokens = new Map(hits.map((h) => [h, new Set(text.get(h).split(/[^a-z0-9+/]+/))]));
  const finds = (w) => (hits.some((h) => tokens.get(h).has(w)) ? (h) => tokens.get(h).has(w) : (h) => text.get(h).includes(w));
  const shown = () => hits.filter((h) => !h.hidden);

  const filter = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    const tests = words.map(finds);
    hits.forEach((h) => {
      const secret = "hidden" in h.dataset; // only turns up when searched for by name
      const match = secret ? words.every((w) => h.dataset.find.split(" ").includes(w)) : tests.every((t) => t(h));
      h.hidden = !match || (secret && !words.length);
      h.classList.remove("hit--first");
    });
    list.querySelectorAll(".finder__group").forEach((g) => { g.hidden = !g.querySelector(".hit:not([hidden])"); });
    const n = shown().length;
    none.hidden = n > 0;
    if (words.length && n) shown()[0].classList.add("hit--first"); // what Enter will open
    status.textContent = words.length ? `${n} ${n === 1 ? "result" : "results"}` : "";
    list.scrollTop = 0;
  };
  input.addEventListener("input", filter);

  // ---- keyboard: Ctrl/Cmd+K to search, arrows to move, Enter to open ----
  if (/Mac|iPhone|iPad/.test(navigator.platform)) $("finder-key").textContent = "⌘ K";
  addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); input.focus(); input.select(); }
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && input.value.trim()) shown()[0]?.querySelector(".hit__go").click();
    if (e.key === "Escape") { input.value = ""; filter(); }
  });
  document.querySelector(".finder").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const stops = [input, ...shown().map((h) => h.querySelector(".hit__go"))];
    const i = stops.indexOf(document.activeElement);
    stops[Math.max(0, Math.min(stops.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))].focus();
  });

  // ---- rows that do something ----
  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
  const toggle = (btn, build) => {
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    if (open) btn.nextElementSibling.remove();
    else { btn.after(build()); btn.scrollIntoView({ block: "nearest" }); btn.nextElementSibling.scrollIntoView({ block: "nearest" }); }
  };

  const scan = () => {
    const rows = [];
    const check = (name, ok, good, bad) => rows.push(el("li", "", name, el("span", ok ? "is-pass" : "is-warn", ok ? good : bad)));
    let cookies = 0;
    try { cookies = document.cookie ? document.cookie.split(";").length : 0; } catch {}
    const outside = performance.getEntriesByType("resource").filter((r) => new URL(r.name).host !== location.host).length;
    const noAlt = [...document.images].filter((i) => !i.hasAttribute("alt")).length;
    check("Encrypted connection", location.protocol === "https:", "Yes", "No, local copy");
    check("Content Security Policy", !!document.querySelector('meta[http-equiv="Content-Security-Policy"]'), "On", "Off in this copy");
    check("Cookies", cookies === 0, "None", `${cookies} found`);
    check("Requests to other sites", outside === 0, "None", `${outside} found`);
    check("Images missing alt text", noAlt === 0, "None", `${noAlt} found`);
    return el("div", "hit__more", el("ul", "", ...rows), el("p", "", "Measured just now in your browser. It missed one thing: search for \"secret\"."));
  };

  const secret = () => {
    const code = "ZmxhZ3tnb29kLXNlY3VyaXR5LWlzLWdvb2QtdXh9";
    const out = el("p", "", code);
    const note = el("p", "", "This is encoded, not encrypted, so anyone can read it.");
    const btn = el("button", "btn", "Decode it");
    btn.type = "button";
    btn.addEventListener("click", () => {
      out.textContent = atob(code); out.className = "is-pass";
      note.textContent = "You found the flag. Put it in the subject line when you email me.";
      status.textContent = `${out.textContent}. ${note.textContent}`;
      btn.remove();
    });
    return el("div", "hit__more", out, note, el("p", "", btn));
  };

  list.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-do]");
    if (!btn) return;
    if (btn.dataset.do === "scan") toggle(btn, scan);
    if (btn.dataset.do === "secret") toggle(btn, secret);
    if (btn.dataset.do === "copy") {
      const name = btn.querySelector(".hit__name");
      try { await navigator.clipboard.writeText("Rs.Rishi.Singla@gmail.com"); name.textContent = "Email copied"; }
      catch { name.textContent = "Copy this address"; }
      status.textContent = name.textContent;
      setTimeout(() => { name.textContent = "Copy my email"; }, 2500);
    }
  });
})();
