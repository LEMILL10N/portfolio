// Project cards — rendered from GitHub repos
(function () {
    const GITHUB_USER = "LEMILL10N";
    const projects = [
        {
            title: "Portfolio",
            description: "Personal portfolio with 3D synthwave background, dark/light mode, background music, and contact form.",
            stack: "HTML, CSS, JavaScript, Three.js",
            repo: "portfolio"
        },
        {
            title: "Illumenor",
            description: "Social media profile discovery app. Search public profiles by name and region via Google Custom Search.",
            stack: "React, Laravel, TypeScript, Tailwind",
            repo: "illuminor-social-finder"
        },
        {
            title: "ShiftSync",
            description: "Shift planning for RATP Dev teams — weekend on-call forms, weekly rotations, and JWT-secured HR access.",
            stack: "Laravel, React, MySQL, JWT",
            repo: "shift-syncby-RATP-Dev"
        },
        {
            title: "Gym App",
            description: "Flask gym management system with member CRUD, attendance tracking, payments, dashboard stats, and Excel export.",
            stack: "Python, Flask, SQLite",
            repo: "GYM-APP-by-python"
        },
        {
            title: "store",
            description: "French point-of-sale system for magazine shops with sales dashboard, product management, and client tracking.",
            stack: "PHP, MySQL, Bootstrap, Chart.js",
            repo: "MAGASINE_SYSTEM"
        },
        {
            title: "promos Scraper",
            description: "Scrapes promotional products from Jumia.ma, stores them in MySQL, and displays them through a JSON API.",
            stack: "PHP, MySQL, Bootstrap, JavaScript",
            repo: "promotion-scraper"
        },
        {
            title: "Anime site ",
            description: "Static anime website with Home, About, Watching, Login, and Contact pages. UI-only front-end prototype.",
            stack: "HTML, CSS, Bootstrap",
            repo: "animesiteweb"
        },
        {
            title: "LhawttaShop",
            description: "Static e-commerce shop front-end with product grid, navbar, search UI, and category pages.",
            stack: "HTML, CSS, Bootstrap",
            repo: "shopstore-only-html"
        },
        {
            title: "OFPPT Langues skipper",
            description: "Windows automation bot for Altissia OFPPT language courses using GUI automation with Firefox.",
            stack: "Python, pyautogui",
            repo: "OFPPT-langues-main"
        }
    ];

    const scrollContainer = document.getElementById("projects-scroll");
    if (!scrollContainer) return;

    function createProjectCard(project) {
        const githubUrl = `https://github.com/${GITHUB_USER}/${project.repo}`;
        const card = document.createElement("div");
        card.className = "cardd";
        card.innerHTML = `
            <div class="inner-cardd">
                <div class="front">
                    <div class="red-cardd${project.title.length > 14 ? " compact-title" : ""}">${project.title}</div>
                </div>
                <div class="back">
                    <p>${project.description}</p>
                    <div class="stack">${project.stack}</div>
                    <div class="butttons">
                        <a class="github-btn" href="${githubUrl}" target="_blank" rel="noopener noreferrer">
                            <i class="fab fa-github"></i> GitHub
                        </a>
                    </div>
                </div>
            </div>
        `;
        return card;
    }

    projects.forEach(function (project) {
        scrollContainer.appendChild(createProjectCard(project));
    });

    // Duplicate cards for seamless infinite scroll
    projects.forEach(function (project) {
        scrollContainer.appendChild(createProjectCard(project));
    });
})();

// (Old particles logic removed)

// Enhanced Name Animation (guarded so later code still runs if #name is missing)
const nameEl = document.getElementById("name");
let letters = [];

if (nameEl) {
    const text = nameEl.textContent;
    nameEl.textContent = "";

    for (const char of text) {
        const span = document.createElement("span");
        span.classList.add("letter");
        span.textContent = char;
        nameEl.appendChild(span);
    }

    letters = document.querySelectorAll(".letter");

    function randomizeVars() {
        letters.forEach(letter => {
            letter.style.setProperty("--x", Math.random());
            letter.style.setProperty("--y", Math.random());
            letter.style.setProperty("--r", Math.random());
        });
    }

    function scatter() {
        letters.forEach(letter => {
            letter.classList.add("scattered");
            letter.classList.remove("assembled");
        });
    }

    function assemble() {
        letters.forEach(letter => {
            letter.classList.remove("scattered");
            letter.classList.add("assembled");
        });
    }

    function triggerAnimation() {
        randomizeVars();
        scatter();
        setTimeout(assemble, 2000);
    }

    nameEl.addEventListener("mouseenter", triggerAnimation);
}

