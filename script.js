/* =========================================================
   BOUNDS & HELPERS
   ========================================================= */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;

document.addEventListener("DOMContentLoaded", () => {
  initEnvelopeOpening();
  initScrollReveals();
  initCustomCursor();
  initMagneticButtons();
  initTiltCards();
  initMomentTabs();
initInstagramEmbeds();
  initCountdown();
  initSurpriseModal();
  initOptionalMelody();
});

/* =========================================================
   1. ENVELOPE OPENING + MAIN REVEAL
   ========================================================= */
function initEnvelopeOpening() {
  const introScreen = document.getElementById("introScreen");
  const mainExperience = document.getElementById("mainExperience");
  const envelope = document.getElementById("envelope");
  const openBtn = document.getElementById("openBtn");
  const musicToggle = document.getElementById("musicToggle");

  let hasOpened = false;

  const openExperience = () => {
    if (hasOpened) return;
    hasOpened = true;

    envelope.classList.add("is-opening");
    launchConfetti(90);

    setTimeout(() => {
      introScreen.classList.add("opened");
      document.body.classList.remove("locked");
      mainExperience.classList.add("visible");
      mainExperience.setAttribute("aria-hidden", "false");
      if (musicToggle) musicToggle.hidden = false;
      triggerHeroReveals();
    }, 850);
  };

  openBtn.addEventListener("click", openExperience);
  envelope.addEventListener("click", openExperience);
  envelope.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openExperience();
    }
  });
}

function triggerHeroReveals() {
  const heroItems = document.querySelectorAll("#hero .reveal");
  heroItems.forEach((el, idx) => {
    setTimeout(() => el.classList.add("in-view"), idx * 120);
  });
}

/* =========================================================
   2. SCROLL-TRIGGERED REVEALS & METERS
   ========================================================= */
function initScrollReveals() {
  const elements = document.querySelectorAll(".reveal");
  const meterFills = document.querySelectorAll(".meter-fill");

  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("in-view"));
    meterFills.forEach((fill) => {
      fill.style.width = fill.dataset.width || "100%";
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");

        if (entry.target.classList.contains("vibe-meters")) {
          meterFills.forEach((fill) => {
            fill.style.width = fill.dataset.width || "100%";
          });
        }
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  elements.forEach((el) => {
    if (!el.closest("#hero")) observer.observe(el);
  });
}

/* =========================================================
   3. CONFETTI CANVAS ENGINE (LIGHTWEIGHT & CONTROLLED)
   ========================================================= */
const confettiCanvas = document.getElementById("confettiCanvas");
const ctx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
let particles = [];
let animationFrameId = null;

function resizeCanvas() {
  if (!confettiCanvas) return;
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function launchConfetti(count = 75) {
  if (!ctx || prefersReducedMotion) return;

  const colors = ["#f3c6cf", "#dfd6f2", "#f9d5be", "#c9a66b", "#e8a0b0", "#fff5ee"];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: window.innerWidth / 2 + (Math.random() - 0.5) * 260,
      y: window.innerHeight * 0.42 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 10,
      vy: Math.random() * -11 - 4,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 9,
      gravity: 0.24,
      opacity: 1,
      decay: Math.random() * 0.008 + 0.007,
    });
  }

  if (!animationFrameId) animateConfetti();
}

function animateConfetti() {
  if (!ctx) return;
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  particles = particles.filter((p) => p.opacity > 0.02);

  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.rotation += p.rotationSpeed;
    p.opacity -= p.decay;

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.opacity);
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
  });

  if (particles.length > 0) {
    animationFrameId = requestAnimationFrame(animateConfetti);
  } else {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    animationFrameId = null;
  }
}

/* =========================================================
   4. CUSTOM DESKTOP CURSOR
   ========================================================= */
function initCustomCursor() {
  if (isTouchDevice || prefersReducedMotion) return;

  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  if (!dot || !ring) return;

  let mouseX = 0;
  let mouseY = 0;
  let ringX = 0;
  let ringY = 0;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.opacity = "1";
    ring.style.opacity = "1";
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
  });

  const smoothRing = () => {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    requestAnimationFrame(smoothRing);
  };
  smoothRing();

  const hoverTargets = "a, button, .media-card, .vibe-card, .envelope";
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.add("cursor-hover");
    }
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.remove("cursor-hover");
    }
  });
}

/* =========================================================
   5. MAGNETIC BUTTONS & SUBTLE CARD TILT
   ========================================================= */
function initMagneticButtons() {
  if (isTouchDevice || prefersReducedMotion) return;

  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translate(0, 0)";
    });
  });
}

