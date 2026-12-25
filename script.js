"use strict";
/* Abdellah Rahil — portfolio interactions.
   Theme, nav, reveal animations, project filter/search/modal,
   copy-email, contact form (mailto), music toggle, back-to-top. */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const EMAIL = "abdellahrahil503@gmail.com";

/* ================= Theme (persisted) ================= */
(function initTheme() {
  const btn = $("#themeBtn");
  const root = document.documentElement;
  function sync() {
    const light = root.getAttribute("data-theme") === "light";
    if (btn) {
      btn.setAttribute("aria-pressed", String(light));
      btn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
      btn.title = light ? "Switch to dark mode" : "Switch to light mode";
      btn.innerHTML = `<i class="fas fa-${light ? "moon" : "sun"}" aria-hidden="true"></i>`;
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", light ? "#e9eef8" : "#070b1a");
  }
  sync();
  btn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("ar-theme", next); } catch (e) { /* private mode */ }
    sync();
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
  });
})();

/* ================= Header, progress, back-to-top ================= */
(function initChrome() {
  const header = $("#siteHeader");
  const progress = $("#scrollProgress");
  const toTop = $("#backToTop");
  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle("scrolled", y > 12);
    toTop?.classList.toggle("show", y > 600);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop?.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" }));
})();

/* ================= Mobile menu ================= */
(function initMenu() {
  const burger = $("#hamburger");
  const links = $("#navLinks");
  if (!burger || !links) return;
  function setOpen(open) {
    links.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    const icon = burger.querySelector("i");
    if (icon) icon.className = `fas fa-${open ? "xmark" : "bars"}`;
  }
  burger.addEventListener("click", () => setOpen(!links.classList.contains("open")));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && links.classList.contains("open")) { setOpen(false); burger.focus(); }
  });
  document.addEventListener("click", (e) => {
    const inNav = e.composedPath().some((el) => el.classList?.contains("nav"));
    if (links.classList.contains("open") && !inNav) setOpen(false);
  });
})();

/* ================= Active nav + reveal on scroll ================= */
(function initObservers() {
  const navLinks = $$("[data-nav]");
  const sections = navLinks
    .map((a) => document.getElementById(a.dataset.nav))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const navObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((a) =>
            a.classList.toggle("active", a.dataset.nav === entry.target.id));
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach((s) => navObs.observe(s));

    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -6% 0px" });
    $$(".reveal").forEach((el) => revealObs.observe(el));
    /* Safety net: anything still hidden after 2.5s (fast anchor jumps,
       odd IO behaviour) is shown rather than left invisible. */
    setTimeout(() => $$(".reveal:not(.in-view)").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.2) el.classList.add("in-view");
    }), 2500);
  } else {
    $$(".reveal").forEach((el) => el.classList.add("in-view"));
  }
})();

/* ================= Rotating hero role ================= */
(function initRole() {
  const el = $("#roleText");
  if (!el) return;
  const roles = [
    "IT Support Specialist",
    "Junior Developer",
    "Laravel & React Builder",
    "Automation Enthusiast",
  ];
  if (prefersReducedMotion) { el.textContent = roles[0] + " & Junior Developer"; return; }
  let role = 0, char = roles[0].length, deleting = true;
  function tick() {
    const word = roles[role];
    el.textContent = word.slice(0, char);
    let delay = deleting ? 42 : 78;
    if (!deleting && char === word.length) { delay = 2100; deleting = true; }
    else if (deleting && char === 0) {
      deleting = false; role = (role + 1) % roles.length; delay = 350;
    } else {
      char += deleting ? -1 : 1;
    }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 2400);
})();

/* ================= Projects: data, filter, search, modal ================= */
const CATEGORIES = {
  web: "Web App",
  support: "IT & Support Tool",
  automation: "Automation & AI",
};

