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
      "The site you are looking at: Apple-style liquid-glass design over a living, interactive aurora — move your cursor, click, scroll — with dark/light themes and filterable projects.",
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

/* ================= Living background =================
   Pointer-reactive aurora: lerped parallax orbs, a liquid glow that
   trails the cursor, canvas glass bubbles / light motes that drift,
   twinkle and scatter from the pointer, click ripples with droplet
   bursts, scroll parallax + slow hue drift, touch stirring, and a
   pointer-tracked specular sheen on glass surfaces.
   Perf: transform/canvas only, capped DPR + particle count, pauses
   when the tab is hidden, auto-degrades if frame times slip.
   Accessibility: prefers-reduced-motion gets one calm static frame;
   the layer is aria-hidden and pointer-events:none, listeners passive. */
(function initLivingBackground() {
  const canvas = $("#bgCanvas");
  const glow = $("#cursorGlow");
  const auroraEl = canvas.closest(".aurora") || document.documentElement;
  const root = document.documentElement;
  if (!canvas) return;
  const ctx = canvas.getContext && canvas.getContext("2d");
  if (!ctx) return; /* canvas unsupported / jsdom without canvas: CSS aurora remains */

  const reducedTransparency =
    window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const alphaScale = reducedTransparency ? 0.3 : 1;

  const PALETTES = {
    dark:  { hues: [217, 265, 190, 330], light: 78, sat: 95, line: "160,200,255" },
    light: { hues: [212, 262, 172, 28],  light: 58, sat: 85, line: "90,130,220" },
  };
  let palette = PALETTES[root.getAttribute("data-theme") === "light" ? "light" : "dark"];
  document.addEventListener("themechange", (e) => {
    palette = PALETTES[e.detail.theme === "light" ? "light" : "dark"];
    if (prefersReducedMotion) drawStatic();
  });

  let W = 0, H = 0, dpr = 1;
  let particles = [], ripples = [], droplets = [];
  let targetCount = 0, quality = 2; /* 2 full, 1 reduced, 0 minimal */
  let connections = true;

  const pointer = {
    x: innerWidth / 2, y: innerHeight / 2,     /* lerped position */
    tx: innerWidth / 2, ty: innerHeight / 2,   /* target */
    vx: 0, vy: 0, active: false, lastMove: -1e9, down: false,
  };
  let glowPulse = 1, glowOpacity = 0, scrollP = 0, hueShift = 0;
  let sheenTarget = null, sheenX = 0, sheenY = 0;
  const stats = { frames: 0, ripplesSpawned: 0, reducedMotion: prefersReducedMotion };

  function particleTarget() {
    const area = innerWidth * innerHeight;
    let n = Math.round(area / 21000);
    n = Math.max(30, Math.min(innerWidth < 720 ? 54 : 88, n));
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    if (cores <= 4 || mem <= 2 || navigator.connection?.saveData) n = Math.round(n * 0.55);
    if (quality === 1) n = Math.round(n * 0.6);
    if (quality === 0) n = Math.round(n * 0.35);
    return Math.max(16, n);
  }

  function makeParticle(seedAnywhere) {
    const bubble = Math.random() < 0.22;
    return {
      x: Math.random() * W,
      y: seedAnywhere ? Math.random() * H : H + 20,
      r: bubble ? 5 + Math.random() * 11 : 0.8 + Math.random() * 1.7,
      bubble,
      vx: (Math.random() - 0.5) * 9,
      vy: -(4 + Math.random() * 11),           /* gentle rise, px/s */
      hue: palette.hues[(Math.random() * palette.hues.length) | 0],
      phase: Math.random() * Math.PI * 2,
      twinkle: 0.5 + Math.random() * 1.4,
      depth: 0.35 + Math.random() * 0.65,      /* parallax depth */
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 720 ? 1.5 : 1.75);
    if (quality === 0) dpr = Math.min(dpr, 1);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    targetCount = particleTarget();
    while (particles.length < targetCount) particles.push(makeParticle(true));
    if (particles.length > targetCount) particles.length = targetCount;
    if (prefersReducedMotion) drawStatic();
  }

  function spawnRipple(x, y, strength = 1) {
    if (ripples.length > 7) ripples.shift();
    ripples.push({ x, y, r: 6, alpha: 0.55 * strength, hue: palette.hues[(Math.random() * palette.hues.length) | 0] });
    ripples.push({ x, y, r: -26, alpha: 0.35 * strength, hue: palette.hues[(Math.random() * palette.hues.length) | 0] });
    for (let i = 0; i < 14 * strength; i++) {
      const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 150;
      droplets.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
        r: 1 + Math.random() * 2.6, life: 1,
        hue: palette.hues[(Math.random() * palette.hues.length) | 0],
      });
    }
    stats.ripplesSpawned++;
  }

  function drawParticles(t, dt) {
    const px = pointer.x, py = pointer.y;
    const repelR = pointer.down ? 190 : 140;
    for (const p of particles) {
      if (dt > 0) {
        p.x += p.vx * dt + Math.sin(t * 0.0006 * p.twinkle + p.phase) * 6 * dt;
        p.y += p.vy * dt * p.depth;
        /* pointer repulsion + stirring swirl */
        const dx = p.x - px, dy = p.y - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < repelR * repelR && d2 > 0.01) {
          const d = Math.sqrt(d2), f = (1 - d / repelR) * 130 * dt;
          p.x += (dx / d) * f - (dy / d) * f * 0.45;
          p.y += (dy / d) * f + (dx / d) * f * 0.45;
        }
        p.vx *= 0.995;
        if (p.y < -24) Object.assign(p, makeParticle(false));
        if (p.x < -24) p.x = W + 20; else if (p.x > W + 24) p.x = -20;
      }
      const tw = 0.62 + 0.38 * Math.sin(t * 0.0016 * p.twinkle + p.phase);
      const hue = p.hue + hueShift;
      if (p.bubble) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${hue},${palette.sat}%,${palette.light}%,${0.055 * tw * alphaScale})`;
        ctx.fill();
        ctx.strokeStyle = `hsla(${hue},${palette.sat}%,${palette.light + 8}%,${0.42 * tw * alphaScale})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        /* specular glint, top-left of the bubble */
        ctx.beginPath();
        ctx.arc(p.x - p.r * 0.36, p.y - p.r * 0.4, Math.max(1, p.r * 0.2), 0, Math.PI * 2);
        ctx.fillStyle = `hsla(0,0%,100%,${0.5 * tw * alphaScale})`;
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${hue},${palette.sat}%,${palette.light}%,${0.7 * tw * alphaScale})`;
        ctx.fill();
      }
    }
    if (connections && dt > 0) {
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          if (Math.abs(dx) > 96 || Math.abs(dy) > 96) continue;
          const d2 = dx * dx + dy * dy;
          if (d2 < 9216) {
            ctx.strokeStyle = `rgba(${palette.line},${0.07 * (1 - d2 / 9216) * alphaScale})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
    }
  }

  function drawRipples(dt) {
    ripples = ripples.filter((r) => r.alpha > 0.012);
    for (const r of ripples) {
      r.r += 300 * dt;
      r.alpha *= Math.pow(0.16, dt);            /* smooth exponential fade */
      if (r.r <= 0) continue;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = `hsla(${r.hue + hueShift},${palette.sat}%,${palette.light + 6}%,${r.alpha * alphaScale})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    droplets = droplets.filter((d) => d.life > 0.02);
    for (const d of droplets) {
      d.x += d.vx * dt; d.y += d.vy * dt;
      d.vy += 130 * dt;                          /* slight gravity */
      d.vx *= 0.985; d.vy *= 0.99;
      d.life *= Math.pow(0.1, dt);
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${d.hue + hueShift},${palette.sat}%,${palette.light + 6}%,${0.65 * d.life * alphaScale})`;
      ctx.fill();
    }
  }

  function drawStatic() {
    ctx.clearRect(0, 0, W, H);
    hueShift = 0;
    drawParticles(1200, 0);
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
    glowPulse = 1.35;
    if (!(e.target instanceof Element) ||
        !e.target.closest("input, textarea, select")) {
      spawnRipple(e.clientX, e.clientY, 1);
    }
  }
  const onPointerUp = () => { pointer.down = false; };

  if (!prefersReducedMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => { pointer.active = false; });
    /* Tilt parallax only where it needs no permission prompt (Android etc.);
       iOS exposes requestPermission — we never prompt for decoration. */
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
    /* Calm static background; still expose stats for verification. */
    window.__livingBg = { stats: () => ({ ...stats, particles: particles.length, quality }) };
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

    /* adaptive quality: degrade gracefully instead of janking */
    frameEma = frameEma * 0.95 + Math.min(rawDtMs, 250) * 0.05;
    if (++sinceCheck >= 200) {
      sinceCheck = 0;
      if (frameEma > 27 && quality > 0) {
        quality--;
        if (quality === 0) connections = false;
        resize();
      }
    }

    /* idle wander: the light keeps drifting on its own (alive untouched,
       and on touch devices before the first stir) */
    if (!pointer.active || now - pointer.lastMove > 3500) {
      pointer.tx = W / 2 + Math.sin(now * 0.00021) * W * 0.3;
      pointer.ty = H * 0.42 + Math.cos(now * 0.00016) * H * 0.26;
    }
    const ease = 1 - Math.pow(0.0018, dt);       /* frame-rate independent lerp */
    pointer.vx = (pointer.tx - pointer.x) * ease;
    pointer.vy = (pointer.ty - pointer.y) * ease;
    pointer.x += pointer.vx;
    pointer.y += pointer.vy;
    glowPulse += (1 - glowPulse) * Math.min(1, dt * 5);
    const targetOpacity = reducedTransparency ? 0 : (pointer.active ? 1 : 0.55);
    glowOpacity += (targetOpacity - glowOpacity) * Math.min(1, dt * 3);

    /* scroll parallax + slow hue drift */
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    scrollP = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    hueShift = (now * 0.0016 + scrollP * 46) % 360;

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

    ctx.clearRect(0, 0, W, H);
    drawParticles(now, dt);
    drawRipples(dt);
  }

  function start() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop(); else start();
  });
  start();

  window.__livingBg = {
    stats: () => ({
      ...stats, particles: particles.length, quality, connections,
      frameEmaMs: Math.round(frameEma * 10) / 10, dpr,
      pointer: { x: Math.round(pointer.x), y: Math.round(pointer.y), active: pointer.active },
    }),
    ripple: (x, y) => spawnRipple(x, y, 1),
  };
})();

/* ================= Footer year ================= */
const yearEl = $("#year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
