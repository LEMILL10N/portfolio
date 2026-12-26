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
  let activeTransition = null;
  let pendingTheme = null;
  btn?.addEventListener("click", (event) => {
    /* Flip from the pending theme if a reveal is still in flight, so a
       rapid double-click toggles twice instead of applying twice. */
    const current = pendingTheme || root.getAttribute("data-theme");
    const next = current === "light" ? "dark" : "light";
    const apply = () => {
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("ar-theme", next); } catch (e) { /* private mode */ }
      sync();
      document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
    };
    /* Reveal the new theme as a circle expanding from the exact spot
       clicked on the button (View Transitions API). Keyboard activation
       reports clientX/Y = 0, so fall back to the button's center.
       No View Transitions support or reduced motion: instant switch. */
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduceMotion) { apply(); return; }
    let x = event.clientX;
    let y = event.clientY;
    if (!x && !y) {
      const r = btn.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    /* Rapid double-click: skip the in-flight reveal, start fresh. */
    if (activeTransition) {
      try { activeTransition.skipTransition(); } catch (e) { /* already done */ }
    }
    pendingTheme = next;
    const transition = document.startViewTransition(apply);
    activeTransition = transition;
    const clear = () => {
      if (activeTransition === transition) activeTransition = null;
      if (pendingTheme === next) pendingTheme = null;
    };
    transition.finished.then(clear, clear);
    transition.ready.then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 700,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    }).catch(() => { /* transition skipped; theme already applied */ });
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
      "The site you are looking at: Apple-style liquid-glass design over a living thermal gradient — move your cursor to heat the colors, click for a heat burst, scroll — with dark/light themes and filterable projects.",
    features: [
      "Interactive background: thermal gradient waves that heat up where your cursor moves and cool back down behind it (calm under reduced-motion)",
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

/* ================= Living background: thermal gradient =================
   Preview — flowing molten thermal waves (domain-warped noise in a
   WebGL fragment shader, thermal-camera palette: navy cold -> blue
   -> violet -> magenta -> red -> orange -> yellow -> white-hot, plus
   film grain). THE CURSOR IS A HEAT SOURCE: moving it deposits heat
   spots that push local colors hotter (faster / lingering = hotter),
   then they cool back down over a few seconds. Click/tap = heat
   burst. Idle: slow molten flow + a wandering warm spot. Scroll
   slowly raises the temperature. Light theme: soft warm pastel
   thermal (cream/peach/amber, blue-cold edges).
   Perf: capped render scale, adaptive quality, pause when hidden.
   A11y: reduced-motion = one static thermal frame; aria-hidden,
   pointer-events:none, passive listeners. No WebGL -> CSS thermal
   base gradient remains. */
(function initLivingBackground() {
  const canvas = $("#bgCanvas");
  const glow = $("#cursorGlow");
  if (!canvas) return;
  const auroraEl = canvas.closest(".aurora") || document.documentElement;
  const root = document.documentElement;
  const reducedTransparency =
    window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false })
    || canvas.getContext("experimental-webgl");
  if (!gl) return; /* CSS thermal base gradient remains */

  const MAX_SPOTS = 28;
  const VERT = "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos,0.0,1.0); }";
  const FRAG = `
    precision highp float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform float uTheme;      /* 0 dark, 1 light */
    uniform float uScroll;     /* 0..1, page heats up as you scroll */
    uniform vec2 uPointer;     /* uv, y up */
    uniform float uPointerHeat;
    uniform vec4 uSpots[${MAX_SPOTS}]; /* xy uv, z strength, w radius */
    uniform int uSpotCount;

    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      vec2 u = f*f*(3.0-2.0*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), u.x),
                 mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
    }
    float fbm(vec2 p){
      float v = 0.0, a = 0.55;
      for(int i=0;i<4;i++){ v += a*noise(p); p = p*2.03 + vec2(11.3,7.9); a *= 0.52; }
      return v;
    }
    vec3 thermal(float t){
      t = clamp(t, 0.0, 1.0);
      vec3 c = mix(vec3(0.012,0.020,0.075), vec3(0.035,0.110,0.420), smoothstep(0.00,0.22,t));
      c = mix(c, vec3(0.160,0.300,0.950), smoothstep(0.20,0.38,t));
      c = mix(c, vec3(0.420,0.120,0.780), smoothstep(0.36,0.50,t));
      c = mix(c, vec3(0.830,0.070,0.420), smoothstep(0.48,0.60,t));
      c = mix(c, vec3(0.940,0.120,0.060), smoothstep(0.58,0.70,t));
      c = mix(c, vec3(1.000,0.420,0.020), smoothstep(0.68,0.80,t));
      c = mix(c, vec3(1.000,0.780,0.050), smoothstep(0.78,0.90,t));
      c = mix(c, vec3(1.000,0.980,0.900), smoothstep(0.94,1.05,t));
      return c;
    }
    vec3 thermalLight(float t){
      t = clamp(t, 0.0, 1.0);
      vec3 c = mix(vec3(0.780,0.850,1.000), vec3(0.860,0.800,0.990), smoothstep(0.00,0.30,t));
      c = mix(c, vec3(1.000,0.820,0.760), smoothstep(0.28,0.52,t));
      c = mix(c, vec3(1.000,0.680,0.460), smoothstep(0.50,0.72,t));
      c = mix(c, vec3(1.000,0.830,0.380), smoothstep(0.70,0.88,t));
      c = mix(c, vec3(1.000,0.970,0.880), smoothstep(0.88,1.00,t));
      return c;
    }
    void main(){
      vec2 uv = gl_FragCoord.xy / uRes;
      float aspect = uRes.x / uRes.y;
      vec2 p = vec2(uv.x * aspect, uv.y);
      float t = uTime * 0.055;
      /* domain warp: molten flowing bands like the reference */
      vec2 q = vec2(fbm(p*1.55 + vec2(0.0, t*0.7)),
                    fbm(p*1.55 + vec2(5.2, 1.3 - t*0.55)));
      float field = fbm(p*1.55 + 2.9*q + vec2(t*0.35, -t*0.22));
      float bands = 0.5 + 0.5 * sin((p.x*1.35 - p.y*2.1 + q.x*7.5 + q.y*3.0) * 1.65);
      float temp = field*0.76 + bands*0.24;
      temp = smoothstep(0.34, 1.12, temp) * 0.92;
      temp += uScroll * 0.10;
      /* cursor heat: live bloom + deposited spots that cool down */
      vec2 pa = vec2(uv.x*aspect, uv.y);
      float pd = distance(pa, vec2(uPointer.x*aspect, uPointer.y));
      temp += uPointerHeat * exp(-pd*pd*11.0) * 0.42;
      for(int i=0;i<${MAX_SPOTS};i++){
        if(i >= uSpotCount) break;
        vec4 s = uSpots[i];
        float d = distance(pa, vec2(s.x*aspect, s.y));
        temp += s.z * exp(-d*d / max(0.004, s.w*s.w)) * 0.36;
      }
      vec3 col = mix(thermal(temp), thermalLight(temp), uTheme);
      /* electric blue-white edge on the cold/hot boundary (reference) */
      float edge = smoothstep(0.30,0.40,temp) * (1.0 - smoothstep(0.40,0.52,temp));
      col += vec3(0.35,0.55,1.0) * edge * (1.0-uTheme) * 0.35;
      /* film grain, like the reference */
      float grain = hash(gl_FragCoord.xy + fract(uTime)*371.0) - 0.5;
      col += grain * mix(0.075, 0.045, uTheme);
      /* gentle vignette baked in */
      float vig = smoothstep(1.25, 0.45, distance(uv, vec2(0.5,0.46)));
      col *= mix(0.78, 1.0, vig);
      gl_FragColor = vec4(col, 1.0);
    }`;

  function shader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  }
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ["uRes","uTime","uTheme","uScroll","uPointer","uPointerHeat","uSpots","uSpotCount"]
    .forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });

  let theme = root.getAttribute("data-theme") === "light" ? "light" : "dark";
  let W = innerWidth, H = innerHeight, quality = 2, renderScale = 0.62;
  let scrollP = 0, scrollSmooth = 0;
  const pointer = { x: innerWidth*0.68, y: innerHeight*0.42, tx: innerWidth*0.68, ty: innerHeight*0.42,
                    active: false, down: false, lastMove: -1e9, speed: 0, heat: 0 };
  let spots = []; /* {x,y uv, s strength, r radius, } cooling over time */
  let glowPulse = 1, glowOpacity = 0, lastDeposit = 0;
  let sheenTarget = null, sheenX = 0, sheenY = 0;
  const stats = { frames: 0, bursts: 0, deposits: 0, reducedMotion: prefersReducedMotion };

  function deposit(xPx, yPx, strength, radius) {
    spots.push({ x: xPx / W, y: 1 - yPx / H, s: strength, r: radius });
    if (spots.length > MAX_SPOTS) spots.shift();
    stats.deposits++;
  }
  function resize() {
    W = innerWidth; H = innerHeight;
    const base = W < 720 ? 0.42 : 0.5;
    renderScale = quality === 0 ? 0.34 : quality === 1 ? base*0.78 : base;
    canvas.width = Math.max(2, Math.round(W * renderScale));
    canvas.height = Math.max(2, Math.round(H * renderScale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (prefersReducedMotion) drawStatic();
  }
  function draw(timeSec) {
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uTime, timeSec);
    gl.uniform1f(U.uTheme, theme === "light" ? 1 : 0);
    gl.uniform1f(U.uScroll, scrollSmooth);
    gl.uniform2f(U.uPointer, pointer.x / W, 1 - pointer.y / H);
    gl.uniform1f(U.uPointerHeat, reducedTransparency ? pointer.heat*0.4 : pointer.heat);
    const arr = new Float32Array(MAX_SPOTS * 4);
    spots.slice(-MAX_SPOTS).forEach((s, i) => {
      arr[i*4] = s.x; arr[i*4+1] = s.y;
      arr[i*4+2] = reducedTransparency ? s.s*0.4 : s.s; arr[i*4+3] = s.r;
    });
    gl.uniform4fv(U.uSpots, arr);
    gl.uniform1i(U.uSpotCount, Math.min(spots.length, MAX_SPOTS));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function drawStatic() {
    /* composed thermal frame with one warm spot */
    spots = [{ x: 0.68, y: 0.58, s: 0.85, r: 0.34 }, { x: 0.22, y: 0.30, s: 0.5, r: 0.28 }];
    pointer.heat = 0.35; scrollSmooth = scrollP;
    draw(38.0);
  }
  document.addEventListener("themechange", (e) => {
    theme = e.detail.theme === "light" ? "light" : "dark";
    if (prefersReducedMotion) drawStatic();
  });

  let lastX = pointer.tx, lastY = pointer.ty, lastT = performance.now();
  function onPointerMove(e) {
    const now = performance.now();
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    const dist = Math.hypot(dx, dy);
    const dt = Math.max(8, now - lastT);
    pointer.speed = Math.min(2600, dist / dt * 1000); /* px/s */
    lastX = e.clientX; lastY = e.clientY; lastT = now;
    pointer.tx = e.clientX; pointer.ty = e.clientY;
    pointer.active = true; pointer.lastMove = now;
    /* deposit heat along the path: faster = hotter, wider trail */
    if (!prefersReducedMotion && dist > 14 && now - lastDeposit > 34) {
      lastDeposit = now;
      const heat = 0.26 + Math.min(0.62, pointer.speed / 2200);
      deposit(e.clientX, e.clientY, heat, 0.16 + Math.min(0.12, pointer.speed / 11000));
    }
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
    pointer.active = true; pointer.down = true; pointer.lastMove = performance.now();
    glowPulse = 1.35;
    if (!(e.target instanceof Element) || !e.target.closest("input, textarea, select")) {
      deposit(e.clientX, e.clientY, 1.25, 0.34); /* heat burst */
      deposit(e.clientX, e.clientY, 0.8, 0.20);
      stats.bursts++;
    }
  }
  const onPointerUp = () => { pointer.down = false; };
  if (!prefersReducedMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => { pointer.active = false; });
  }
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150);
  }, { passive: true });
  resize();

  if (prefersReducedMotion) {
    window.__livingBg = { stats: () => ({ ...stats, thermal: true, quality,
      spots: spots.length, heat: Math.round(pointer.heat*100)/100 }) };
    return;
  }

  let raf = 0, last = performance.now(), frameEma = 16.7, sinceCheck = 0, lingerAt = 0;
  let lastParX = 99, lastParY = 99, lastScrollP = -1;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const rawDtMs = now - last;
    const dt = Math.max(0, Math.min(rawDtMs, 50)) / 1000;
    last = now; stats.frames++;
    frameEma = frameEma*0.95 + Math.min(rawDtMs, 250)*0.05;
    if (++sinceCheck >= 80) {
      sinceCheck = 0;
      if (frameEma > 27 && quality > 0) { quality--; resize(); }
    }
    /* idle: wandering warm spot keeps it alive */
    const idle = !pointer.active || now - pointer.lastMove > 3500;
    if (idle) {
      pointer.tx = W/2 + Math.sin(now*0.00021)*W*0.34;
      pointer.ty = H*0.44 + Math.cos(now*0.00016)*H*0.28;
      if (now - lingerAt > 520) { lingerAt = now; deposit(pointer.x, pointer.y, 0.22, 0.22); }
    } else if (now - pointer.lastMove > 130 && now - lingerAt > 150) {
      /* lingering cursor keeps heating its spot */
      lingerAt = now;
      deposit(pointer.x, pointer.y, pointer.down ? 0.7 : 0.38, 0.20);
    }
    const ease = 1 - Math.pow(0.0018, dt);
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    pointer.speed *= Math.pow(0.02, dt);
    const heatTarget = idle ? 0.30
      : Math.min(1.15, 0.38 + pointer.speed/1500 + (pointer.down ? 0.45 : 0));
    pointer.heat = Math.max(0, pointer.heat + (heatTarget - pointer.heat) * Math.min(1, dt*6));
    /* cooling: deposited heat fades over ~3 seconds */
    const cool = Math.pow(0.16, dt);
    spots = spots.filter((s) => (s.s *= cool) > 0.02);
    glowPulse += (1 - glowPulse) * Math.min(1, dt*5);
    const targetOpacity = reducedTransparency ? 0 : (pointer.active ? 1 : 0.55);
    glowOpacity += (targetOpacity - glowOpacity) * Math.min(1, dt*3);
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    scrollP = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY/maxScroll)) : 0;
    scrollSmooth += (scrollP - scrollSmooth) * Math.min(1, dt*2.2);
    const parX = W ? (pointer.x/W)*2-1 : 0, parY = H ? (pointer.y/H)*2-1 : 0;
    if (Math.abs(parX-lastParX) > 0.002 || Math.abs(parY-lastParY) > 0.002 ||
        Math.abs(scrollP-lastScrollP) > 0.002) {
      auroraEl.style.setProperty("--par-x", parX.toFixed(3));
      auroraEl.style.setProperty("--par-y", parY.toFixed(3));
      auroraEl.style.setProperty("--scroll-p", scrollP.toFixed(3));
      lastParX = parX; lastParY = parY; lastScrollP = scrollP;
    }
    if (glow) {
      const half = glow.offsetWidth/2 || 210;
      glow.style.transform =
        `translate3d(${(pointer.x-half).toFixed(1)}px,${(pointer.y-half).toFixed(1)}px,0) scale(${glowPulse.toFixed(3)})`;
      glow.style.opacity = glowOpacity.toFixed(3);
    }
    if (sheenTarget) {
      sheenTarget.style.setProperty("--gx", sheenX + "px");
      sheenTarget.style.setProperty("--gy", sheenY + "px");
      sheenTarget = null;
    }
    draw(now/1000);
  }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener("visibilitychange", () => { document.hidden ? stop() : start(); });
  start();
  window.__livingBg = {
    stats: () => ({ ...stats, thermal: true, quality, renderScale,
      frameEmaMs: Math.round(frameEma*10)/10,
      spots: spots.length,
      totalHeat: Math.round(spots.reduce((a,s)=>a+s.s,0)*100)/100,
      heat: Math.round(pointer.heat*100)/100,
      speed: Math.round(pointer.speed),
      scrollP: Math.round(scrollSmooth*1000)/1000,
      pointer: { x: Math.round(pointer.x), y: Math.round(pointer.y), active: pointer.active } }),
    burst: (x,y) => deposit(x, y, 1.25, 0.34),
  };
})();