const PROJECTS = [
  {
    title: "MD Helpdesk",
    category: "support",
    icon: "fa-headset",
    featured: true,
    description:
      "Full helpdesk system built for MD Call Center: employees open tickets, support staff solve them, and admins manage departments, services and categories.",
    features: [
      "Ticket lifecycle with comments, internal notes and full history",
      "Role-based access: employees see their tickets, admins see everything",
      "Filters, overdue flags and a solved-tickets history with PDF export",
      "Dark mode, session restore and login throttling",
    ],
    stack: ["Laravel", "React", "TypeScript", "MySQL"],
    repo: "md-helpdesk",
  },
  {
    title: "Darija AI Assistant",
    category: "automation",
    icon: "fa-comments",
    featured: true,
    description:
      "A responsive AI chat assistant that speaks Moroccan Darija, powered by n8n and Gemini — making conversational AI feel local and natural.",
    features: [
      "Chat experience tuned for Moroccan Darija",
      "n8n workflow orchestrating Gemini responses",
      "Responsive chat interface built with TypeScript",
    ],
    stack: ["TypeScript", "n8n", "Gemini"],
    repo: "cursing-ai",
  },
  {
    title: "Shortactic",
    category: "web",
    icon: "fa-bolt",
    featured: true,
    description:
      "A modern URL shortener with QR codes, custom aliases, provider selection and click analytics.",
    features: [
      "Short links with custom aliases",
      "QR code generation for every link",
      "Click analytics to track link performance",
    ],
    stack: ["JavaScript", "QR Codes", "Analytics"],
    repo: "shortactic",
  },
  {
    title: "Audio Report AI",
    category: "automation",
    icon: "fa-wave-square",
    description:
      "AI workflow that transcribes audio conversations with Groq Whisper, analyzes tone, emotions, professionalism, clarity and respect, then generates a clear PDF communication report.",
    features: [
      "Speech-to-text with Groq Whisper",
      "AI analysis of tone, emotions and speaker turns",
      "Automatic PDF report — built for coaching, customer service and interviews",
    ],
    stack: ["n8n", "Groq Whisper", "AI Analysis", "PDF"],
    repo: "raport-audio",
  },
  {
    title: "24h Email Resume",
    category: "automation",
    icon: "fa-envelope-open-text",
    description:
      "An n8n workflow that reads the last 24 hours of Gmail and delivers a clean AI-written summary, organized by urgency.",
    features: [
      "Scheduled daily digest of the inbox",
      "Gemini summarizes and prioritizes messages",
      "Summary archived to Google Docs",
    ],
    stack: ["n8n", "Gmail API", "Gemini", "Google Docs"],
    repo: "24h-email-resume",
  },
  {
    title: "Illumenor",
    category: "web",
    icon: "fa-magnifying-glass",
    description:
      "Social media profile discovery app: search public profiles by name and region through Google Custom Search.",
    features: [
      "Profile search by name and region",
      "React + TypeScript front end on a Laravel API",
    ],
    stack: ["React", "Laravel", "TypeScript", "Tailwind"],
    repo: "illuminor-social-finder",
  },
  {
    title: "Promos Scraper",
    category: "automation",
    icon: "fa-tags",
    description:
      "Scrapes promotional products and prices, stores them in MySQL and serves them through a PHP API with a searchable web interface.",
    features: [
      "Automated scraping of live promotions",
      "MySQL storage with a JSON API",
      "Searchable product display",
    ],
    stack: ["PHP", "MySQL", "Bootstrap", "JavaScript"],
    repo: "promotion-scraper",
  },
  {
    title: "Gym App",
    category: "web",
    icon: "fa-dumbbell",
    description:
      "Flask gym management system with member CRUD, attendance tracking, payments, dashboard stats and Excel export.",
    features: [
      "Members, attendance and payments in one place",
      "Dashboard statistics and Excel export",
    ],
    stack: ["Python", "Flask", "SQLite"],
    repo: "GYM-APP-by-python",
  },
  {
    title: "This Portfolio",
    category: "web",
    icon: "fa-id-card",
    description:
      "The site you are looking at: Apple-style liquid-glass design over a living scene of silk ribbons, a neural constellation and glass prisms — move your cursor, click, scroll — with dark/light themes and filterable projects.",
    features: [
      "Interactive background: pointer-reactive aurora, glass bubbles, click ripples and scroll parallax (calm under reduced-motion)",
      "Liquid-glass surfaces with specular highlights and springy micro-interactions",
      "Persisted theme, project filtering/search and detail modal",
      "SEO/social meta, keyboard-friendly navigation, reduced-motion support",
    ],
    stack: ["HTML", "CSS", "JavaScript"],
    repo: "portfolio",
  },
];

