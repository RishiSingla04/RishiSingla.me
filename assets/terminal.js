// Homepage terminal. Everything typed is printed with textContent, never as
// HTML, so input can't inject markup. Nothing is sent anywhere.
(() => {
  const out = document.getElementById("sh-out");
  const form = document.getElementById("sh-form");
  const input = document.getElementById("sh-in");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const past = [];
  let at = 0;
  let seen = false; // has .secret been read yet?
  let boot = 0; // timer for the opening scan

  // ---- printing ----
  const el = (tag, cls, ...kids) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    n.append(...kids);
    return n;
  };
  const link = (text, href) => { const a = el("a", "", text); a.href = href; return a; };
  const text = (s, cls) => el("p", cls, s);
  const row = (key, ...val) => el("p", "sh__row", el("span", "sh__key", key), el("span", "", ...val));

  // ---- a real check of the page you are on ----
  const scan = () => {
    const check = (name, ok, good, bad) =>
      el("p", "sh__row sh__row--scan", el("span", ok ? "sh__ok" : "sh__warn", ok ? "pass" : "check"), el("span", "", `${name}: ${ok ? good : bad}`));
    let cookies = 0;
    try { cookies = document.cookie ? document.cookie.split(";").length : 0; } catch {}
    const outside = performance.getEntriesByType("resource").filter((r) => new URL(r.name).host !== location.host).length;
    const noAlt = [...document.images].filter((i) => !i.hasAttribute("alt")).length;
    const csp = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    return [
      check("Connection", location.protocol === "https:", "encrypted with HTTPS", "not encrypted, probably a local copy"),
      check("Content Security Policy", !!csp, "on", "not set in this copy"),
      check("Cookies", cookies === 0, "none set", `${cookies} found`),
      check("Third-party requests", outside === 0, "none", `${outside} found`),
      check("Images missing alt text", noAlt === 0, "none", `${noAlt} found`),
    ];
  };

  const SECRET = "ZmxhZ3tnb29kLXNlY3VyaXR5LWlzLWdvb2QtdXh9";
  const FILES = {
    "about.json": () => run.about(),
    "work.md": () => run.projects(),
    "experience.log": () => run.experience(),
    "resume.pdf": () => run.resume(),
    ".secret": () => (seen = true) && [text(SECRET), text("Encoded, not encrypted, so anyone can read it. Type: decode", "sh__dim")],
  };

  const run = {
    help: () => [
      row("projects", "things I've designed and built"),
      row("experience", "where I've worked"),
      row("skills", "what I work with"),
      row("about", "the short version"),
      row("resume", "PDF"),
      row("contact", "email, LinkedIn, GitHub"),
      row("scan", "check this page's security, live"),
      row("ls", "list files. There may be a hidden one"),
      row("theme", "switch light and dark"),
      row("clear", "empty the screen"),
    ],
    projects: () => [
      row("sawi", link("Spectrum auctions redesign", "projects/projects.html"), ", tested with 20 people"),
      row("timesheet", "No-login shift logger that writes to Google Sheets"),
      row("sales", "Family sales and stock tracker on PostgreSQL"),
      row("hotel", link("Hotel booking app", "https://github.com/RishiSingla04/HotelsRUs"), " in Java and PostgreSQL"),
      row("cerberus", link("3D Mars rover", "https://skfb.ly/oCS9o"), ", top 5 at WolfHacks 2021"),
    ],
    experience: () => [
      row("2025 to now", "Student UX/UI Designer, ISED"),
      row("2023 to 2024", "STEM Director, City of Brampton"),
      row("2022", "Camp Leader, City of Brampton"),
      el("p", "", link("Full details", "#experience")),
    ],
    skills: () => [
      row("design", "User research, usability testing, Figma, WCAG 2.2 AA"),
      row("build", "HTML, CSS, JavaScript, Java, Python, SQL"),
      row("test", "Test cases, end-to-end, NVDA, keyboard"),
    ],
    about: () => [
      text("Rishi Singla. Computer Science at uOttawa, graduating April 2027."),
      text("Two years designing and testing public services at ISED. Looking for UX, front-end and security roles in the GTA."),
    ],
    resume: () => [el("p", "", link("Open my resume (PDF)", "Rishi's%20Resume.pdf"))],
    contact: () => [
      row("email", link("Rs.Rishi.Singla@gmail.com", "mailto:Rs.Rishi.Singla@gmail.com")),
      row("linkedin", link("rs-rishi-singla", "https://www.linkedin.com/in/rs-rishi-singla")),
      row("github", link("RishiSingla04", "https://github.com/RishiSingla04")),
    ],
    scan,
    ls: (arg) => {
      const all = /^-\w*a/.test(arg);
      const names = Object.keys(FILES).filter((f) => all || f[0] !== ".");
      return [text(names.join("   ")), text(all ? "Read one with: cat .secret" : "Hidden files need: ls -a", "sh__dim")];
    },
    cat: (arg) => (Object.hasOwn(FILES, arg) ? FILES[arg]() : [text(arg ? `No file called ${arg}. Try ls.` : "Which file? Try: cat about.json", "sh__warn")]),
    decode: (arg) => {
      if (!arg && seen) arg = SECRET;
      if (!arg) return [text("Decode what? Find some encoded text first.", "sh__warn")];
      try {
        const plain = atob(arg.trim());
        if (!plain || /[^\x20-\x7e]/.test(plain)) throw 0;
        const won = arg.trim() === SECRET;
        return [text(plain, won ? "sh__ok" : ""), ...(won ? [text("You found the flag. Put it in the subject line when you email me.")] : [])];
      } catch { return [text("That isn't Base64 text. Try decode on its own after cat .secret.", "sh__warn")]; }
    },
    theme: () => [text(`Switched to the ${window.toggleTheme()} theme.`)],
    sudo: () => [text("Nice try. You have read access only.", "sh__warn")],
    clear: () => null,
  };
  const alias = { work: "projects", whoami: "about", hire: "contact", email: "contact", cv: "resume", "?": "help", dir: "ls" };

  const submit = (raw) => {
    clearTimeout(boot);
    const line = raw.trim().replace(/\s+/g, " ");
    if (!line) return;
    past.push(line); at = past.length;
    const [first, ...rest] = line.split(" ");
    const name = alias[first.toLowerCase()] ?? first.toLowerCase();
    if (name === "clear") { out.replaceChildren(); return; }
    const echo = text(line, "sh__cmd");
    const res = Object.hasOwn(run, name) ? run[name](rest.join(" ")) : [text(`I don't know "${first}". Type help to see what works.`, "sh__warn")];
    out.append(echo, ...res);
    out.scrollTop = echo.offsetTop - 16;
  };

  form.addEventListener("submit", (e) => { e.preventDefault(); submit(input.value); input.value = ""; });
  input.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    at = Math.max(0, Math.min(past.length, at + (e.key === "ArrowUp" ? -1 : 1)));
    input.value = past[at] ?? "";
  });
  document.querySelectorAll("[data-cmd]").forEach((b) => b.addEventListener("click", () => submit(b.dataset.cmd)));

  // ---- opening moment: the page scans itself once ----
  addEventListener("load", () => {
    if (out.childElementCount) return;
    const lines = [text("scan", "sh__cmd"), ...scan(), text(""), text("That check just ran in your browser. Type a command or tap one below.", "sh__dim")];
    if (calm) { out.append(...lines); return; }
    out.setAttribute("aria-live", "off");
    const next = () => {
      out.append(lines.shift());
      if (lines.length) boot = setTimeout(next, 220);
      else out.removeAttribute("aria-live");
    };
    next();
  });
  form.addEventListener("focusin", () => out.removeAttribute("aria-live"));
})();
