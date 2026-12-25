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
      "The site you are looking at: Apple-style liquid-glass design over a living gradient mesh — move your cursor, click, scroll — with dark/light themes and filterable projects.",
    features: [
      "Interactive background: living gradient mesh that melts, follows your cursor and shifts palette as you scroll (calm under reduced-motion)",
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

/* ================= Living background: gradient mesh =================
   Idea 2 preview — huge soft color clouds melting into each other
   (Apple/Stripe-style gradient mesh). One strong, calm effect:
   noise-driven cloud drift + breathing, cursor gently attracts the
   nearest clouds, a soft bloom trails the pointer, click sends a
   gentle color pulse, and the palette journeys with scroll
   (indigo -> violet -> teal -> warm dusk). Near-invisible dust only.
   Perf: low internal render scale (mesh is soft by nature), capped
   DPR, adaptive quality, pauses when hidden. Accessibility:
   reduced-motion = one static beautiful frame; aria-hidden,
   pointer-events:none, passive listeners. */
(function initLivingBackground() {
  const canvas = $("#bgCanvas");
  const glow = $("#cursorGlow");
  const auroraEl = canvas.closest(".aurora") || document.documentElement;
  const root = document.documentElement;
  if (!canvas) return;
  const ctx = canvas.getContext && canvas.getContext("2d");
  if (!ctx) return; /* canvas unsupported: CSS base gradient remains */

  const reducedTransparency =
    window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const alphaScale = reducedTransparency ? 0.35 : 1;

  /* Palette journey stops by scroll progress. Each stop = 7 cloud hues.
     Dark: indigo/violet/cyan/pink -> violet -> teal -> warm dusk.
     Light: pastel sky/lavender/mint/peach, same journey, softer. */
  const JOURNEY = {
    dark: [
      { p: 0.00, hues: [228, 262, 196, 322, 248, 210, 285], sat: 88, light: 47 },
      { p: 0.34, hues: [262, 288, 222, 330, 272, 240, 305], sat: 85, light: 46 },
      { p: 0.62, hues: [228, 168, 232, 285, 185, 215, 255], sat: 82, light: 44 },
      { p: 1.00, hues: [32, 348, 262, 18, 285, 200, 45],  sat: 84, light: 46 },
    ],
    light: [
      { p: 0.00, hues: [212, 262, 172, 28, 232, 195, 292], sat: 85, light: 78 },
      { p: 0.34, hues: [252, 282, 212, 330, 268, 228, 305], sat: 82, light: 77 },
      { p: 0.62, hues: [188, 158, 222, 272, 178, 205, 248], sat: 80, light: 76 },
      { p: 1.00, hues: [34, 350, 258, 20, 288, 195, 46],  sat: 84, light: 77 },
    ],
  };
  let theme = root.getAttribute("data-theme") === "light" ? "light" : "dark";
  document.addEventListener("themechange", (e) => {
    theme = e.detail.theme === "light" ? "light" : "dark";
    if (prefersReducedMotion) drawStatic();
  });

  function paletteAt(p) {
    const stops = JOURNEY[theme];
    let a = stops[0], b = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) {
      if (p >= stops[i].p && p <= stops[i + 1].p) { a = stops[i]; b = stops[i + 1]; break; }
    }
    const span = (b.p - a.p) || 1;
    const t = Math.min(1, Math.max(0, (p - a.p) / span));
    const s = t * t * (3 - 2 * t); /* smoothstep */
    const hues = a.hues.map((h, i) => {
      let d = b.hues[i] - h;
      if (d > 180) d -= 360; else if (d < -180) d += 360;
      return h + d * s;
    });
    return { hues, sat: a.sat + (b.sat - a.sat) * s, light: a.light + (b.light - a.light) * s };
  }

  /* Cloud anchors (fraction of viewport), size in vmax, drift seeds. */
  const CLOUDS = [
    { x: 0.08, y: 0.02, r: 0.62, a: 0.95, s1: 0.00011, s2: 0.00007, ph: 0.0, depth: 1.0 },
    { x: 0.88, y: 0.06, r: 0.58, a: 0.92, s1: 0.00009, s2: 0.00013, ph: 1.7, depth: 0.85 },
    { x: 0.55, y: 0.42, r: 0.66, a: 0.78, s1: 0.00007, s2: 0.00010, ph: 3.1, depth: 0.65 },
    { x: 0.96, y: 0.78, r: 0.54, a: 0.85, s1: 0.00012, s2: 0.00008, ph: 4.4, depth: 0.9 },
    { x: 0.18, y: 0.92, r: 0.60, a: 0.88, s1: 0.00008, s2: 0.00011, ph: 2.3, depth: 0.8 },
    { x: 0.38, y: 0.14, r: 0.48, a: 0.70, s1: 0.00013, s2: 0.00009, ph: 5.2, depth: 0.55 },
    { x: 0.70, y: 0.96, r: 0.50, a: 0.72, s1: 0.00010, s2: 0.00012, ph: 0.9, depth: 0.6 },
  ].map((c) => ({ ...c, ox: 0, oy: 0, tx: 0, ty: 0 }));

  let W = 0, H = 0, dpr = 1, quality = 2; /* 2 full, 1 reduced, 0 minimal */
  let pulses = [], dust = [];
  const pointer = {
    x: innerWidth / 2, y: innerHeight / 2,
    tx: innerWidth / 2, ty: innerHeight / 2,
    active: false, lastMove: -1e9, down: false,
  };
  let glowPulse = 1, glowOpacity = 0, scrollP = 0, scrollSmooth = 0;
  let sheenTarget = null, sheenX = 0, sheenY = 0;
  const stats = { frames: 0, pulsesSpawned: 0, reducedMotion: prefersReducedMotion };

  function makeDust() {
    const n = quality === 0 ? 14 : quality === 1 ? 26 : 42;
    dust = Array.from({ length: n }, () => ({
      x: Math.random(), y: Math.random(),
      r: 0.6 + Math.random() * 1.3,
      ph: Math.random() * Math.PI * 2,
      sp: 0.4 + Math.random() * 0.9,
    }));
  }

  function resize() {
    /* Mesh is soft: render below CSS resolution and let the browser
       upscale — cheaper and smoother. Quality drops scale further. */
    const base = innerWidth < 720 ? 0.55 : 0.62;
    dpr = quality === 0 ? 0.38 : quality === 1 ? base * 0.8 : base;
    W = innerWidth; H = innerHeight;
    canvas.width = Math.max(2, Math.round(W * dpr));
    canvas.height = Math.max(2, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeDust();
    if (prefersReducedMotion) drawStatic();
  }

  function spawnPulse(x, y) {
    if (pulses.length > 4) pulses.shift();
    pulses.push({ x, y, r: 10, alpha: 0.5, hueIdx: (Math.random() * 7) | 0 });
    stats.pulsesSpawned++;
  }

  function drawMesh(t, dt) {
    const pal = paletteAt(scrollSmooth);
    const vmax = Math.max(W, H);
    ctx.clearRect(0, 0, W, H);
    /* Dark: colors add like light. Light: soft normal blending. */
    ctx.globalCompositeOperation = theme === "dark" ? "lighter" : "source-over";
    const active = quality === 0 ? CLOUDS.slice(0, 5) : CLOUDS;
    active.forEach((c, i) => {
      /* organic wander: layered sines = cheap smooth noise */
      const wx = Math.sin(t * c.s1 + c.ph) * 0.085 + Math.sin(t * c.s2 * 1.7 + c.ph * 2.1) * 0.04;
      const wy = Math.cos(t * c.s2 + c.ph * 1.3) * 0.075 + Math.cos(t * c.s1 * 1.4 + c.ph) * 0.035;
      /* cursor attraction: nearest clouds lean toward the pointer */
      if (dt > 0) {
        const cx = (c.x + wx) * W, cy = (c.y + wy) * H;
        const dx = pointer.x - cx, dy = pointer.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        const pull = Math.max(0, 1 - d / (vmax * 0.85));
        const strength = (pointer.down ? 130 : 78) * pull * pull * c.depth;
        c.tx = (dx / d) * strength; c.ty = (dy / d) * strength;
        const ease = 1 - Math.pow(0.02, dt);
        c.ox += (c.tx - c.ox) * ease;
        c.oy += (c.ty - c.oy) * ease;
      }
      const breathe = 1 + Math.sin(t * 0.00016 + c.ph * 2.7) * 0.09;
      const x = (c.x + wx) * W + c.ox;
      const y = (c.y + wy) * H + c.oy;
      const r = c.r * vmax * breathe;
      const hue = ((pal.hues[i] % 360) + 360) % 360;
      const a = c.a * alphaScale * (theme === "dark" ? 0.41 : 0.60);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `hsla(${hue},${pal.sat}%,${pal.light}%,${a})`);
      g.addColorStop(0.38, `hsla(${hue},${pal.sat}%,${pal.light - 4}%,${a * 0.62})`);
      g.addColorStop(0.68, `hsla(${hue},${pal.sat - 6}%,${pal.light - 10}%,${a * 0.28})`);
      g.addColorStop(1, `hsla(${hue},${pal.sat}%,${pal.light}%,0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });

    /* click pulses: gentle expanding color bloom, not an explosion */
    pulses = pulses.filter((p) => p.alpha > 0.015);
    for (const p of pulses) {
      if (dt > 0) { p.r += 260 * dt; p.alpha *= Math.pow(0.12, dt); }
      const hue = ((pal.hues[p.hueIdx] % 360) + 360) % 360;
      const g = ctx.createRadialGradient(p.x, p.y, Math.max(0, p.r * 0.55), p.x, p.y, p.r);
      g.addColorStop(0, `hsla(${hue},${pal.sat}%,${pal.light + 8}%,0)`);
      g.addColorStop(0.78, `hsla(${hue},${pal.sat}%,${pal.light + 8}%,${p.alpha * 0.5 * alphaScale})`);
      g.addColorStop(1, `hsla(${hue},${pal.sat}%,${pal.light + 8}%,0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }

    /* near-invisible dust for depth */
    ctx.globalCompositeOperation = "source-over";
    for (const d of dust) {
      const tw = 0.5 + 0.5 * Math.sin(t * 0.0011 * d.sp + d.ph);
      ctx.beginPath();
      ctx.arc(d.x * W, d.y * H, d.r, 0, Math.PI * 2);
      ctx.fillStyle = theme === "dark"
        ? `rgba(210,228,255,${0.13 * tw * alphaScale})`
        : `rgba(70,100,170,${0.10 * tw * alphaScale})`;
      ctx.fill();
    }
  }

  function drawStatic() {
    scrollSmooth = scrollP;
    drawMesh(42000, 0); /* fixed time = composed, beautiful frame */
  }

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
    glowPulse = 1.3;
    if (!(e.target instanceof Element) ||
        !e.target.closest("input, textarea, select")) {
      spawnPulse(e.clientX, e.clientY);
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
    window.__livingBg = { stats: () => ({ ...stats, clouds: CLOUDS.length, quality, mesh: true }) };
    return;
  }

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
    if (++sinceCheck >= 240) {
      sinceCheck = 0;
      if (frameEma > 27 && quality > 0) { quality--; resize(); }
    }

    if (!pointer.active || now - pointer.lastMove > 3500) {
      pointer.tx = W / 2 + Math.sin(now * 0.00019) * W * 0.3;
      pointer.ty = H * 0.42 + Math.cos(now * 0.00015) * H * 0.26;
    }
    const ease = 1 - Math.pow(0.0018, dt);
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    glowPulse += (1 - glowPulse) * Math.min(1, dt * 5);
    const targetOpacity = reducedTransparency ? 0 : (pointer.active ? 1 : 0.5);
    glowOpacity += (targetOpacity - glowOpacity) * Math.min(1, dt * 3);

    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    scrollP = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    scrollSmooth += (scrollP - scrollSmooth) * Math.min(1, dt * 2.2);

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

    drawMesh(now, dt);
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
      ...stats, clouds: CLOUDS.length, quality, mesh: true,
      frameEmaMs: Math.round(frameEma * 10) / 10, renderScale: dpr,
      scrollP: Math.round(scrollSmooth * 1000) / 1000,
      hues: paletteAt(scrollSmooth).hues.map((h) => Math.round(((h % 360) + 360) % 360)),
      pointer: { x: Math.round(pointer.x), y: Math.round(pointer.y), active: pointer.active },
    }),
    pulse: (x, y) => spawnPulse(x, y),
  };
})();

/* ================= Footer year ================= */
const yearEl = $("#year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