/* ================= Heat-reactive portrait =================
   The photo card tilts in 3D toward the cursor (max ~9deg, lerped in
   rAF), chips/caption parallax at translateZ depths (CSS), and the
   border heats electric-blue -> amber -> orange with cursor proximity
   + speed, cooling back over ~1-2s after the cursor leaves — same
   heat story as the thermal background. Touch: drag on the card tilts.
   Reduced motion: no tilt, static border. */
(function initPortraitTilt() {
  const visual = $(".hero-visual");
  const card = $(".portrait-card");
  if (!visual || !card || prefersReducedMotion) return;
  const MAX_TILT = 9;          /* degrees */
  const HEAT_RANGE = 280;      /* px from card edge where heating starts */
  const TILT_PAD = 70;         /* px beyond card where tilt still engages */
  let targetRX = 0, targetRY = 0, targetHeat = 0;
  let curRX = 0, curRY = 0, curHeat = 0;
  let heatX = 50, heatY = 50;  /* cursor pos over card, % (glare/halo) */
  let raf = 0, lastX = null, lastY = null, lastT = 0, speedBoost = 0;
  let touching = false;

  function apply() {
    visual.style.setProperty("--tilt-x", curRX.toFixed(2) + "deg");
    visual.style.setProperty("--tilt-y", curRY.toFixed(2) + "deg");
    visual.style.setProperty("--heat", curHeat.toFixed(3));
    visual.style.setProperty("--heat-x", heatX.toFixed(1) + "%");
    visual.style.setProperty("--heat-y", heatY.toFixed(1) + "%");
  }
  let lastFrame = 0;
  function frame(now) {
    raf = 0;
    /* time-based easing (same feel at any frame rate):
       tilt settles ~0.3s, heat rises fast, cools over ~1-2s */
    const dt = Math.min(100, lastFrame ? now - lastFrame : 16);
    lastFrame = now;
    const tiltK = 1 - Math.exp(-dt / 95);
    const heatK = 1 - Math.exp(-dt / (targetHeat > curHeat ? 130 : 560));
    curRX += (targetRX - curRX) * tiltK;
    curRY += (targetRY - curRY) * tiltK;
    curHeat += (targetHeat - curHeat) * heatK;
    speedBoost *= Math.exp(-dt / 220);
    apply();
    const settled = Math.abs(targetRX - curRX) < 0.01 &&
      Math.abs(targetRY - curRY) < 0.01 &&
      Math.abs(targetHeat - curHeat) < 0.003;
    if (!settled) raf = requestAnimationFrame(frame);
    else { curRX = targetRX; curRY = targetRY; curHeat = targetHeat; apply(); }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  function onMove(x, y) {
    const r = card.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    /* normalized offset from card centre, clamped a bit past the edges */
    const nx = Math.max(-1.25, Math.min(1.25, (x - cx) / (r.width / 2)));
    const ny = Math.max(-1.25, Math.min(1.25, (y - cy) / (r.height / 2)));
    const insideTilt = x > r.left - TILT_PAD && x < r.right + TILT_PAD &&
                       y > r.top - TILT_PAD && y < r.bottom + TILT_PAD;
    targetRY = insideTilt ? nx * MAX_TILT : 0;
    targetRX = insideTilt ? -ny * MAX_TILT : 0;
    /* distance to nearest card edge (0 when over the card) */
    const dx = Math.max(r.left - x, 0, x - r.right);
    const dy = Math.max(r.top - y, 0, y - r.bottom);
    const dist = Math.hypot(dx, dy);
    const prox = Math.max(0, 1 - dist / HEAT_RANGE);
    targetHeat = Math.min(1, prox * prox * 0.85 + (dist === 0 ? 0.35 : 0) + speedBoost);
    heatX = Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100));
    heatY = Math.max(0, Math.min(100, ((y - r.top) / r.height) * 100));
    kick();
  }
  function cool() { targetRX = 0; targetRY = 0; targetHeat = 0; kick(); }

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" && !touching) return;
    const now = performance.now();
    if (lastX !== null && now > lastT) {
      const v = Math.hypot(e.clientX - lastX, e.clientY - lastY) / (now - lastT);
      speedBoost = Math.min(0.3, v * 0.09); /* fast sweep = hotter */
    }
    lastX = e.clientX; lastY = e.clientY; lastT = now;
    onMove(e.clientX, e.clientY);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", cool);
  window.addEventListener("blur", cool);
  /* touch: drag on the card tilts it; release cools + resets */
  visual.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch") return;
    touching = true; onMove(e.clientX, e.clientY);
  }, { passive: true });
  window.addEventListener("pointerup", () => { if (touching) { touching = false; cool(); } }, { passive: true });
  window.addEventListener("pointercancel", () => { touching = false; cool(); }, { passive: true });

  /* wait for the scroll-reveal to finish so its transform transition
     doesn't fight the tilt, then go live */
  const goLive = () => { visual.classList.add("portrait-live"); apply(); };
  if (visual.classList.contains("in-view")) setTimeout(goLive, 850);
  else {
    const mo = new MutationObserver(() => {
      if (visual.classList.contains("in-view")) { mo.disconnect(); setTimeout(goLive, 850); }
    });
    mo.observe(visual, { attributes: true, attributeFilter: ["class"] });
    setTimeout(() => { mo.disconnect(); goLive(); }, 2500); /* safety */
  }
  window.__portraitTilt = {
    stats: () => ({
      live: visual.classList.contains("portrait-live"),
      tiltX: Math.round(curRX * 100) / 100,
      tiltY: Math.round(curRY * 100) / 100,
      heat: Math.round(curHeat * 1000) / 1000,
      targetHeat: Math.round(targetHeat * 1000) / 1000,
      transform: getComputedStyle(visual).transform,
      borderColor: getComputedStyle(card).borderColor,
    }),
  };
})();

/* ================= Footer year ================= */
const yearEl = $("#year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