(function initProjects() {
  const grid = $("#projectsGrid");
  const count = $("#projectCount");
  const empty = $("#projectsEmpty");
  const search = $("#projectSearch");
  const filterBtns = $$(".filter-btn");
  if (!grid) return;

  let activeFilter = "all";
  let query = "";

  function matches(p) {
    const inCategory = activeFilter === "all" || p.category === activeFilter;
    if (!inCategory) return false;
    if (!query) return true;
    const haystack = [p.title, p.description, CATEGORIES[p.category], ...p.stack]
      .join(" ").toLowerCase();
    return query.toLowerCase().split(/\s+/).every((w) => haystack.includes(w));
  }

  function cardHTML(p, index) {
    const tags = p.stack.map((s) => `<li>${s}</li>`).join("");
    return `
      <button type="button" class="project-card glass" data-index="${index}"
              aria-haspopup="dialog" aria-label="View details for ${p.title}">
        <span class="card-top">
          <span class="project-icon"><i class="fas ${p.icon}" aria-hidden="true"></i></span>
          ${p.featured ? '<span class="featured-badge">Featured</span>' : ""}
        </span>
        <span class="card-cat">${CATEGORIES[p.category]}</span>
        <h3>${p.title}</h3>
        <p>${p.description}</p>
        <ul class="tags">${tags}</ul>
        <span class="card-more">View details <i class="fas fa-arrow-right" aria-hidden="true"></i></span>
      </button>`;
  }

  function render() {
    const visible = PROJECTS.map((p, i) => ({ p, i })).filter(({ p }) => matches(p));
    grid.innerHTML = visible.map(({ p, i }) => cardHTML(p, i)).join("");
    if (count) {
      count.textContent =
        `Showing ${visible.length} of ${PROJECTS.length} projects` +
        (activeFilter !== "all" ? ` · ${CATEGORIES[activeFilter]}` : "") +
        (query ? ` · “${query}”` : "");
    }
    if (empty) empty.hidden = visible.length > 0;
  }

  filterBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      render();
    }));

  let searchTimer;
  search?.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { query = search.value.trim(); render(); }, 140);
  });

  $("#clearFilters")?.addEventListener("click", () => {
    query = "";
    if (search) search.value = "";
    filterBtns.find((b) => b.dataset.filter === "all")?.click();
  });

  /* ---- Modal ---- */
  const backdrop = $("#modalBackdrop");
  const modal = $("#projectModal");
  let lastFocused = null;

  function openModal(project, trigger) {
    lastFocused = trigger || document.activeElement;
    $("#modalCategory").textContent = CATEGORIES[project.category];
    $("#modalTitle").textContent = project.title;
    $("#modalDesc").textContent = project.description;
    $("#modalFeatures").innerHTML =
      project.features.map((f) => `<li>${f}</li>`).join("");
    $("#modalTags").innerHTML =
      project.stack.map((s) => `<li>${s}</li>`).join("");
    const actions = $("#modalActions");
    actions.innerHTML = project.repo
      ? `<a class="btn btn-primary" href="https://github.com/LEMILL10N/${project.repo}"
            target="_blank" rel="noopener noreferrer">
           <i class="fab fa-github" aria-hidden="true"></i> View on GitHub</a>
         <a class="btn btn-glass" href="#contacts" data-close-modal>Ask me about it</a>`
      : `<a class="btn btn-primary" href="https://github.com/LEMILL10N"
            target="_blank" rel="noopener noreferrer">
           <i class="fab fa-github" aria-hidden="true"></i> My GitHub</a>
         <a class="btn btn-glass" href="#contacts" data-close-modal>Ask me about it</a>`;
    backdrop.hidden = false;
    document.body.classList.add("modal-open");
    $("#modalClose").focus();
  }

  function closeModal() {
    backdrop.hidden = true;
    document.body.classList.remove("modal-open");
    lastFocused?.focus();
  }

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".project-card");
    if (card) openModal(PROJECTS[Number(card.dataset.index)], card);
  });
  $("#modalClose")?.addEventListener("click", closeModal);
  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop || e.target.closest("[data-close-modal]")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (backdrop.hidden) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "Tab") {
      /* Keep focus inside the dialog. */
      const focusables = $$("button, a[href]", modal).filter((el) => !el.disabled);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  render();
})();

/* ================= Copy email ================= */
(function initCopyEmail() {
  const btn = $("#copyEmailBtn");
  const status = $("#copyStatus");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(EMAIL);
      ok = true;
    } catch (e) {
      /* Fallback for older browsers / non-secure contexts. */
      const ta = document.createElement("textarea");
      ta.value = EMAIL;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      ta.remove();
    }
    if (status) {
      status.textContent = ok
        ? `Copied: ${EMAIL}`
        : `My email is ${EMAIL} — please copy it manually.`;
    }
    const label = btn.querySelector("span");
    if (label && ok) {
      const original = label.textContent;
      label.textContent = "Copied!";
      setTimeout(() => { label.textContent = original; }, 2200);
    }
  });
})();

