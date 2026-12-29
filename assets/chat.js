// Chat panel. There is no AI and no server: each question is matched to a
// prewritten answer by keyword. Input is only ever printed with textContent.
(() => {
  const log = document.getElementById("chat-log");
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-in");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
  const p = (...kids) => el("p", "", ...kids);
  const cards = (...items) => el("ul", "chat__cards", ...items.map(([name, note, href]) => {
    const a = el("a", "", el("b", "", name), el("span", "", note));
    a.href = href;
    return el("li", "", a);
  }));

  // ---- things to link to ----
  const SAWI = ["Spectrum auctions redesign", "ISED case study, tested with 20 people", "projects/projects.html"];
  const HOTEL = ["Hotel booking app", "Java and PostgreSQL, on GitHub", "https://github.com/RishiSingla04/HotelsRUs"];
  const TIME = ["Timesheet tracker", "No-login shift logger for Google Sheets", "#timesheet"];
  const SALES = ["Sales tracker", "Family sales, stock and profit", "#sales"];
  const GITHUB = ["GitHub", "RishiSingla04", "https://github.com/RishiSingla04"];
  const JOBS = ["Experience", "ISED and City of Brampton", "#experience"];
  const RESUME = ["Resume", "PDF", "Rishi's%20Resume.pdf"];
  const EMAIL = ["Email", "Rs.Rishi.Singla@gmail.com", "mailto:Rs.Rishi.Singla@gmail.com"];
  const LINKEDIN = ["LinkedIn", "rs-rishi-singla", "https://www.linkedin.com/in/rs-rishi-singla"];

  // ---- a real check of the page you are on ----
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
    return el("ul", "chat__checks", ...rows);
  };

  const ASK = {
    design: "What have you designed?",
    built: "What have you built?",
    skills: "What do you work with?",
    looking: "What roles are you looking for?",
    contact: "How do I reach you?",
    decode: "Decode it",
  };

  // ---- answers: keywords, reply, follow-up questions ----
  const TOPICS = [
    { keys: "decode", say: () => { const f = p(atob("ZmxhZ3tnb29kLXNlY3VyaXR5LWlzLWdvb2QtdXh9")); f.className = "is-pass"; return [f, p("You found the flag. Put it in the subject line when you email me.")]; }, next: ["contact"] },
    { keys: "secret flag hidden ctf puzzle", say: () => [p("ZmxhZ3tnb29kLXNlY3VyaXR5LWlzLWdvb2QtdXh9"), p("That's encoded, not encrypted, so anyone can read it.")], next: ["decode"] },
    { keys: "ai bot chatbot chatgpt claude gpt human robot llm scripted", say: () => [p("There's no AI here. Your question is matched to answers written in advance, inside your browser. It can't make things up, and nothing you type is sent anywhere.")], next: ["design", "built"] },
    { keys: "clearance", say: () => [p("I hold Secret-level security clearance from my work at ISED.")], next: ["looking", "contact"] },
    // specific skills, each with where it was used
    { keys: "java", say: () => [p("Yes. I used Java for a hotel booking app with separate customer and admin interfaces."), cards(HOTEL)], next: ["built", "skills"] },
    { keys: "javascript js", say: () => [p("Yes. The timesheet tracker is JavaScript, and so is this chat."), cards(TIME)], next: ["built", "skills"] },
    { keys: "sql postgres postgresql database", say: () => [p("Yes, mostly PostgreSQL. On the hotel booking app, schema changes and indexing cut data retrieval time by 20%."), cards(HOTEL)], next: ["built", "skills"] },
    { keys: "firebase", say: () => [p("Yes. My family's sales tracker stores its data in Firebase."), cards(SALES)], next: ["built", "skills"] },
    { keys: "python", say: () => [p("Yes, for coursework and side projects."), cards(GITHUB)], next: ["built", "skills"] },
    { keys: "html css", say: () => [p("Yes. I worked on the HTML prototype for the Spectrum auctions redesign, which went through 4 rounds of changes."), cards(SAWI)], next: ["design", "built"] },
    { keys: "figma", say: () => [p("Yes. I made more than 50 Figma screens for the Spectrum auctions redesign."), cards(SAWI)], next: ["design", "skills"] },
    { keys: "accessibility accessible a11y wcag nvda screenreader disability", say: () => [p("I design and test to WCAG 2.2 AA. At ISED I tested a certificate renewal form with the NVDA screen reader and keyboard."), cards(JOBS)], next: ["design", "skills"] },
    // broader topics
    { keys: "design designed designer ux ui sawi spectrum auction case prototype research usability portfolio", say: () => [p("My main case study is the Spectrum auctions website at ISED. I helped turn one long page into four, prototype it in HTML and test it with 20 people. It is live on Canada.ca."), cards(SAWI, ["See it live", "Spectrum auctions on Canada.ca", "https://ised-isde.canada.ca/site/spectrum-management-telecommunications/en/spectrum-allocation/spectrum-auctions"], ["Other ISED work", "A renewal form and an upload flow", "#experience"])], next: ["built", "skills"] },
    { keys: "build built project app code coded coding program timesheet sale hotel tracker developer dev software", say: () => [p("Here are three. Each one started with a specific person or problem."), cards(TIME, SALES, HOTEL)], next: ["skills", "design"] },
    { keys: "skill tool stack language technology tech", say: () => [p("For design: user research, usability testing and Figma."), p("For code: HTML, CSS, JavaScript, Java, Python and SQL."), p("For testing: test cases, end-to-end testing and NVDA.")], next: ["design", "built"] },
    { keys: "know used familiar", weight: 0.5, say: () => [p("I haven't written about that one here, so email me and ask. What I use most is Figma, HTML, CSS, JavaScript, Java, Python and SQL."), cards(EMAIL)], next: ["skills", "built"] },
    { keys: "experience job work worked ised government brampton career qa testing background company", say: () => [p("I've been a student UX/UI designer at ISED since January 2025, with a rotation in QA. Before that I ran STEM programs for the City of Brampton."), cards(JOBS, RESUME)], next: ["design", "looking"] },
    { keys: "school study university uottawa degree graduate graduating graduation education student", say: () => [p("I'm finishing Computer Science at the University of Ottawa and graduate in April 2027.")], next: ["looking", "skills"] },
    { keys: "role looking hire hiring available availability open position opportunity based location toronto gta mississauga when start", say: () => [p("UX, front-end, design engineering and security roles in the Greater Toronto Area. I graduate in April 2027."), cards(RESUME, EMAIL)], next: ["contact", "design"] },
    { keys: "resume cv", weight: 2, say: () => [p("Here it is."), cards(RESUME)], next: ["contact"] },
    { keys: "contact email reach linkedin github message call talk touch", weight: 1.5, say: () => [p("Email is best."), cards(EMAIL, LINKEDIN, GITHUB)], next: ["looking"] },
    { keys: "secure security cyber cybersecurity cookie privacy private safe scan hack track tracking", say: () => [p("I just checked, right here in your browser:"), scan(), p("It missed one thing. Ask me about the secret.")], next: ["built", "contact"] },
    { keys: "hi hello hey", weight: 0.5, say: () => [p("Hi! Ask about my design work, my code or how to reach me.")], next: ["design", "built"] },
    { keys: "thanks thank great cool nice", weight: 0.5, say: () => [p("Glad that helped.")], next: ["contact"] },
  ].map((t) => ({ weight: 1, ...t, keys: new Set(t.keys.split(" ")) }));
  const NONE = { say: () => [p("I haven't written an answer for that one. Email me and I'll reply myself, or try one of these."), cards(EMAIL)], next: ["design", "built", "looking"] };

  const find = (q) => {
    const words = new Set(q.toLowerCase().replace(/screen reader/g, "screenreader").replace(/you work with|do you know\W*$/g, "skills").split(/[^a-z0-9]+/).filter(Boolean));
    let best = NONE, top = 0;
    for (const t of TOPICS) {
      let score = 0;
      for (const w of words) if (t.keys.has(w) || t.keys.has(w.replace(/s$/, ""))) score += t.weight;
      if (score > top) { top = score; best = t; }
    }
    return best;
  };

  // ---- conversation ----
  const chips = (keys) => el("div", "chat__next", ...keys.map((k) => {
    const b = el("button", "", ASK[k]);
    b.type = "button";
    b.addEventListener("click", () => { const q = ask(ASK[k]); q.focus({ preventScroll: true }); });
    return b;
  }));
  const toTop = (n) => { log.scrollTop = n.offsetTop - 16; };

  let waiting = 0, pending = null;
  const ask = (text) => {
    if (pending) { clearTimeout(waiting); pending(); } // finish the last answer first
    log.querySelector(".chat__next")?.remove();
    const q = el("p", "chat__q", text);
    q.tabIndex = -1;
    const topic = find(text);
    const dots = el("div", "chat__dots", el("i"), el("i"), el("i"));
    dots.setAttribute("aria-hidden", "true");
    log.append(q, dots);
    toTop(q);
    pending = () => {
      pending = null;
      dots.remove();
      log.append(el("div", "chat__a", ...topic.say()), chips(topic.next));
      toTop(q);
    };
    if (calm) pending(); else waiting = setTimeout(() => pending?.(), 550);
    return q;
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (text) { input.value = ""; ask(text); }
  });
  log.append(chips(["design", "built", "skills", "looking", "contact"]));
})();