function initTiltCards() {
  if (isTouchDevice || prefersReducedMotion) return;

  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg) translateY(-4px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

/* =========================================================
   6. INSTAGRAM OFFICIAL EMBEDS + FILTER + SAFE FALLBACK
   ========================================================= */
function initMomentTabs() {
  const tabs = document.querySelectorAll(".tab-btn");
  const cards = document.querySelectorAll(".ig-card");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;

      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      cards.forEach((card) => {
        const show = filter === "all" || card.dataset.type === filter;
        card.classList.toggle("hidden-card", !show);
      });

      // Re-process embeds when switching tabs
      if (window.instgrm && window.instgrm.Embeds) {
        window.instgrm.Embeds.process();
      }
    });
  });
}

function initInstagramEmbeds() {
  const processEmbeds = () => {
    if (window.instgrm && window.instgrm.Embeds) {
      window.instgrm.Embeds.process();
    }
  };

  // Load Instagram's official embed.js only once
  const existingScript = document.querySelector('script[src="https://www.instagram.com/embed.js"]');
  if (existingScript) {
    processEmbeds();
    existingScript.addEventListener("load", processEmbeds, { once: true });
  } else {
    const script = document.createElement("script");
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    script.onload = processEmbeds;
    document.body.appendChild(script);
  }

  // Fallback check: if an embed fails or is blocked after 7 seconds, ensure the styled link card stays intact
  setTimeout(() => {
    document.querySelectorAll(".ig-card").forEach((card) => {
      const hasRenderedIframe = card.querySelector("iframe.instagram-media-rendered, iframe.instagram-media");
      if (!hasRenderedIframe) {
        card.classList.add("ig-fallback-active");
      }
    });
  }, 7000);
}
/* =========================================================
   7. SMART BIRTHDAY COUNTDOWN (30 DECEMBER)
   ========================================================= */
function initCountdown() {
  const display = document.getElementById("countdownDisplay");
  const status = document.getElementById("countdownStatus");
  const daysEl = document.getElementById("cdDays");
  const hoursEl = document.getElementById("cdHours");
  const minsEl = document.getElementById("cdMinutes");
  const secsEl = document.getElementById("cdSeconds");

  if (!display || !status) return;

  const update = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 11 = December
    const date = now.getDate();

    // Case 1: Today IS 30 December
    if (month === 11 && date === 30) {
      display.style.display = "none";
      status.textContent = "IT'S YOUR DAY! 🎂✨";
      return;
    }

    // Case 2: Opened after 30 December (31 December)
    if (month === 11 && date > 30) {
      display.style.display = "none";
      status.textContent = "Hope your birthday was beautiful 🤍";
      return;
    }

    // Case 3: Before 30 December — live countdown
    const target = new Date(year, 11, 30, 0, 0, 0);
    const diff = target - now;

    if (diff <= 0) {
      display.style.display = "none";
      status.textContent = "IT'S YOUR DAY! 🎂✨";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    display.style.display = "grid";
    daysEl.textContent = String(days).padStart(2, "0");
    hoursEl.textContent = String(hours).padStart(2, "0");
    minsEl.textContent = String(mins).padStart(2, "0");
    secsEl.textContent = String(secs).padStart(2, "0");
    status.textContent = "Counting down to 30 December ✨";
  };

  update();
  setInterval(update, 1000);
}

/* =========================================================
   8. INTERACTIVE SURPRISE MODAL
   ========================================================= */
function initSurpriseModal() {
  const btn = document.getElementById("surpriseBtn");
  const modal = document.getElementById("surpriseModal");
  const closeBtn = document.getElementById("closeSurpriseBtn");
  const backdrop = document.getElementById("surpriseBackdrop");
  const againBtn = document.getElementById("confettiAgainBtn");

  if (!btn || !modal) return;

  const openModal = () => {
    modal.hidden = false;
    launchConfetti(100);
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    btn.focus();
  };

  btn.addEventListener("click", openModal);
  closeBtn.addEventListener("click", closeModal);
  backdrop.addEventListener("click", closeModal);
  againBtn.addEventListener("click", () => launchConfetti(80));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
}

/* =========================================================
   9. OPTIONAL SOFT MUSIC-BOX MELODY (WEB AUDIO API)
   ========================================================= */
function initOptionalMelody() {
  const toggleBtn = document.getElementById("musicToggle");
  if (!toggleBtn) return;

  const label = toggleBtn.querySelector(".music-label");
  let audioCtx = null;
  let playing = false;
  let timerId = null;

  // Soft lo-fi music-box chord notes (Hz)
  const notes = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23];
  let noteIdx = 0;

  const playNote = () => {
    if (!audioCtx || !playing) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = notes[noteIdx % notes.length];
    gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, audioCtx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.4);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 1.45);
    noteIdx++;
  };

  toggleBtn.addEventListener("click", () => {
    if (!playing) {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      playing = true;
      toggleBtn.classList.add("playing");
      label.textContent = "Sound on";
      playNote();
      timerId = setInterval(playNote, 1300);
    } else {
      playing = false;
      clearInterval(timerId);
      toggleBtn.classList.remove("playing");
      label.textContent = "Sound off";
    }
  });
}