/* ================= Contact form (honest mailto) ================= */
(function initContactForm() {
  const form = $("#contactForm");
  if (!form) return;
  const status = $("#formStatus");
  const fields = [
    { input: $("#cfName"), error: $("#errName"),
      valid: (v) => v.trim().length >= 2 },
    { input: $("#cfEmail"), error: $("#errEmail"),
      valid: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) },
    { input: $("#cfMessage"), error: $("#errMessage"),
      valid: (v) => v.trim().length >= 10 },
  ];

  function check(field, showError = true) {
    const ok = field.valid(field.input.value);
    if (showError) {
      field.input.setAttribute("aria-invalid", String(!ok));
      if (field.error) field.error.hidden = ok;
    }
    return ok;
  }
  fields.forEach((f) => {
    f.input.addEventListener("blur", () => check(f));
    f.input.addEventListener("input", () => { if (f.input.getAttribute("aria-invalid") === "true") check(f); });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const results = fields.map((f) => check(f));
    const firstBad = fields[results.indexOf(false)];
    if (firstBad) {
      if (status) status.textContent = "";
      firstBad.input.focus();
      return;
    }
    const name = $("#cfName").value.trim();
    const email = $("#cfEmail").value.trim();
    const subject = $("#cfSubject").value.trim() || `Portfolio contact from ${name}`;
    const body =
      `${$("#cfMessage").value.trim()}\n\n— ${name}\n${email}`;
    window.location.href =
      `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (status) {
      status.textContent =
        "Your email app should open with the message ready — just press send there.";
    }
  });
})();

/* ================= Background music (opt-in only) ================= */
(function initMusic() {
  const btn = $("#musicBtn");
  const music = $("#elevator-music");
  if (!btn || !music) return;
  music.volume = 0.3;
  function sync() {
    const playing = !music.paused;
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
    btn.title = playing ? "Pause background music" : "Play background music";
    btn.innerHTML = `<i class="fas fa-${playing ? "pause" : "music"}" aria-hidden="true"></i>`;
  }
  btn.addEventListener("click", () => {
    if (music.paused) { music.play().catch(() => sync()); }
    else music.pause();
  });
  music.addEventListener("play", sync);
  music.addEventListener("pause", sync);
  sync();
})();

/* ================= Living background v8 =================
   A layered living scene behind the liquid glass, back to front:
   twinkling depth starfield, flowing luminous silk ribbons that
   bend toward the pointer like wind, a neural constellation with
   data pulses travelling its connections (the IT/dev signature),
   rotating glass prisms with refraction edges, occasional comets,
   and a liquid glow trailing the cursor. Click/tap = shockwave
   that physically pushes the network. Scrolling takes the whole
   palette on a journey: indigo/cyan hero -> violet -> teal ->
   warm amber at contact. A faint Moroccan zellige lattice (CSS
   layer) frames the edges.
   Perf: single canvas, capped DPR, adaptive quality, pauses when
   hidden. Accessibility: prefers-reduced-motion gets one calm
   static frame; aria-hidden, pointer-events:none, passive input. */
(function initLivingBackground() {
  const canvas = $("#bgCanvas");
  const glow = $("#cursorGlow");
  const auroraEl = canvas.closest(".aurora") || document.documentElement;
  const root = document.documentElement;
  if (!canvas) return;
  const ctx = canvas.getContext && canvas.getContext("2d");
  if (!ctx) return; /* canvas unsupported: CSS aurora + zellige remain */

  const reducedTransparency =
    window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const alphaScale = reducedTransparency ? 0.3 : 1;
  let theme = root.getAttribute("data-theme") === "light" ? "light" : "dark";

  /* Scroll palette journey: hue stops interpolated by scroll progress */
  const JOURNEY = [
    [222, 190, 265, 330],   /* hero: indigo / cyan / violet / pink */
    [262, 315, 205, 275],   /* violet / magenta */
    [172, 198, 258, 148],   /* teal / emerald */
    [32, 352, 268, 46],     /* contact: amber / rose / violet */
  ];
  function journeyHues(p) {
    const seg = Math.min(2, Math.floor(p * 3));
    const f = p * 3 - seg;
    const a = JOURNEY[seg], b = JOURNEY[seg + 1];
    return a.map((h, i) => {
      let d = ((b[i] - h + 540) % 360) - 180;   /* shortest hue path */
      return (h + d * f + 360) % 360;
    });
  }
  const TONE = {
    dark:  { light: 76, sat: 96, ribbon: 1,    node: "175,210,255", star: 0.9 },
    light: { light: 56, sat: 88, ribbon: 0.62, node: "70,110,205",  star: 0.35 },
  };
  document.addEventListener("themechange", (e) => {
    theme = e.detail.theme === "light" ? "light" : "dark";
    if (prefersReducedMotion) drawStatic();
  });

  let W = 0, H = 0, dpr = 1;
  let stars = [], nodes = [], pulses = [], prisms = [];
  let rings = [], droplets = [], comets = [];
  let quality = 2; /* 2 full, 1 reduced, 0 minimal */
  let hues = journeyHues(0), scrollP = 0, drift = 0;
  let nextComet = 4000, nextPulse = 600;

  const pointer = {
    x: innerWidth / 2, y: innerHeight / 2,
    tx: innerWidth / 2, ty: innerHeight / 2,
    vx: 0, vy: 0, active: false, lastMove: -1e9, down: false,
  };
  let glowPulse = 1, glowOpacity = 0;
  let sheenTarget = null, sheenX = 0, sheenY = 0;
  const stats = { frames: 0, shockwaves: 0, comets: 0, reducedMotion: prefersReducedMotion };

  const RIBBONS = [
    { y: 0.16, slope: -0.34, amp: 74,  freq: 0.0016, speed: 0.00021, phase: 0.4, width: 150, hue: 0 },
    { y: 0.36, slope: 0.26,  amp: 96,  freq: 0.0012, speed: 0.00016, phase: 2.2, width: 190, hue: 2 },
    { y: 0.55, slope: -0.2,  amp: 82,  freq: 0.0019, speed: 0.00026, phase: 4.1, width: 130, hue: 1 },
    { y: 0.74, slope: 0.32,  amp: 104, freq: 0.0011, speed: 0.00013, phase: 1.3, width: 200, hue: 3 },
    { y: 0.94, slope: -0.28, amp: 66,  freq: 0.0022, speed: 0.0003,  phase: 5.4, width: 110, hue: 0 },
  ];

  function counts() {
    const mobile = innerWidth < 720;
    const weak = (navigator.hardwareConcurrency || 4) <= 4 ||
                 (navigator.deviceMemory || 4) <= 2 || navigator.connection?.saveData;
    let n = {
      stars: mobile ? 70 : 120,
      nodes: mobile ? 34 : 58,
      prisms: mobile ? 5 : 8,
    };
    if (weak) { n.stars = Math.round(n.stars * 0.6); n.nodes = Math.round(n.nodes * 0.65); }
    if (quality === 1) { n.stars = Math.round(n.stars * 0.65); n.nodes = Math.round(n.nodes * 0.7); n.prisms = Math.max(3, n.prisms - 2); }
    if (quality === 0) { n.stars = Math.round(n.stars * 0.4); n.nodes = Math.round(n.nodes * 0.45); n.prisms = 3; }
    n.nodes = Math.max(18, n.nodes); n.stars = Math.max(26, n.stars);
    return n;
  }

  function seed() {
    const n = counts();
    stars = Array.from({ length: n.stars }, () => ({
      x: Math.random(), y: Math.random(),
      r: 0.5 + Math.random() * 1.5, depth: 0.25 + Math.random() * 0.75,
      phase: Math.random() * 6.28, tw: 0.6 + Math.random() * 1.8,
    }));
    nodes = Array.from({ length: n.nodes }, () => {
      const bx = (Math.random() - 0.5) * 14, by = (Math.random() - 0.5) * 14;
      return {
        x: Math.random() * W, y: Math.random() * H,
        vx: bx, vy: by, bx, by,
        r: 1.3 + Math.random() * 1.9, hue: (Math.random() * 4) | 0,
        phase: Math.random() * 6.28,
      };
    });
    prisms = Array.from({ length: n.prisms }, (_, i) => {
      const sides = 3 + ((Math.random() * 3) | 0);
      return {
        x: (0.06 + Math.random() * 0.88), y: (0.08 + Math.random() * 0.84),
        size: 30 + Math.random() * 58, sides,
        radii: Array.from({ length: sides }, () => 0.62 + Math.random() * 0.55),
        rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.14,
        depth: 0.35 + Math.random() * 0.65, hue: i % 4,
        bob: Math.random() * 6.28,
      };
    });
    pulses = []; comets = [];
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 720 ? 1.5 : 1.6);
    if (quality === 0) dpr = Math.min(dpr, 1);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!nodes.length || Math.abs(nodes.length - counts().nodes) > 6) seed();
    if (prefersReducedMotion) drawStatic();
  }

  function shockwave(x, y, strength = 1) {
    if (rings.length > 6) rings.shift();
    rings.push({ x, y, r: 8, alpha: 0.8 * strength, hue: hues[(Math.random() * 4) | 0] });
    rings.push({ x, y, r: -34, alpha: 0.5 * strength, hue: hues[(Math.random() * 4) | 0] });
    /* physical push through the network */
    for (const nd of nodes) {
      const dx = nd.x - x, dy = nd.y - y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 340) {
        const f = (1 - d / 340) * 190 * strength;
        nd.vx += (dx / d) * f; nd.vy += (dy / d) * f;
      }
    }
    for (let i = 0; i < 18 * strength; i++) {
      const a = Math.random() * 6.283, sp = 50 + Math.random() * 190;
      droplets.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 36,
        r: 1 + Math.random() * 2.6, life: 1, hue: (Math.random() * 4) | 0,
      });
    }
    stats.shockwaves++;
  }

  /* ---- layer painters ---- */
  function drawStars(t) {
    const tone = TONE[theme];
    const parX = (pointer.x / Math.max(W, 1) - 0.5), parY = (pointer.y / Math.max(H, 1) - 0.5);
    for (const s of stars) {
      const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.0016 * s.tw + s.phase));
      const x = s.x * W - parX * 34 * s.depth;
      const y = ((s.y - scrollP * 0.16 * s.depth) % 1 + 1) % 1 * H - parY * 24 * s.depth;
      ctx.beginPath();
      ctx.arc(x, y, s.r, 0, 6.283);
      ctx.fillStyle = `hsla(${hues[1]},90%,${theme === "dark" ? 88 : 62}%,${0.75 * tw * tone.star * alphaScale})`;
      ctx.fill();
      if (s.r > 1.55) {  /* cross sparkle on the brightest */
        ctx.strokeStyle = `hsla(${hues[1]},90%,90%,${0.35 * tw * tone.star * alphaScale})`;
        ctx.lineWidth = 1;
        const L = s.r * 4.4;
        ctx.beginPath();
        ctx.moveTo(x - L, y); ctx.lineTo(x + L, y);
        ctx.moveTo(x, y - L); ctx.lineTo(x, y + L);
        ctx.stroke();
      }
    }
  }

  function ribbonPoint(rb, x, t) {
    const baseY = rb.y * H + (x / Math.max(W, 1) - 0.5) * rb.slope * H
                - scrollP * 90 * (rb.y + 0.4);
    let y = baseY
      + Math.sin(x * rb.freq + t * rb.speed + rb.phase) * rb.amp
      + Math.sin(x * rb.freq * 2.7 - t * rb.speed * 1.6 + rb.phase * 2) * rb.amp * 0.32;
    /* pointer wind: silk bends toward the cursor, stirred by its speed */
    const dx = x - pointer.x;
    const g = Math.exp(-(dx * dx) / (2 * 260 * 260));
    y += g * (pointer.y - baseY) * 0.22 + g * pointer.vy * 0.55;
    return y;
  }

  function drawRibbons(t) {
    const tone = TONE[theme];
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const step = Math.max(26, W / 44);
    for (const rb of RIBBONS) {
      const hue = hues[rb.hue] + drift;
      const grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, `hsla(${hue},${tone.sat}%,${tone.light}%,0)`);
      grad.addColorStop(0.22, `hsla(${hue},${tone.sat}%,${tone.light}%,1)`);
      grad.addColorStop(0.55, `hsla(${hue + 46},${tone.sat}%,${tone.light + 6}%,1)`);
      grad.addColorStop(0.82, `hsla(${hue + 92},${tone.sat}%,${tone.light}%,1)`);
      grad.addColorStop(1, `hsla(${hue + 92},${tone.sat}%,${tone.light}%,0)`);
      const passes = quality === 0
        ? [[rb.width, 0.1], [2.2, 0.55]]
        : [[rb.width, 0.09], [rb.width * 0.34, 0.13], [2.2, 0.6]];
      for (const [w, a] of passes) {
        ctx.beginPath();
        for (let x = -80; x <= W + 80; x += step) {
          const y = ribbonPoint(rb, x, t);
          if (x === -80) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = grad;
        ctx.globalAlpha = a * tone.ribbon * alphaScale;
        ctx.lineWidth = w;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawNetwork(t, dt) {
    const tone = TONE[theme];
    const linkR = W < 720 ? 118 : 148;
    if (dt > 0) {
      for (const nd of nodes) {
        nd.x += nd.vx * dt; nd.y += nd.vy * dt;
        nd.vx += (nd.bx - nd.vx) * Math.min(1, dt * 0.55);  /* relax to drift */
        nd.vy += (nd.by - nd.vy) * Math.min(1, dt * 0.55);
        /* gentle attraction into the cursor's gravity well */
        const dx = pointer.x - nd.x, dy = pointer.y - nd.y;
        const d = Math.hypot(dx, dy);
        if (d > 60 && d < 260) { nd.x += (dx / d) * 9 * dt; nd.y += (dy / d) * 9 * dt; }
        if (nd.x < -30) nd.x = W + 26; else if (nd.x > W + 30) nd.x = -26;
        if (nd.y < -30) nd.y = H + 26; else if (nd.y > H + 30) nd.y = -26;
      }
    }
    /* connections */
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        if (Math.abs(dx) > linkR || Math.abs(dy) > linkR) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 < linkR * linkR) {
          const f = 1 - Math.sqrt(d2) / linkR;
          ctx.strokeStyle = `rgba(${tone.node},${0.17 * f * alphaScale})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      /* web strands to the pointer */
      const pdx = a.x - pointer.x, pdy = a.y - pointer.y;
      const pd = Math.hypot(pdx, pdy);
      if (pd < 215) {
        ctx.strokeStyle = `hsla(${hues[a.hue] + drift},${tone.sat}%,${tone.light + 8}%,${0.34 * (1 - pd / 215) * alphaScale})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
      }
    }
    /* data pulses travelling the network */
    if (dt > 0 && t > nextPulse && nodes.length > 2) {
      nextPulse = t + 420 + Math.random() * 750;
      const from = nodes[(Math.random() * nodes.length) | 0];
      let best = null, bd = 1e9;
      for (const nd of nodes) {
        if (nd === from) continue;
        const d = Math.hypot(nd.x - from.x, nd.y - from.y);
        if (d < bd) { bd = d; best = nd; }
      }
      if (best && bd < 260) pulses.push({ from, to: best, p: 0, sp: 0.55 + Math.random() * 0.7, hue: (Math.random() * 4) | 0 });
    }
    pulses = pulses.filter((pl) => pl.p <= 1);
    for (const pl of pulses) {
      pl.p += dt * pl.sp;
      const x = pl.from.x + (pl.to.x - pl.from.x) * pl.p;
      const y = pl.from.y + (pl.to.y - pl.from.y) * pl.p;
      const tail = Math.max(0, pl.p - 0.16);
      const tx = pl.from.x + (pl.to.x - pl.from.x) * tail;
      const ty = pl.from.y + (pl.to.y - pl.from.y) * tail;
      const g = ctx.createLinearGradient(tx, ty, x, y);
      g.addColorStop(0, `hsla(${hues[pl.hue] + drift},${tone.sat}%,${tone.light + 10}%,0)`);
      g.addColorStop(1, `hsla(${hues[pl.hue] + drift},${tone.sat}%,${tone.light + 14}%,${0.9 * alphaScale})`);
      ctx.strokeStyle = g; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.283);
      ctx.fillStyle = `hsla(${hues[pl.hue] + drift},${tone.sat}%,${tone.light + 18}%,${0.95 * alphaScale})`;
      ctx.fill();
    }
    /* nodes */
    for (const nd of nodes) {
      const pd = Math.hypot(nd.x - pointer.x, nd.y - pointer.y);
      const near = Math.max(0, 1 - pd / 215);
      const pulse = 0.72 + 0.28 * Math.sin(t * 0.002 + nd.phase);
      const r = nd.r * pulse + near * 2.2;
      const hue = hues[nd.hue] + drift;
      ctx.beginPath(); ctx.arc(nd.x, nd.y, r * 2.7, 0, 6.283);
      ctx.fillStyle = `hsla(${hue},${tone.sat}%,${tone.light}%,${(0.1 + near * 0.16) * alphaScale})`;
      ctx.fill();
      ctx.beginPath(); ctx.arc(nd.x, nd.y, r, 0, 6.283);
      ctx.fillStyle = `hsla(${hue},${tone.sat}%,${tone.light + 10}%,${(0.75 + near * 0.25) * alphaScale})`;
      ctx.fill();
    }
  }

  function drawPrisms(t, dt) {
    const tone = TONE[theme];
    const parX = (pointer.x / Math.max(W, 1) - 0.5), parY = (pointer.y / Math.max(H, 1) - 0.5);
    for (const pr of prisms) {
      pr.rot += pr.spin * dt;
      const cx = pr.x * W - parX * 56 * pr.depth;
      const cy = pr.y * H - parY * 42 * pr.depth
               + Math.sin(t * 0.00045 + pr.bob) * 13 - scrollP * 120 * pr.depth;
      const hue = hues[pr.hue] + drift;
      const pts = [];
      for (let i = 0; i < pr.sides; i++) {
        const a = pr.rot + (i / pr.sides) * 6.283;
        pts.push([cx + Math.cos(a) * pr.size * pr.radii[i],
                  cy + Math.sin(a) * pr.size * pr.radii[i] * 0.82]);
      }
      const g = ctx.createLinearGradient(cx - pr.size, cy - pr.size, cx + pr.size, cy + pr.size);
      g.addColorStop(0, `hsla(${hue},${tone.sat}%,${tone.light + 12}%,${0.16 * alphaScale})`);
      g.addColorStop(0.5, `hsla(${hue + 55},${tone.sat}%,${tone.light}%,${0.05 * alphaScale})`);
      g.addColorStop(1, `hsla(${hue + 110},${tone.sat}%,${tone.light + 8}%,${0.13 * alphaScale})`);
      ctx.beginPath();
      pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath();
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = `hsla(${hue},${tone.sat}%,${tone.light + 16}%,${0.42 * alphaScale})`;
      ctx.lineWidth = 1.1; ctx.stroke();
      /* facet lines to a bright core */
      ctx.strokeStyle = `hsla(${hue + 40},${tone.sat}%,${tone.light + 14}%,${0.2 * alphaScale})`;
      ctx.beginPath();
      for (const [x, y] of pts) { ctx.moveTo(cx, cy); ctx.lineTo(x, y); }
      ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 2, 0, 6.283);
      ctx.fillStyle = `hsla(${hue},${tone.sat}%,${tone.light + 20}%,${0.65 * alphaScale})`;
      ctx.fill();
    }
  }

  function drawComets(t, dt) {
    const tone = TONE[theme];
    if (dt > 0 && t > nextComet && quality > 0) {
      nextComet = t + 7000 + Math.random() * 8000;
      const dir = Math.random() < 0.5 ? 1 : -1;
      comets.push({
        x: dir > 0 ? -40 : W + 40, y: Math.random() * H * 0.42,
        vx: dir * (430 + Math.random() * 260), vy: 150 + Math.random() * 130,
        life: 1, hue: (Math.random() * 4) | 0,
      });
      stats.comets++;
    }
    comets = comets.filter((c) => c.life > 0 && c.x > -220 && c.x < W + 220 && c.y < H + 120);
    for (const c of comets) {
      c.x += c.vx * dt; c.y += c.vy * dt; c.life -= dt * 0.32;
      const tx = c.x - c.vx * 0.34, ty = c.y - c.vy * 0.34;
      const g = ctx.createLinearGradient(tx, ty, c.x, c.y);
      g.addColorStop(0, `hsla(${hues[c.hue] + drift},${tone.sat}%,${tone.light + 12}%,0)`);
      g.addColorStop(1, `hsla(${hues[c.hue] + drift},${tone.sat}%,${tone.light + 16}%,${0.85 * Math.min(1, c.life) * alphaScale})`);
      ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(c.x, c.y); ctx.stroke();
      ctx.beginPath(); ctx.arc(c.x, c.y, 2.8, 0, 6.283);
      ctx.fillStyle = `hsla(${hues[c.hue] + drift},${tone.sat}%,${tone.light + 22}%,${0.95 * alphaScale})`;
      ctx.fill();
    }
  }

  function drawRings(dt) {
    const tone = TONE[theme];
    rings = rings.filter((r) => r.alpha > 0.012);
    for (const r of rings) {
      r.r += 420 * dt;
      r.alpha *= Math.pow(0.1, dt);
      if (r.r <= 0) continue;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.283);
      ctx.strokeStyle = `hsla(${r.hue + drift},${tone.sat}%,${tone.light + 10}%,${r.alpha * alphaScale})`;
      ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 0.82, 0, 6.283);
      ctx.strokeStyle = `hsla(${r.hue + 60 + drift},${tone.sat}%,${tone.light + 6}%,${r.alpha * 0.45 * alphaScale})`;
      ctx.lineWidth = 1; ctx.stroke();
    }
    droplets = droplets.filter((d) => d.life > 0.02);
    for (const d of droplets) {
      d.x += d.vx * dt; d.y += d.vy * dt;
      d.vy += 140 * dt; d.vx *= 0.985; d.vy *= 0.99;
      d.life *= Math.pow(0.1, dt);
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283);
      ctx.fillStyle = `hsla(${hues[d.hue] + drift},${tone.sat}%,${tone.light + 10}%,${0.7 * d.life * alphaScale})`;
      ctx.fill();
    }
  }

  function paint(t, dt) {
    ctx.clearRect(0, 0, W, H);
    drawStars(t);
    drawRibbons(t);
    drawPrisms(t, dt);
    drawNetwork(t, dt);
    drawComets(t, dt);
    drawRings(dt);
  }

  function drawStatic() {
    hues = journeyHues(0); drift = 0; scrollP = 0;
    paint(1600, 0);
  }

  /* ---- pointer / touch / tilt input (all passive, never blocks) ---- */
  function onPointerMove(e) {
    pointer.tx = e.clientX; pointer.ty = e.clientY;
    pointer.active = true; pointer.lastMove = performance.now();
    if (finePointer && e.target instanceof Element) {
      sheenTarget = e.target.closest(".glass, .glass-strong");
      if (sheenTarget) {
        const r = sheenTarget.getBoundingClientRect();
        sheenX = e.clientX - r.left; sheenY = e.clientY - r.top;
      }
    }
  }
  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    pointer.tx = e.clientX; pointer.ty = e.clientY;
    pointer.active = true; pointer.down = true;
    pointer.lastMove = performance.now();
    glowPulse = 1.4;
    if (!(e.target instanceof Element) ||
        !e.target.closest("input, textarea, select")) {
      shockwave(e.clientX, e.clientY, 1);
    }
  }
  const onPointerUp = () => { pointer.down = false; };

  if (!prefersReducedMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => { pointer.active = false; });
    if (window.DeviceOrientationEvent &&
        typeof DeviceOrientationEvent.requestPermission !== "function") {
      window.addEventListener("deviceorientation", (e) => {
        if (e.gamma == null || performance.now() - pointer.lastMove < 4000) return;
        pointer.tx = W / 2 + Math.max(-1, Math.min(1, e.gamma / 28)) * W * 0.32;
        pointer.ty = H / 2 + Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 28)) * H * 0.3;
        pointer.active = true;
      }, { passive: true });
    }
  }

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  }, { passive: true });

  resize();

  if (prefersReducedMotion) {
    window.__livingBg = {
      stats: () => ({ ...stats, nodes: nodes.length, stars: stars.length,
                      prisms: prisms.length, ribbons: RIBBONS.length, quality }),
    };
    return;
  }

  /* ---- main loop with adaptive quality ---- */
  let raf = 0, last = performance.now(), frameEma = 16.7, sinceCheck = 0;
  let lastParX = 99, lastParY = 99, lastScrollP = -1;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const rawDtMs = now - last;
    const dtMs = Math.min(rawDtMs, 50);
    last = now;
    const dt = dtMs / 1000;
    stats.frames++;

    frameEma = frameEma * 0.95 + Math.min(rawDtMs, 250) * 0.05;
    if (++sinceCheck >= 90) {
      sinceCheck = 0;
      if (frameEma > 30 && quality > 0) { quality--; seed(); resize(); }
    }

    if (!pointer.active || now - pointer.lastMove > 3500) {
      pointer.tx = W / 2 + Math.sin(now * 0.00021) * W * 0.32;
      pointer.ty = H * 0.42 + Math.cos(now * 0.00016) * H * 0.27;
    }
    const ease = 1 - Math.pow(0.0018, dt);
    pointer.vx = (pointer.tx - pointer.x) * ease;
    pointer.vy = (pointer.ty - pointer.y) * ease;
    pointer.x += pointer.vx;
    pointer.y += pointer.vy;
    glowPulse += (1 - glowPulse) * Math.min(1, dt * 5);
    const targetOpacity = reducedTransparency ? 0 : (pointer.active ? 1 : 0.55);
    glowOpacity += (targetOpacity - glowOpacity) * Math.min(1, dt * 3);

    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    scrollP = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    hues = journeyHues(scrollP);
    drift = Math.sin(now * 0.00005) * 14;   /* slow breathing hue drift */

    const parX = W ? (pointer.x / W) * 2 - 1 : 0;
    const parY = H ? (pointer.y / H) * 2 - 1 : 0;
    if (Math.abs(parX - lastParX) > 0.002 || Math.abs(parY - lastParY) > 0.002 ||
        Math.abs(scrollP - lastScrollP) > 0.002) {
      auroraEl.style.setProperty("--par-x", parX.toFixed(3));
      auroraEl.style.setProperty("--par-y", parY.toFixed(3));
      auroraEl.style.setProperty("--scroll-p", scrollP.toFixed(3));
      lastParX = parX; lastParY = parY; lastScrollP = scrollP;
    }

    if (glow) {
      const half = glow.offsetWidth / 2 || 270;
      glow.style.transform =
        `translate3d(${(pointer.x - half).toFixed(1)}px,${(pointer.y - half).toFixed(1)}px,0) scale(${glowPulse.toFixed(3)})`;
      glow.style.opacity = glowOpacity.toFixed(3);
    }
    if (sheenTarget) {
      sheenTarget.style.setProperty("--gx", sheenX + "px");
      sheenTarget.style.setProperty("--gy", sheenY + "px");
      sheenTarget = null;
    }

    paint(now, dt);
  }

  function start() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop(); else start();
  });
  start();

  window.__livingBg = {
    stats: () => ({
      ...stats, nodes: nodes.length, stars: stars.length,
      prisms: prisms.length, ribbons: RIBBONS.length, pulses: pulses.length,
      quality, frameEmaMs: Math.round(frameEma * 10) / 10, dpr,
      hues: hues.map((h) => Math.round(h)),
      pointer: { x: Math.round(pointer.x), y: Math.round(pointer.y), active: pointer.active },
    }),
    shockwave: (x, y) => shockwave(x, y, 1),
    ripple: (x, y) => shockwave(x, y, 1),
  };
})();

/* ================= Footer year ================= */
const yearEl = $("#year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