// Dark/Light Mode Toggle — class on <body> (checkbox on = light)
const toggle = document.getElementById('modeToggle');
const themeIconDark = document.getElementById('themeIconDark');
const themeIconLight = document.getElementById('themeIconLight');

function syncLightMode() {
    if (!toggle) return;
    const isLight = toggle.checked;
    document.body.classList.toggle('light-mode', isLight);
    if (themeIconDark) {
        themeIconDark.classList.toggle('theme-icon--active', !isLight);
    }
    if (themeIconLight) {
        themeIconLight.classList.toggle('theme-icon--active', isLight);
    }
}
if (toggle) {
    toggle.addEventListener('change', syncLightMode);
    toggle.addEventListener('input', syncLightMode);
    syncLightMode();
}

// Mobile Menu Toggle
const hamburger = document.getElementById('hamburger');
const navyMenu = document.getElementById('navy-menu');

if (hamburger && navyMenu) {
    hamburger.addEventListener('click', () => {
        navyMenu.classList.toggle('nav-active');
    });
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        
        // Close mobile menu if it is open
        if (navyMenu && navyMenu.classList.contains('nav-active')) {
            navyMenu.classList.remove('nav-active');
        }

        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Elevator music + mute (starts muted for autoplay; unmute with nav button)
(function () {
    const music = document.getElementById("elevator-music");
    const muteBtn = document.getElementById("musicMuteBtn");
    if (!music) return;

    music.volume = 0.3;
    music.muted = true;
    music.preload = "auto";
    music.load();

    let unlocked = false;
    let fallbackAttached = false;
    const listenerOpts = { capture: true, passive: true };

    function removeUnlockListeners() {
        window.removeEventListener("pointerdown", unlock, listenerOpts);
        window.removeEventListener("touchstart", unlock, listenerOpts);
        window.removeEventListener("click", unlock, listenerOpts);
        window.removeEventListener("keydown", unlock, listenerOpts);
        window.removeEventListener("wheel", unlock, listenerOpts);
        window.removeEventListener("scroll", unlock, listenerOpts);
    }

    function unlock() {
        if (unlocked) return;
        tryPlay();
    }

    function addUnlockListeners() {
        if (fallbackAttached) return;
        fallbackAttached = true;
        window.addEventListener("pointerdown", unlock, listenerOpts);
        window.addEventListener("touchstart", unlock, listenerOpts);
        window.addEventListener("click", unlock, listenerOpts);
        window.addEventListener("keydown", unlock, listenerOpts);
        window.addEventListener("wheel", unlock, listenerOpts);
        window.addEventListener("scroll", unlock, listenerOpts);
    }

    function tryPlay() {
        const p = music.play();
        if (p === undefined) return;
        p.then(function () {
            unlocked = true;
            removeUnlockListeners();
        }).catch(function () {
            addUnlockListeners();
        });
    }

    const musicHint = document.getElementById("musicHint");

    function syncMusicHint() {
        if (!musicHint) return;
        musicHint.classList.toggle("is-hidden", !music.muted);
    }

    function syncMuteButton() {
        if (!muteBtn) return;
        const icon = muteBtn.querySelector("i");
        const muted = music.muted;
        muteBtn.classList.toggle("is-muted", muted);
        muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
        muteBtn.setAttribute("aria-label", muted ? "Unmute background music" : "Mute background music");
        muteBtn.title = muted ? "Unmute music" : "Mute music";
        if (icon) {
            icon.className = muted ? "fas fa-volume-xmark" : "fas fa-volume-high";
        }
        syncMusicHint();
    }

    if (muteBtn) {
        muteBtn.addEventListener("click", function () {
            music.muted = !music.muted;
            syncMuteButton();
            if (!music.muted) {
                tryPlay();
            }
        });
        syncMuteButton();
    }

    tryPlay();
    music.addEventListener("loadeddata", tryPlay, { once: true });
    music.addEventListener("canplay", tryPlay, { once: true });
})();

