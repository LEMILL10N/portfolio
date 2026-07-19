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
function syncLightMode() {
    if (!toggle) return;
    document.body.classList.toggle('light-mode', toggle.checked);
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

