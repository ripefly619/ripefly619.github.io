/**
 * Seasonal Background Canvas Engine
 * Auto-detects the current season (Dec-Feb = Winter Snow, Mar-May = Spring Petals,
 * Jun-Aug = Summer Fireflies, Sep-Nov = Autumn Leaves) and lets visitors cycle modes.
 */

(function () {
  const canvas = document.getElementById("seasonal-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SEASONS = [
    { id: "winter", label: "Winter", icon: "❄️" },
    { id: "spring", label: "Spring", icon: "🌸" },
    { id: "summer", label: "Summer", icon: "✨" },
    { id: "autumn", label: "Autumn", icon: "🍂" },
    { id: "off", label: "Off", icon: "🌙" },
  ];

  function detectSeason() {
    const month = new Date().getMonth(); // 0 = Jan, 11 = Dec
    if (month === 11 || month <= 1) return "winter";
    if (month >= 2 && month <= 4) return "spring";
    if (month >= 5 && month <= 7) return "summer";
    return "autumn";
  }

  let currentSeason = localStorage.getItem("oa-season") || detectSeason();
  if (prefersReducedMotion) currentSeason = "off";

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles = [];
  let animationId = null;
  let pointerWind = 0;
  let targetWind = 0;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createParticle(season, randomY) {
    const y = randomY ? random(0, height) : random(-40, -5);

    if (season === "winter") {
      const depth = random(0.35, 1);
      return {
        x: random(0, width),
        y,
        r: random(1.1, 3.6) * depth,
        vy: random(0.45, 1.35) * depth,
        vx: random(-0.25, 0.35) * depth,
        swayAmp: random(0.3, 1.1) * depth,
        swayFreq: random(0.008, 0.022),
        phase: random(0, Math.PI * 2),
        alpha: random(0.28, 0.85) * depth,
        depth,
      };
    }

    if (season === "spring") {
      const depth = random(0.45, 1);
      return {
        x: random(0, width),
        y,
        size: random(4, 8) * depth,
        vy: random(0.5, 1.15) * depth,
        vx: random(0.25, 0.75) * depth,
        rot: random(0, Math.PI * 2),
        vRot: random(-0.025, 0.025),
        phase: random(0, Math.PI * 2),
        alpha: random(0.3, 0.72) * depth,
        color: Math.random() > 0.4 ? "#f9a8d4" : "#fbcfe8",
        depth,
      };
    }

    if (season === "summer") {
      return {
        x: random(0, width),
        y: random(0, height),
        r: random(1.4, 3.0),
        vx: random(-0.28, 0.28),
        vy: random(-0.28, 0.28),
        phase: random(0, Math.PI * 2),
        pulseSpeed: random(0.015, 0.04),
        color: Math.random() > 0.35 ? "#fde68a" : "#6ee7b7",
      };
    }

    if (season === "autumn") {
      const depth = random(0.5, 1);
      const colors = ["#fb923c", "#f97316", "#ea580c", "#f59e0b", "#ef4444"];
      return {
        x: random(0, width),
        y,
        size: random(5, 9.5) * depth,
        vy: random(0.6, 1.35) * depth,
        vx: random(-0.35, 0.55) * depth,
        rot: random(0, Math.PI * 2),
        vRot: random(-0.03, 0.03),
        phase: random(0, Math.PI * 2),
        alpha: random(0.35, 0.78) * depth,
        color: colors[Math.floor(Math.random() * colors.length)],
        depth,
      };
    }

    return null;
  }

  function populate() {
    particles = [];
    if (currentSeason === "off") return;

    const areaFactor = Math.min(1.2, Math.max(0.55, (width * height) / 1400000));
    const counts = {
      winter: Math.floor(95 * areaFactor),
      spring: Math.floor(42 * areaFactor),
      summer: Math.floor(48 * areaFactor),
      autumn: Math.floor(38 * areaFactor),
    };

    const count = counts[currentSeason] || 0;
    for (let i = 0; i < count; i++) {
      particles.push(createParticle(currentSeason, true));
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    if (currentSeason === "off") return;

    pointerWind += (targetWind - pointerWind) * 0.03;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (currentSeason === "winter") {
        p.phase += p.swayFreq;
        p.x += p.vx + Math.sin(p.phase) * p.swayAmp + pointerWind * p.depth;
        p.y += p.vy;

        if (p.y > height + 10) {
          particles[i] = createParticle("winter", false);
          continue;
        }
        if (p.x > width + 10) p.x = -10;
        if (p.x < -10) p.x = width + 10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 240, 255, ${p.alpha.toFixed(3)})`;
        ctx.shadowColor = "rgba(186, 230, 253, 0.45)";
        ctx.shadowBlur = p.r * 2.2;
        ctx.fill();
        ctx.shadowBlur = 0;
      } else if (currentSeason === "spring") {
        p.phase += 0.018;
        p.rot += p.vRot;
        p.x += p.vx + Math.sin(p.phase) * 0.55 + pointerWind * p.depth;
        p.y += p.vy;

        if (p.y > height + 16 || p.x > width + 24) {
          particles[i] = createParticle("spring", false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (currentSeason === "summer") {
        p.phase += p.pulseSpeed;
        p.x += p.vx + pointerWind * 0.35;
        p.y += p.vy + Math.sin(p.phase) * 0.15;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        const alpha = 0.15 + ((Math.sin(p.phase) + 1) / 2) * 0.65;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      } else if (currentSeason === "autumn") {
        p.phase += 0.02;
        p.rot += p.vRot;
        p.x += p.vx + Math.sin(p.phase) * 0.8 + pointerWind * p.depth;
        p.y += p.vy;

        if (p.y > height + 20) {
          particles[i] = createParticle("autumn", false);
          continue;
        }
        if (p.x > width + 20) p.x = -20;
        if (p.x < -20) p.x = width + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.quadraticCurveTo(p.size * 0.85, 0, 0, p.size);
        ctx.quadraticCurveTo(-p.size * 0.85, 0, 0, -p.size);
        ctx.fill();
        ctx.restore();
      }
    }

    animationId = requestAnimationFrame(draw);
  }

  function applySeason(seasonId, persist) {
    currentSeason = seasonId;
    document.documentElement.setAttribute("data-season", seasonId);

    const meta = SEASONS.find((s) => s.id === seasonId) || SEASONS[0];
    const iconEl = document.getElementById("season-icon");
    const labelEl = document.getElementById("season-label");
    const footerSeasonEl = document.getElementById("footer-season");

    if (iconEl) iconEl.textContent = meta.icon;
    if (labelEl) labelEl.textContent = meta.label;
    if (footerSeasonEl) footerSeasonEl.textContent = meta.label;

    if (persist) {
      localStorage.setItem("oa-season", seasonId);
    }

    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }

    populate();
    if (seasonId === "off") {
      ctx.clearRect(0, 0, width, height);
    } else {
      animationId = requestAnimationFrame(draw);
    }
  }

  // Subtle horizontal breeze following mouse X
  window.addEventListener(
    "mousemove",
    (e) => {
      const normalized = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      targetWind = normalized * 0.9;
    },
    { passive: true }
  );

  window.addEventListener("resize", () => {
    resize();
    populate();
  });

  const cycleBtn = document.getElementById("season-cycle-btn");
  if (cycleBtn) {
    cycleBtn.addEventListener("click", () => {
      const idx = SEASONS.findIndex((s) => s.id === currentSeason);
      const next = SEASONS[(idx + 1) % SEASONS.length];
      applySeason(next.id, true);
    });
  }

  resize();
  applySeason(currentSeason, false);
})();
