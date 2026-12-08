document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;
  const body = document.body;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     1. THEME TOGGLE (DEFAULT LIGHT: BROWN / LIGHT BROWN / WHITE)
     --------------------------------------------------------- */
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("interactup_theme_v2");
  if (savedTheme === "light" || savedTheme === "dark") {
    html.setAttribute("data-theme", savedTheme);
  } else {
    html.setAttribute("data-theme", "light");
  }

  themeToggle?.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("interactup_theme_v2", next);
    themeToggle.classList.remove("is-switching");
    void themeToggle.offsetWidth;
    themeToggle.classList.add("is-switching");
  });

  /* ---------------------------------------------------------
     1B. AUTOMATIC ACTIVE PAGE INDICATOR (NAVBAR, DRAWER & FOOTER)
     --------------------------------------------------------- */
  const currentFile = (() => {
    const seg = window.location.pathname.split("/").filter(Boolean).pop() || "index.html";
    return seg.includes(".") ? seg.toLowerCase() : (seg === "interactup" ? "index.html" : `${seg.toLowerCase()}.html`);
  })();

  document.querySelectorAll(".nav-links a, .drawer-link, .footer-links a").forEach((link) => {
    const href = (link.getAttribute("href") || "").split("#")[0].toLowerCase();
    if (!href) return;
    const isMatch = href === currentFile || (currentFile === "index.html" && (href === "" || href === "index.html"));
    if (isMatch) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else {
      link.classList.remove("active");
      link.removeAttribute("aria-current");
    }
  });

  /* ---------------------------------------------------------
     2. HERO COUNT-UP STATS (TRIGGERED ON ENTRANCE COMPLETE)
     --------------------------------------------------------- */
  let countersStarted = false;
  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || "";
    const duration = reducedMotion ? 10 : 1300;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(target * eased).toLocaleString("en-IN") + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const runHeroCounters = () => {
    if (countersStarted) return;
    countersStarted = true;
    document.querySelectorAll(".count-up").forEach(animateCounter);
  };

  /* ---------------------------------------------------------
     3. UNIQUE SIGNATURE ENTRANCE OVERLAY
     --------------------------------------------------------- */
  const entranceOverlay = document.getElementById("entranceOverlay");
  const entranceProgressFill = document.getElementById("entranceProgressFill");
  const entrancePercent = document.getElementById("entrancePercent");
  const skipEntranceBtn = document.getElementById("skipEntranceBtn");

  let entranceFinished = false;
  let entranceRaf = null;

  const finishEntrance = (instant = false) => {
    if (entranceFinished) return;
    entranceFinished = true;
    if (entranceRaf) cancelAnimationFrame(entranceRaf);

    if (entranceProgressFill) entranceProgressFill.style.width = "100%";
    if (entrancePercent) entrancePercent.textContent = "100%";

    body.classList.remove("is-locking-scroll");
    body.classList.add("is-entered");
    runHeroCounters();

    if (!entranceOverlay) return;

    if (instant || reducedMotion) {
      entranceOverlay.classList.add("is-done");
      return;
    }

    entranceOverlay.classList.add("is-leaving");
    window.setTimeout(() => {
      entranceOverlay.classList.add("is-done");
    }, 1150);
  };

  if (!entranceOverlay || reducedMotion) {
    finishEntrance(true);
  } else {
    body.classList.add("is-locking-scroll");
    const duration = 1850;
    const startTime = performance.now();

    const tickEntrance = (now) => {
      if (entranceFinished) return;
      const elapsed = now - startTime;
      const raw = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - raw, 2.5);
      const pct = Math.round(eased * 100);

      if (entranceProgressFill) entranceProgressFill.style.width = `${pct}%`;
      if (entrancePercent) entrancePercent.textContent = `${pct}%`;

      if (raw < 1) {
        entranceRaf = requestAnimationFrame(tickEntrance);
      } else {
        window.setTimeout(() => finishEntrance(false), 180);
      }
    };

    entranceRaf = requestAnimationFrame(tickEntrance);
    skipEntranceBtn?.addEventListener("click", () => finishEntrance(false));
    window.setTimeout(() => finishEntrance(false), 2900);
  }

  /* ---------------------------------------------------------
     4. INTERACTIVE CHAT-THEMED LIVING BACKGROUND CANVAS
     --------------------------------------------------------- */
  const bgCanvas = document.getElementById("bgCanvas");
  if (bgCanvas && !reducedMotion) {
    const ctx = bgCanvas.getContext("2d");
    const pointer = { x: -9999, y: -9999, active: false };
    let width = 0;
    let height = 0;
    let nodes = [];
    let chatBubbles = [];
    let petals = [];
    let animId = null;

    const createScene = () => {
      const nodeCount = Math.min(34, Math.max(16, Math.floor((width * height) / 38000)));
      nodes = Array.from({ length: nodeCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -0.1 - Math.random() * 0.24,
        r: 1.4 + Math.random() * 2,
        alpha: 0.18 + Math.random() * 0.35,
        tone: i % 3
      }));

      const bubbleCount = Math.min(14, Math.max(7, Math.floor(width / 115)));
      const variants = ["typing", "lines", "voice"];
      chatBubbles = Array.from({ length: bubbleCount }, (_, i) => {
        const w = 44 + Math.random() * 44;
        const h = 24 + Math.random() * 14;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          w,
          h,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -0.18 - Math.random() * 0.26,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.008 + Math.random() * 0.008,
          tailRight: i % 2 === 1,
          variant: variants[i % variants.length],
          tone: i % 3,
          alpha: 0.16 + Math.random() * 0.16
        };
      });

      const petalCount = Math.min(30, Math.max(14, Math.floor(width / 52)));
      petals = Array.from({ length: petalCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 7.5 + Math.random() * 7.5,
        vy: 0.45 + Math.random() * 0.65,
        vx: (Math.random() - 0.35) * 0.35,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.022,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.014 + Math.random() * 0.012,
        flutterPhase: Math.random() * Math.PI * 2,
        flutterSpeed: 0.025 + Math.random() * 0.02,
        tone: i % 4,
        alpha: 0.38 + Math.random() * 0.32
      }));
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      bgCanvas.width = Math.floor(width * dpr);
      bgCanvas.height = Math.floor(height * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createScene();
    };

    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("mousemove", (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener("mouseleave", () => {
      pointer.active = false;
    }, { passive: true });

    const getPalette = () => {
      const isLight = html.getAttribute("data-theme") === "light";
      if (isLight) {
        return {
          dots: ["107, 62, 38", "156, 107, 67", "198, 156, 114"],
          bubbleFill: ["255, 253, 249", "245, 232, 217", "232, 206, 179"],
          bubbleStroke: ["135, 88, 56", "166, 117, 75", "107, 62, 38"],
          petalColors: [
            ["248, 234, 218", "215, 184, 153"],
            ["236, 204, 174", "184, 134, 92"],
            ["255, 249, 242", "226, 196, 166"],
            ["218, 176, 139", "146, 98, 62"]
          ],
          petalVein: "135, 88, 56",
          line: "156, 107, 67",
          maxLineAlpha: 0.14
        };
      }
      return {
        dots: ["217, 155, 102", "239, 200, 154", "176, 116, 73"],
        bubbleFill: ["36, 22, 14", "46, 29, 19", "28, 17, 11"],
        bubbleStroke: ["217, 155, 102", "239, 200, 154", "198, 134, 82"],
        petalColors: [
          ["246, 218, 188", "217, 155, 102"],
          ["232, 186, 142", "168, 107, 62"],
          ["251, 240, 228", "214, 174, 134"],
          ["212, 152, 104", "140, 86, 48"]
        ],
        petalVein: "251, 240, 228",
        line: "217, 155, 102",
        maxLineAlpha: 0.14
      };
    };

    const drawPetal = (pt, palette) => {
      const s = pt.size;
      const flutterScale = 0.42 + 0.58 * Math.abs(Math.cos(pt.flutterPhase));
      const [cTop, cBot] = palette.petalColors[pt.tone];

      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.scale(1, flutterScale);

      const grad = ctx.createLinearGradient(0, -s, 0, s);
      grad.addColorStop(0, `rgba(${cTop}, ${pt.alpha})`);
      grad.addColorStop(1, `rgba(${cBot}, ${(pt.alpha * 0.92).toFixed(3)})`);

      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.92, -s * 0.55, s * 0.85, s * 0.65, 0, s);
      ctx.bezierCurveTo(-s * 0.85, s * 0.65, -s * 0.92, -s * 0.55, 0, -s);
      ctx.closePath();

      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = `rgba(${palette.petalVein}, ${(pt.alpha * 0.35).toFixed(3)})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Delicate central petal vein
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.65);
      ctx.quadraticCurveTo(s * 0.1, 0, 0, s * 0.72);
      ctx.stroke();

      ctx.restore();
    };

    const drawRoundedBubble = (b, time, palette) => {
      const x = b.x;
      const y = b.y;
      const w = b.w;
      const h = b.h;
      const r = Math.min(11, h * 0.45);
      const fillRgb = palette.bubbleFill[b.tone];
      const strokeRgb = palette.bubbleStroke[b.tone];

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);

      if (b.tailRight) {
        ctx.lineTo(x + w - 8, y + h);
        ctx.lineTo(x + w - 3, y + h + 6);
        ctx.lineTo(x + w - 16, y + h);
        ctx.lineTo(x + r, y + h);
      } else {
        ctx.lineTo(x + 16, y + h);
        ctx.lineTo(x + 3, y + h + 6);
        ctx.lineTo(x + 8, y + h);
        ctx.lineTo(x + r, y + h);
      }

      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();

      ctx.fillStyle = `rgba(${fillRgb}, ${(b.alpha * 1.35).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${strokeRgb}, ${(b.alpha * 1.45).toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Inner chat motif (typing dots, message lines, or voice bars)
      const cx = x + w / 2;
      const cy = y + h / 2;
      if (b.variant === "typing") {
        for (let k = -1; k <= 1; k++) {
          const bounce = Math.sin(time * 0.005 + k * 0.9 + b.swayPhase) * 2.2;
          ctx.beginPath();
          ctx.arc(cx + k * 8, cy + bounce, 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${strokeRgb}, ${(b.alpha * 2.1).toFixed(3)})`;
          ctx.fill();
        }
      } else if (b.variant === "lines") {
        ctx.strokeStyle = `rgba(${strokeRgb}, ${(b.alpha * 1.75).toFixed(3)})`;
        ctx.lineCap = "round";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 11, cy - 3.5);
        ctx.lineTo(x + w - 11, cy - 3.5);
        ctx.moveTo(x + 11, cy + 3.5);
        ctx.lineTo(x + w * 0.62, cy + 3.5);
        ctx.stroke();
      } else {
        ctx.strokeStyle = `rgba(${strokeRgb}, ${(b.alpha * 1.85).toFixed(3)})`;
        ctx.lineCap = "round";
        ctx.lineWidth = 2;
        for (let k = -2; k <= 2; k++) {
          const barH = 3.5 + Math.abs(Math.sin(time * 0.006 + k * 0.8 + b.swayPhase)) * 6.5;
          ctx.beginPath();
          ctx.moveTo(cx + k * 5.5, cy - barH);
          ctx.lineTo(cx + k * 5.5, cy + barH);
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const drawBg = (time = 0) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      const palette = getPalette();

      // 1. Subtle connection nodes
      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        p.x += p.vx;
        p.y += p.vy;

        if (pointer.active) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            const pull = (1 - dist / 140) * 0.012;
            p.x += dx * pull;
            p.y += dy * pull;
          }
        }

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${palette.dots[p.tone]}, ${p.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const q = nodes[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 130) {
            const lineAlpha = (1 - dist / 130) * palette.maxLineAlpha;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${palette.line}, ${lineAlpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // 2. Floating chat bubbles & curved reply arcs
      for (let i = 0; i < chatBubbles.length; i++) {
        const b = chatBubbles[i];
        b.swayPhase += b.swaySpeed;
        b.x += b.vx + Math.sin(b.swayPhase) * 0.16;
        b.y += b.vy;

        if (pointer.active) {
          const bx = b.x + b.w / 2;
          const by = b.y + b.h / 2;
          const dx = bx - pointer.x;
          const dy = by - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 160 && dist > 1) {
            const push = (1 - dist / 160) * 0.65;
            b.x += (dx / dist) * push;
            b.y += (dy / dist) * push;
          }
        }

        if (b.x < -b.w - 20) b.x = width + 20;
        if (b.x > width + 20) b.x = -b.w - 20;
        if (b.y < -b.h - 20) b.y = height + 20;
        if (b.y > height + 20) b.y = -b.h - 20;

        for (let j = i + 1; j < chatBubbles.length; j++) {
          const other = chatBubbles[j];
          const dist = Math.hypot(
            (b.x + b.w / 2) - (other.x + other.w / 2),
            (b.y + b.h / 2) - (other.y + other.h / 2)
          );
          if (dist < 220) {
            const arcAlpha = (1 - dist / 220) * (palette.maxLineAlpha * 1.15);
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            const mx = (b.x + b.w / 2 + other.x + other.w / 2) / 2;
            const my = (b.y + b.h / 2 + other.y + other.h / 2) / 2 - 22;
            ctx.moveTo(b.x + b.w / 2, b.y + b.h / 2);
            ctx.quadraticCurveTo(mx, my, other.x + other.w / 2, other.y + other.h / 2);
            ctx.strokeStyle = `rgba(${palette.line}, ${arcAlpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
          }
        }

        drawRoundedBubble(b, time, palette);
      }

      // 3. Falling fluttering flower petals
      for (let i = 0; i < petals.length; i++) {
        const pt = petals[i];
        pt.swayPhase += pt.swaySpeed;
        pt.flutterPhase += pt.flutterSpeed;
        pt.rot += pt.rotSpeed;
        pt.x += pt.vx + Math.sin(pt.swayPhase) * 0.48;
        pt.y += pt.vy;

        if (pointer.active) {
          const dx = pt.x - pointer.x;
          const dy = pt.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 1) {
            const breeze = (1 - dist / 130) * 1.1;
            pt.x += (dx / dist) * breeze;
            pt.y += (dy / dist) * breeze * 0.35;
          }
        }

        if (pt.y > height + 24) {
          pt.y = -20;
          pt.x = Math.random() * width;
        }
        if (pt.x < -24) pt.x = width + 20;
        if (pt.x > width + 24) pt.x = -20;

        drawPetal(pt, palette);
      }

      animId = requestAnimationFrame(drawBg);
    };

    resizeCanvas();
    animId = requestAnimationFrame(drawBg);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && animId) {
        cancelAnimationFrame(animId);
        animId = null;
      } else if (!document.hidden && !animId) {
        animId = requestAnimationFrame(drawBg);
      }
    });
  }

  /* ---------------------------------------------------------
     5. MOBILE MENU DRAWER
     --------------------------------------------------------- */
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  const closeDrawer = () => {
    menuToggle?.classList.remove("active");
    mobileDrawer?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    mobileDrawer?.setAttribute("aria-hidden", "true");
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = mobileDrawer.classList.toggle("open");
    menuToggle.classList.toggle("active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
  });

  document.querySelectorAll(".drawer-link, .drawer-cta").forEach((link) => {
    link.addEventListener("click", closeDrawer);
  });

  /* ---------------------------------------------------------
     6. SCROLL PROGRESS, PARALLAX ORBS, CHAPTER RAIL & REVEAL
     --------------------------------------------------------- */
  const scrollProgress = document.getElementById("scrollProgress");
  const navbar = document.getElementById("navbar");
  const backToTopBtn = document.getElementById("backToTopBtn");
  const chapterDots = document.querySelectorAll(".chapter-dot");
  const navLinks = document.querySelectorAll(".nav-links a");
  const orbs = document.querySelectorAll(".orb");
  const trackedSections = ["top", "pillars", "experience-hub", "conversations", "initiatives", "journey", "immersion", "portal", "faq"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let scrollTicking = false;
  const updateOnScroll = () => {
    scrollTicking = false;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) scrollProgress.style.width = `${pct}%`;
    if (navbar) navbar.classList.toggle("is-scrolled", scrollTop > 24);
    if (backToTopBtn) backToTopBtn.classList.toggle("is-visible", scrollTop > 520);

    if (!reducedMotion) {
      orbs.forEach((orb, idx) => {
        const speed = (idx % 2 === 0 ? 1 : -1) * (0.04 + idx * 0.015);
        orb.style.setProperty("--py", `${Math.round(scrollTop * speed)}px`);
      });
    }

    let currentId = "top";
    const probe = scrollTop + window.innerHeight * 0.36;
    trackedSections.forEach((sec) => {
      if (sec.offsetTop <= probe) currentId = sec.id;
    });

    chapterDots.forEach((dot) => {
      dot.classList.toggle("active", dot.dataset.section === currentId);
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("active", href === `#${currentId}`);
    });
  };

  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateOnScroll);
    }
  }, { passive: true });
  updateOnScroll();

  backToTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px 40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------------------------------------------------------
     7. SPOTLIGHT MOUSE-TRACKING GLOW & 3D TILT ON CARDS
     --------------------------------------------------------- */
  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);

      if (supportsHover && !reducedMotion && card.classList.contains("tilt-card")) {
        const px = (x / rect.width - 0.5) * 2;
        const py = (y / rect.height - 0.5) * 2;
        card.classList.add("is-tilting");
        card.style.transform = `perspective(900px) rotateX(${(-py * 3.5).toFixed(2)}deg) rotateY(${(px * 4).toFixed(2)}deg) translateY(-4px)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      if (card.classList.contains("tilt-card")) {
        card.classList.remove("is-tilting");
        card.style.transform = "";
      }
    });
  });

  /* ---------------------------------------------------------
     7B. MAGNETIC CURSOR HOVER PHYSICS
     --------------------------------------------------------- */
  const magneticSelector = ".magnetic, .btn, .icon-btn, .filter-pill, .hub-tab, .nav-links a, .footer-links a, .back-to-top, .channel-btn, .journey-step, .quick-reply-chip";

  const bindMagneticElement = (el) => {
    if (!supportsHover || reducedMotion || el.dataset.magneticBound === "1") return;
    el.dataset.magneticBound = "1";

    const strength = Number(el.dataset.strength || (el.matches(".nav-links a, .footer-links a") ? 0.35 : 0.28));
    const maxShift = el.matches(".nav-links a, .footer-links a") ? 7 : 11;

    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      const dx = Math.max(-maxShift, Math.min(maxShift, relX * strength));
      const dy = Math.max(-maxShift, Math.min(maxShift, relY * strength));

      el.classList.add("is-magnetized");
      el.style.setProperty("--mag-x", `${dx.toFixed(2)}px`);
      el.style.setProperty("--mag-y", `${dy.toFixed(2)}px`);
    });

    el.addEventListener("mouseleave", () => {
      el.classList.remove("is-magnetized");
      el.style.setProperty("--mag-x", "0px");
      el.style.setProperty("--mag-y", "0px");
    });
  };

  if (supportsHover && !reducedMotion) {
    document.querySelectorAll(magneticSelector).forEach(bindMagneticElement);
    const magObserver = new MutationObserver((mutations) => {
      mutations.forEach((m) => {
        m.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          if (node.matches?.(magneticSelector)) bindMagneticElement(node);
          node.querySelectorAll?.(magneticSelector).forEach(bindMagneticElement);
        });
      });
    });
    magObserver.observe(body, { childList: true, subtree: true });
  }

  /* ---------------------------------------------------------
     7C. PROXIMITY MAGNETIC CARDS (PULLS TOWARD NEARBY ARROW)
     --------------------------------------------------------- */
  const magneticCardSelector =
    ".pillar-card, .init-card, .portal-card, .benefit-card, .voice-card, .imm-chip, .immersion-calc, .deck-card";

  if (supportsHover && !reducedMotion) {
    const cardStates = new Map();
    const pointerPos = { x: -9999, y: -9999, active: false };
    const PROXIMITY_RADIUS = 110;
    let cardRafId = null;

    const registerCards = () => {
      document.querySelectorAll(magneticCardSelector).forEach((card) => {
        if (!cardStates.has(card)) {
          cardStates.set(card, { x: 0, y: 0 });
        }
      });
    };
    registerCards();

    const stepMagneticCards = () => {
      let anyMoving = false;
      const vh = window.innerHeight;

      cardStates.forEach((state, card) => {
        if (card.classList.contains("is-hidden")) return;
        const rect = card.getBoundingClientRect();
        if (rect.bottom < -PROXIMITY_RADIUS || rect.top > vh + PROXIMITY_RADIUS) {
          if (Math.abs(state.x) > 0.05 || Math.abs(state.y) > 0.05) {
            state.x *= 0.8;
            state.y *= 0.8;
            card.style.setProperty("--card-mag-x", `${state.x.toFixed(2)}px`);
            card.style.setProperty("--card-mag-y", `${state.y.toFixed(2)}px`);
            anyMoving = true;
          }
          return;
        }

        let targetX = 0;
        let targetY = 0;
        let near = false;

        if (pointerPos.active) {
          const dxEdge = Math.max(rect.left - pointerPos.x, 0, pointerPos.x - rect.right);
          const dyEdge = Math.max(rect.top - pointerPos.y, 0, pointerPos.y - rect.bottom);
          const edgeDist = Math.hypot(dxEdge, dyEdge);

          if (edgeDist < PROXIMITY_RADIUS) {
            near = true;
            const influence = Math.pow(1 - edgeDist / PROXIMITY_RADIUS, 1.25);
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const rawX = ((pointerPos.x - cx) / Math.max(rect.width / 2, 1)) * 13 * influence;
            const rawY = ((pointerPos.y - cy) / Math.max(rect.height / 2, 1)) * 11 * influence;
            targetX = Math.max(-14, Math.min(14, rawX));
            targetY = Math.max(-12, Math.min(12, rawY));

            card.style.setProperty("--mx", `${(pointerPos.x - rect.left).toFixed(1)}px`);
            card.style.setProperty("--my", `${(pointerPos.y - rect.top).toFixed(1)}px`);
          }
        }

        card.classList.toggle("is-near-pointer", near);

        state.x += (targetX - state.x) * 0.14;
        state.y += (targetY - state.y) * 0.14;

        if (Math.abs(state.x) > 0.04 || Math.abs(state.y) > 0.04 || Math.abs(targetX) > 0.04 || Math.abs(targetY) > 0.04) {
          card.style.setProperty("--card-mag-x", `${state.x.toFixed(2)}px`);
          card.style.setProperty("--card-mag-y", `${state.y.toFixed(2)}px`);
          anyMoving = true;
        } else if (state.x !== 0 || state.y !== 0) {
          state.x = 0;
          state.y = 0;
          card.style.setProperty("--card-mag-x", "0px");
          card.style.setProperty("--card-mag-y", "0px");
        }
      });

      if (anyMoving || pointerPos.active) {
        cardRafId = requestAnimationFrame(stepMagneticCards);
      } else {
        cardRafId = null;
      }
    };

    window.addEventListener("mousemove", (e) => {
      pointerPos.x = e.clientX;
      pointerPos.y = e.clientY;
      pointerPos.active = true;
      if (!cardRafId) cardRafId = requestAnimationFrame(stepMagneticCards);
    }, { passive: true });

    window.addEventListener("mouseleave", () => {
      pointerPos.active = false;
      if (!cardRafId) cardRafId = requestAnimationFrame(stepMagneticCards);
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     7D. CUSTOM CONTEXT-AWARE ANIMATED CURSOR (ARROW + SECTION DESC)
     --------------------------------------------------------- */
  const customCursor = document.getElementById("customCursor");
  const cursorCore = document.getElementById("cursorCore");
  const cursorLabel = document.getElementById("cursorLabel");

  if (customCursor && cursorCore && cursorLabel && supportsHover && !reducedMotion) {
    body.classList.add("has-custom-cursor");

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const labelPos = { x: mouse.x, y: mouse.y };
    let cursorVisible = false;

    const getCursorInfo = (target) => {
      if (!target || target === document || target === html) return { label: "", mode: "" };

      const sectionEl = target.closest("section[data-section-desc]");
      const sectionDesc = sectionEl?.dataset.sectionDesc || "";

      if (target.closest('input[type="text"], textarea')) {
        return { label: "Type Message", mode: "hover" };
      }
      if (target.closest('input[type="range"]')) {
        return { label: "Drag Value", mode: "hover" };
      }

      const explicit = target.closest("[data-cursor]");
      if (explicit) {
        return { label: explicit.dataset.cursor || sectionDesc, mode: "hover" };
      }

      if (target.closest("#themeToggle")) return { label: "Switch Theme", mode: "hover" };
      if (target.closest("#skipEntranceBtn")) return { label: "Skip Intro", mode: "hover" };
      if (target.closest("#backToTopBtn")) return { label: "Back to Top", mode: "hover" };

      const navLink = target.closest(".nav-links a");
      if (navLink) return { label: `Page: ${navLink.textContent.trim()}`, mode: "hover" };

      const chapterDot = target.closest(".chapter-dot");
      if (chapterDot) {
        const span = chapterDot.querySelector("span");
        return { label: span ? `Section: ${span.textContent.trim()}` : "Jump", mode: "hover" };
      }

      const btn = target.closest(".btn");
      if (btn) {
        const txt = btn.textContent.replace(/\s+/g, " ").trim();
        return { label: txt.length <= 24 ? txt : (sectionDesc || "Open Action"), mode: "hover" };
      }

      if (target.closest("a")) return { label: sectionDesc || "Open Link ↗", mode: "hover" };
      if (target.closest("button")) return { label: sectionDesc || "Select", mode: "hover" };
      if (target.closest(".spotlight-card, .sub-card")) return { label: sectionDesc, mode: "card" };

      return { label: "", mode: "" };
    };

    const updateCursorContext = (target) => {
      const info = getCursorInfo(target);
      if (info.label) {
        cursorLabel.textContent = info.label;
        customCursor.classList.add("has-label");
      } else {
        customCursor.classList.remove("has-label");
      }
      customCursor.classList.toggle("is-hovering", info.mode === "hover" || info.mode === "card");
      customCursor.classList.toggle("is-card-hover", info.mode === "card");
    };

    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!cursorVisible) {
        cursorVisible = true;
        labelPos.x = mouse.x;
        labelPos.y = mouse.y;
        customCursor.classList.add("is-visible");
      }
      updateCursorContext(e.target);
    }, { passive: true });

    window.addEventListener("mousedown", () => customCursor.classList.add("is-clicking"));
    window.addEventListener("mouseup", () => customCursor.classList.remove("is-clicking"));

    document.addEventListener("mouseleave", () => {
      cursorVisible = false;
      customCursor.classList.remove("is-visible", "has-label", "is-hovering", "is-card-hover");
    });

    const renderCursor = () => {
      labelPos.x += (mouse.x - labelPos.x) * 0.16;
      labelPos.y += (mouse.y - labelPos.y) * 0.16;

      cursorCore.style.translate = `${mouse.x}px ${mouse.y}px`;

      const labelW = cursorLabel.offsetWidth || 160;
      const offsetX = mouse.x + labelW + 26 > window.innerWidth ? -(labelW + 14) : 20;
      const offsetY = mouse.y > window.innerHeight - 64 ? -38 : 20;
      cursorLabel.style.translate = `${(labelPos.x + offsetX).toFixed(2)}px ${(labelPos.y + offsetY).toFixed(2)}px`;

      requestAnimationFrame(renderCursor);
    };

    requestAnimationFrame(renderCursor);
  }

  /* ---------------------------------------------------------
     8. HERO SHOWCASE DECK AUTO-ROTATION
     --------------------------------------------------------- */
  const slides = document.querySelectorAll(".deck-slide");
  const dots = document.querySelectorAll(".deck-dot");
  let currentSlide = 0;

  const showSlide = (idx) => {
    slides.forEach((s, i) => s.classList.toggle("active", i === idx));
    dots.forEach((d, i) => d.classList.toggle("active", i === idx));
    currentSlide = idx;
  };

  dots.forEach((dot) => {
    dot.addEventListener("click", () => showSlide(Number(dot.dataset.slide)));
  });

  let deckTimer = setInterval(() => showSlide((currentSlide + 1) % slides.length), 4800);
  const deckCard = document.querySelector(".deck-card");
  deckCard?.addEventListener("mouseenter", () => clearInterval(deckTimer));
  deckCard?.addEventListener("mouseleave", () => {
    deckTimer = setInterval(() => showSlide((currentSlide + 1) % slides.length), 4800);
  });

  /* ---------------------------------------------------------
     9. INTERACTIVE HUB TABS
     --------------------------------------------------------- */
  const hubTabs = document.querySelectorAll(".hub-tab");
  const hubPanels = document.querySelectorAll(".hub-panel");

  hubTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = `tab-${tab.dataset.tab}`;
      hubTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      hubPanels.forEach((p) => p.classList.toggle("active", p.id === targetId));
    });
  });

  /* ---------------------------------------------------------
     10. 30-SECOND SPEAKER BOOTH
     --------------------------------------------------------- */
  const topics = [
    "Why networking fails when you only talk about achievements—and what works instead.",
    "Should college grades still matter in an AI-first hiring market?",
    "Describe a moment you felt out of place and how you turned it into growth.",
    "Is remote work making Gen-Z less confident in live rooms?",
    "Pitch your dream community initiative in 30 seconds without buzzwords."
  ];

  const boothStage = document.getElementById("boothStage");
  const boothTopic = document.getElementById("boothTopic");
  const boothTimerEl = document.getElementById("boothTimer");
  const timerRing = document.getElementById("timerRing");
  const waveBars = document.querySelectorAll("#waveform span");
  const boothStartBtn = document.getElementById("boothStartBtn");
  const boothResetBtn = document.getElementById("boothResetBtn");
  const boothResult = document.getElementById("boothResult");

  const RING_LEN = 326.7;
  let boothInterval = null;
  let waveInterval = null;
  let timeLeft = 30;

  const stopBoothIntervals = () => {
    clearInterval(boothInterval);
    clearInterval(waveInterval);
    boothStage?.classList.remove("is-running");
    waveBars.forEach((bar) => (bar.style.height = "8px"));
  };

  const finishBooth = () => {
    stopBoothIntervals();
    if (boothStartBtn) boothStartBtn.disabled = false;
    if (boothResetBtn) boothResetBtn.hidden = false;
    if (boothResult) {
      const clarity = Math.floor(84 + Math.random() * 12);
      const wpm = Math.floor(125 + Math.random() * 25);
      boothResult.hidden = false;
      boothResult.innerHTML = `
        <strong>Diagnostic Complete!</strong><br/>
        Estimated Fluency Score: <strong>${clarity}%</strong> • Target Pace: <strong>${wpm} WPM</strong><br/>
        Ready to sharpen this live? Join Mrs. Shweta Shukla’s weekly 4-person coaching batch!
      `;
    }
  };

  boothStartBtn?.addEventListener("click", () => {
    stopBoothIntervals();
    timeLeft = 30;
    boothStartBtn.disabled = true;
    boothResetBtn.hidden = true;
    boothResult.hidden = true;
    boothStage?.classList.add("is-running");

    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    if (boothTopic) boothTopic.textContent = randomTopic;
    if (boothTimerEl) boothTimerEl.textContent = "30s";
    if (timerRing) timerRing.style.strokeDashoffset = "0";

    waveInterval = setInterval(() => {
      waveBars.forEach((bar) => {
        bar.style.height = `${Math.floor(8 + Math.random() * 26)}px`;
      });
    }, 110);

    boothInterval = setInterval(() => {
      timeLeft -= 1;
      if (boothTimerEl) boothTimerEl.textContent = `${timeLeft}s`;
      if (timerRing) {
        const offset = RING_LEN * ((30 - timeLeft) / 30);
        timerRing.style.strokeDashoffset = String(offset);
      }
      if (timeLeft <= 0) finishBooth();
    }, 1000);
  });

  boothResetBtn?.addEventListener("click", () => {
    stopBoothIntervals();
    timeLeft = 30;
    if (boothTimerEl) boothTimerEl.textContent = "30s";
    if (timerRing) timerRing.style.strokeDashoffset = "0";
    if (boothTopic) boothTopic.textContent = 'Press "Start 30s Challenge" to generate your topic...';
    boothResult.hidden = true;
    boothResetBtn.hidden = true;
    boothStartBtn.disabled = false;
  });

  /* ---------------------------------------------------------
     11. CIRCLE MATCHMAKER (3-STEP INTERACTIVE RECOMMENDER)
     --------------------------------------------------------- */
  const questions = [
    {
      q: "1. What is your current profile?",
      options: [
        { label: "College / University Student", key: "student" },
        { label: "MBA Student, CA, or Finance Professional", key: "mba" },
        { label: "Early Stage Founder or Entrepreneur", key: "founder" },
        { label: "Corporate Working Professional", key: "corp" },
        { label: "Creative Writer, Actor, or Artist", key: "creative" }
      ]
    },
    {
      q: "2. What is your #1 goal right now?",
      options: [
        { label: "Overcome stage fear & speak fluently", key: "speaking" },
        { label: "Find a safe wellness & friendship circle", key: "wellness" },
        { label: "Build startups, casing & hard skills", key: "skills" },
        { label: "Expand referrals & city meetups", key: "network" }
      ]
    },
    {
      q: "3. Which format excites you most?",
      options: [
        { label: "4-person guided weekly coaching", key: "coaching" },
        { label: "10–12 peer emotional wellness mixers", key: "circle" },
        { label: "Debates, theatre & mock press battles", key: "stage" },
        { label: "Focused peer syndicates & city chapters", key: "chapter" }
      ]
    }
  ];

  const recommendations = {
    speaking: {
      title: "Certified Fluency Coaching",
      desc: "Weekly 4-person small-group coaching with Mrs. Shweta Shukla to permanently eliminate stage anxiety.",
      url: "https://forms.gle/SZy3e6jAoV2F4b1NA"
    },
    wellness: {
      title: "Connect Circle Wellness Mixer",
      desc: "Curated 10–12 peer emotional support circles where strangers become genuine lifelong friends.",
      url: "https://forms.gle/EJ5njy2RpcLyCZdo7"
    },
    founder: {
      title: "Blueprint Syndicate Partners",
      desc: "Co-create business blueprints and partner with student builders on live startup initiatives.",
      url: "https://forms.gle/HYiU5XBBmQqhFTzx6"
    },
    mba: {
      title: "Professionals Group (MBA / CA)",
      desc: "Join local MBA & CA city networking meetups and collaborative casing circles.",
      url: "https://forms.gle/VrsZXdP883nYTSEh6"
    },
    corp: {
      title: "Professionals Group (Non-MBA)",
      desc: "Unlock local corporate chapters, organic referrals, and cross-industry peer alliances.",
      url: "https://forms.gle/LbWEk6DzjZNLBHP2A"
    },
    creative: {
      title: "Weirdo Theatre Collective",
      desc: "Script-reading, improv, and live acting meetups built for expressive creators.",
      url: "https://forms.gle/PW6s6u4vn4RMKpxs8"
    },
    skills: {
      title: "Mind Nutrients Peer Network",
      desc: "Invite-only weekly hard-skills micro-sharing and case problem-solving community.",
      url: "https://forms.gle/HPDf9FKAobU9k91t7"
    }
  };

  let matchStep = 0;
  let matchChoices = {};
  const matchProgress = document.getElementById("matchProgress");
  const matchStepLabel = document.getElementById("matchStepLabel");
  const matchQuestionArea = document.getElementById("matchQuestionArea");
  const matchResultArea = document.getElementById("matchResultArea");

  const renderMatchStep = () => {
    if (!matchQuestionArea || !matchResultArea) return;
    if (matchStep >= questions.length) {
      const key =
        recommendations[matchChoices[1]]
          ? matchChoices[1]
          : recommendations[matchChoices[0]]
          ? matchChoices[0]
          : "speaking";
      const rec = recommendations[key];
      matchQuestionArea.hidden = true;
      matchResultArea.hidden = false;
      matchStepLabel.textContent = "Your Ideal Circle Match";
      matchProgress.style.width = "100%";
      matchResultArea.innerHTML = `
        <div class="match-result-card">
          <span class="slide-tag tag-mint">Recommended For You</span>
          <h3 style="margin-top:0.75rem">${rec.title}</h3>
          <p>${rec.desc}</p>
          <div style="display:flex;gap:0.75rem;flex-wrap:wrap">
            <a href="${rec.url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Apply / Join Now ↗</a>
            <button type="button" class="btn btn-glass" id="retakeMatchBtn">Retake Matchmaker</button>
          </div>
        </div>
      `;
      document.getElementById("retakeMatchBtn")?.addEventListener("click", () => {
        matchStep = 0;
        matchChoices = {};
        matchResultArea.hidden = true;
        matchQuestionArea.hidden = false;
        renderMatchStep();
      });
      return;
    }

    const current = questions[matchStep];
    matchStepLabel.textContent = `Step ${matchStep + 1} of ${questions.length}`;
    matchProgress.style.width = `${((matchStep + 1) / questions.length) * 100}%`;
    matchQuestionArea.innerHTML = `
      <h3>${current.q}</h3>
      <div class="match-options">
        ${current.options
          .map((opt, idx) => `<button type="button" class="match-option" style="--opt-i:${idx}" data-key="${opt.key}">${opt.label}</button>`)
          .join("")}
      </div>
    `;
    matchQuestionArea.querySelectorAll(".match-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        matchChoices[matchStep] = btn.dataset.key;
        matchStep += 1;
        renderMatchStep();
      });
    });
  };
  renderMatchStep();

  /* ---------------------------------------------------------
     12. STREAK ARENA SIMULATOR
     --------------------------------------------------------- */
  const ranks = [
    "Newcomer",
    "Bronze Medal Level 2",
    "Bronze Medal Level 1",
    "Silver Medal Level 2",
    "Silver Medal Level 1",
    "Gold Medal Level 2",
    "Gold Medal Level 1 (Max)"
  ];

  let rankIndex = 0;
  let winStreak = 0;
  const ladderSteps = document.querySelectorAll(".ladder-step");
  const streakRankText = document.getElementById("streakRankText");
  const streakCountText = document.getElementById("streakCountText");
  const streakLog = document.getElementById("streakLog");

  const renderStreak = (message, celebrate = false) => {
    ladderSteps.forEach((step) => {
      const lvl = Number(step.dataset.level);
      const isActive = lvl === rankIndex;
      step.classList.toggle("active", isActive);
      step.classList.toggle("unlocked", lvl < rankIndex);
      step.classList.remove("is-celebrating");
      if (celebrate && isActive) {
        void step.offsetWidth;
        step.classList.add("is-celebrating");
      }
    });
    if (streakRankText) streakRankText.textContent = ranks[rankIndex];
    if (streakCountText) streakCountText.textContent = String(winStreak);
    if (streakLog && message) streakLog.innerHTML = message;
  };

  document.getElementById("winMatchBtn")?.addEventListener("click", () => {
    winStreak += 1;
    if (rankIndex < ranks.length - 1) {
      rankIndex += 1;
      renderStreak(`🔥 Victory! Promoted to <strong>${ranks[rankIndex]}</strong> (Streak: ${winStreak}).`, true);
    } else {
      renderStreak(`👑 Unstoppable! Maintained <strong>Gold Medal Level 1</strong> (Streak: ${winStreak}).`, true);
    }
  });

  document.getElementById("loseMatchBtn")?.addEventListener("click", () => {
    winStreak = 0;
    renderStreak(`🛡️ Match lost — <strong>Rank Paused at ${ranks[rankIndex]}</strong>. Your progress is never reset!`);
  });

  document.getElementById("resetStreakBtn")?.addEventListener("click", () => {
    rankIndex = 0;
    winStreak = 0;
    renderStreak("Simulation reset. Click <strong>Win Match</strong> to climb toward Gold 1.");
  });
  renderStreak();

  /* ---------------------------------------------------------
     13. INITIATIVES FILTER BAR (SMOOTH STAGGERED ENTRANCE)
     --------------------------------------------------------- */
  const filterPills = document.querySelectorAll(".filter-pill");
  const initCards = document.querySelectorAll(".init-card");

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.dataset.filter;
      filterPills.forEach((p) => p.classList.toggle("active", p === pill));
      let visibleIdx = 0;
      initCards.forEach((card) => {
        const match = filter === "all" || card.dataset.cat === filter;
        card.classList.toggle("is-hidden", !match);
        card.classList.remove("is-filter-enter");
        if (match) {
          card.style.animationDelay = `${visibleIdx * 45}ms`;
          void card.offsetWidth;
          card.classList.add("is-filter-enter");
          visibleIdx += 1;
        }
      });
    });
  });

  /* ---------------------------------------------------------
     14. UNIVERSITY IMMERSION INVESTMENT CALCULATOR (ANIMATED ROLL)
     --------------------------------------------------------- */
  const daysRange = document.getElementById("daysRange");
  const studentsRange = document.getElementById("studentsRange");
  const daysValue = document.getElementById("daysValue");
  const studentsValue = document.getElementById("studentsValue");
  const calcTotal = document.getElementById("calcTotal");

  let displayedTotal = 360000;
  let calcAnimFrame = null;

  const updateImmersionCalc = (animate = true) => {
    const days = Number(daysRange?.value || 4);
    const students = Number(studentsRange?.value || 30);
    const targetTotal = days * students * 3000;

    if (daysValue) daysValue.textContent = `${days} Days`;
    if (studentsValue) studentsValue.textContent = `${students} Students`;

    if (!calcTotal) return;
    if (!animate || reducedMotion) {
      displayedTotal = targetTotal;
      calcTotal.textContent = `₹${targetTotal.toLocaleString("en-IN")}`;
      return;
    }

    if (calcAnimFrame) cancelAnimationFrame(calcAnimFrame);
    const startVal = displayedTotal;
    const startTime = performance.now();
    const duration = 260;

    const stepTotal = (now) => {
      const p = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      displayedTotal = Math.round(startVal + (targetTotal - startVal) * eased);
      calcTotal.textContent = `₹${displayedTotal.toLocaleString("en-IN")}`;
      if (p < 1) calcAnimFrame = requestAnimationFrame(stepTotal);
    };
    calcAnimFrame = requestAnimationFrame(stepTotal);
  };

  daysRange?.addEventListener("input", () => updateImmersionCalc(true));
  studentsRange?.addEventListener("input", () => updateImmersionCalc(true));
  updateImmersionCalc(false);

  /* ---------------------------------------------------------
     15. LIVE COMMUNITY CHAT LOUNGE
     --------------------------------------------------------- */
  const loungeChannels = {
    fluency: {
      title: "# fluency-batch",
      sub: "Mrs. Shweta Shukla’s 4-person certified speaking & pacing room",
      online: "38 speaking now",
      typing: "Aarav is typing a prompt reply...",
      botReply: {
        author: "Shweta Mentor Bot",
        initial: "S",
        role: "Coach Note",
        text: "Awesome! Our next 4-person fluency batch opens Thursday at 7 PM. Click Register Free in the portal to lock your seat."
      },
      messages: [
        { author: "Ananya V.", initial: "A", time: "2m ago", text: "Just finished my 30-second drill on AI hiring! Dropping my filler words down to zero felt unreal." },
        { author: "Mrs. Shweta S.", initial: "S", time: "1m ago", text: "Great pause control before your closing line, Ananya! Who wants the next spontaneous prompt?" },
        { author: "Kabir M.", initial: "K", time: "Just now", text: "Ready! Give me a tough business topic—trying to hit 135 WPM cleanly." }
      ]
    },
    wellness: {
      title: "# connect-circle",
      sub: "Curated 10–12 peer emotional wellness mixers & safe listening",
      online: "26 in circle",
      typing: "Meera is sharing a reflection...",
      botReply: {
        author: "Circle Host",
        initial: "M",
        role: "Wellness Lead",
        text: "We’d love to welcome you to Sunday’s 10-peer Connect Circle! Zero pressure to speak until you feel comfortable."
      },
      messages: [
        { author: "Rohan K.", initial: "R", time: "6m ago", text: "Honestly joined my first mixer feeling burnt out from placements—left with 4 genuine friends." },
        { author: "Meera D.", initial: "M", time: "3m ago", text: "That’s the magic of small 10-person rooms. Everyone actually listens instead of waiting to flex." }
      ]
    },
    debates: {
      title: "# mock-press-arena",
      sub: "High-energy weekend debate showcases & cross-examination battles",
      online: "54 debating live",
      typing: "Dev is drafting a cross-question...",
      botReply: {
        author: "Arena Moderator",
        initial: "D",
        role: "Debate Desk",
        text: "Topic locked for Saturday 8 PM! Remember: every round adds to your pause-safe Certificate Streak."
      },
      messages: [
        { author: "Dev S.", initial: "D", time: "4m ago", text: "Mock Press roleplay tonight: defending a failing EdTech launch in front of 6 student journalists!" },
        { author: "Tanya R.", initial: "T", time: "1m ago", text: "Cross-examination round was intense last week—best prep ever for MBA personal interviews." }
      ]
    },
    builders: {
      title: "# blueprint-syndicate",
      sub: "Startup blueprints, soft-skills casing squads & zero-ego referrals",
      online: "29 builders online",
      typing: "Ishaan is sharing a case deck...",
      botReply: {
        author: "Syndicate Desk",
        initial: "B",
        role: "Builders Hub",
        text: "Drop your idea or skills in the Blueprint Syndicate form—we match 3-person casing and founder squads every Friday."
      },
      messages: [
        { author: "Sneha I.", initial: "S", time: "8m ago", text: "Looking for 1 finance + 1 UI builder for this weekend’s Soft Skills Casing Challenge team of 3!" },
        { author: "Ishaan P.", initial: "I", time: "2m ago", text: "Count me in for financial modeling—also happy to share two internship referrals in Delhi NCR." }
      ]
    }
  };

  let activeChannelKey = "fluency";
  const channelBtns = document.querySelectorAll(".channel-btn");
  const loungeChannelTitle = document.getElementById("loungeChannelTitle");
  const loungeChannelSub = document.getElementById("loungeChannelSub");
  const loungeOnlineBadge = document.getElementById("loungeOnlineBadge");
  const chatFeed = document.getElementById("chatFeed");
  const typingLabel = document.getElementById("typingLabel");
  const chatComposerForm = document.getElementById("chatComposerForm");
  const chatInput = document.getElementById("chatInput");
  const quickReplyChips = document.querySelectorAll(".quick-reply-chip");

  const escapeHtml = (str) =>
    str.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const appendChatMessage = (msg) => {
    if (!chatFeed) return;
    const item = document.createElement("div");
    item.className = `chat-msg${msg.self ? " is-self" : ""}`;
    item.innerHTML = `
      <span class="chat-avatar" aria-hidden="true">${escapeHtml(msg.initial)}</span>
      <div class="chat-bubble">
        <div class="chat-meta">
          <strong>${escapeHtml(msg.author)}</strong>
          <span>${escapeHtml(msg.time)}</span>
        </div>
        <p>${escapeHtml(msg.text)}</p>
      </div>
    `;
    chatFeed.appendChild(item);
    chatFeed.scrollTop = chatFeed.scrollHeight;
  };

  const renderChannel = (key) => {
    const ch = loungeChannels[key];
    if (!ch || !chatFeed) return;
    activeChannelKey = key;
    if (loungeChannelTitle) loungeChannelTitle.textContent = ch.title;
    if (loungeChannelSub) loungeChannelSub.textContent = ch.sub;
    if (loungeOnlineBadge) loungeOnlineBadge.textContent = ch.online;
    if (typingLabel) typingLabel.textContent = ch.typing;
    chatFeed.innerHTML = "";
    ch.messages.forEach(appendChatMessage);
  };

  channelBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      channelBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderChannel(btn.dataset.channel);
    });
  });

  const sendLoungeMessage = (rawText) => {
    const text = rawText.trim();
    if (!text) return;
    const currentChannel = loungeChannels[activeChannelKey];
    const userMsg = { author: "You", initial: "Y", time: "Just now", text, self: true };
    currentChannel.messages.push(userMsg);
    appendChatMessage(userMsg);
    if (chatInput) chatInput.value = "";

    const replyChannelKey = activeChannelKey;
    window.setTimeout(() => {
      if (activeChannelKey !== replyChannelKey) return;
      const reply = currentChannel.botReply;
      const botMsg = {
        author: reply.author,
        initial: reply.initial,
        time: "Just now",
        text: reply.text
      };
      currentChannel.messages.push(botMsg);
      appendChatMessage(botMsg);
    }, 850);
  };

  chatComposerForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    sendLoungeMessage(chatInput?.value || "");
  });

  quickReplyChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      sendLoungeMessage(chip.dataset.msg || chip.textContent || "");
    });
  });

  renderChannel("fluency");

  /* ---------------------------------------------------------
     16. 4-WEEK TRANSFORMATION JOURNEY TIMELINE
     --------------------------------------------------------- */
  const journeyWeeks = [
    {
      tag: "Week 1 • Icebreaker",
      title: "Break Stage Fear in a Safe 4-Person Room",
      desc: "Start with 30-second low-pressure prompts alongside 3 supportive peers and Mrs. Shweta Shukla—zero intimidating crowds.",
      outcomes: [
        "Baseline pacing & vocal confidence diagnostic",
        "Eliminate filler words with structured 3-point framing",
        "First official Connect Circle introduction"
      ],
      ctaText: "Apply for Fluency Batch ↗",
      ctaUrl: "https://forms.gle/SZy3e6jAoV2F4b1NA"
    },
    {
      tag: "Week 2 • Connect Circle",
      title: "Build Authentic Bonds Beyond Campus",
      desc: "Join a curated 10–12 student wellness mixer where active listening turns strangers across 45+ colleges into your real circle.",
      outcomes: [
        "10–12 peer emotional safety & reflection mixer",
        "Cross-campus study, placement & mental wellness allies",
        "Optional Weirdo Theatre improv & storytelling warmups"
      ],
      ctaText: "Join Connect Circle ↗",
      ctaUrl: "https://forms.gle/EJ5njy2RpcLyCZdo7"
    },
    {
      tag: "Week 3 • Mock Press & Casing",
      title: "Master Spontaneous Wit Under Pressure",
      desc: "Step into weekend debate showcases, Mock Press cross-examination roleplays, and friendly 3-member Soft Skills Casing teams.",
      outcomes: [
        "Handle tough cross-questions calmly in Mock Press",
        "Solve live business & social cases in squads of 3",
        "Climb the pause-safe Certificate Streak Ladder"
      ],
      ctaText: "Enter Official WhatsApp Arena ↗",
      ctaUrl: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0"
    },
    {
      tag: "Week 4 • Lead & Verify",
      title: "Earn Verified Credentials & City Referrals",
      desc: "Graduate with LinkedIn-verifiable certificates, pitch ventures in Blueprint Syndicate, and tap MBA/Corporate city chapters.",
      outcomes: [
        "LinkedIn-verified fluency & debate rank certificates",
        "Access to Mind Nutrients & Blueprint Syndicate partners",
        "Zero-ego referrals across MBA, CA & corporate chapters"
      ],
      ctaText: "Explore All Portals ↗",
      ctaUrl: "#portal"
    }
  ];

  const journeyStepBtns = document.querySelectorAll(".journey-step");
  const journeyProgressFill = document.getElementById("journeyProgressFill");
  const journeyDetailBody = document.getElementById("journeyDetailBody");

  const renderJourneyWeek = (idx) => {
    const data = journeyWeeks[idx];
    if (!data || !journeyDetailBody) return;
    if (journeyProgressFill) {
      journeyProgressFill.style.width = `${((idx + 1) / journeyWeeks.length) * 100}%`;
    }
    const isExternal = data.ctaUrl.startsWith("http");
    journeyDetailBody.innerHTML = `
      <span class="slide-tag tag-amber">${data.tag}</span>
      <h3>${data.title}</h3>
      <p>${data.desc}</p>
      <ul class="journey-outcomes">
        ${data.outcomes.map((o) => `<li>${o}</li>`).join("")}
      </ul>
      <a href="${data.ctaUrl}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""} class="btn btn-primary btn-sm">
        ${data.ctaText}
      </a>
    `;
  };

  journeyStepBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.week || 0);
      journeyStepBtns.forEach((b) => b.classList.toggle("active", b === btn));
      renderJourneyWeek(idx);
    });
  });

  renderJourneyWeek(0);

  /* ---------------------------------------------------------
     17. INTERACTIVE FAQ ACCORDION
     --------------------------------------------------------- */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    trigger?.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      faqItems.forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------------------------------------------------------
     18. CONTACT INQUIRY FORM (CONTACT PAGE)
     --------------------------------------------------------- */
  const contactInquiryForm = document.getElementById("contactInquiryForm");
  const contactFeedback = document.getElementById("contactFeedback");
  contactInquiryForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("inqName")?.value.trim() || "Student";
    const role = document.getElementById("inqRole")?.value || "Student";
    const org = document.getElementById("inqOrg")?.value.trim() || "N/A";
    const msg = document.getElementById("inqMsg")?.value.trim() || "";
    const text = `Hi InteractUp Team! Name: ${name} | Role: ${role} | Org: ${org} | Message: ${msg}`;
    const waUrl = `https://wa.me/918383848516?text=${encodeURIComponent(text)}`;

    if (contactFeedback) {
      contactFeedback.hidden = false;
      contactFeedback.innerHTML = `Ready to send! <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; font-weight:700;">Click here if WhatsApp didn't open automatically ↗</a>`;
    }
    window.open(waUrl, "_blank", "noopener,noreferrer");
    contactInquiryForm.reset();
  });

  /* ---------------------------------------------------------
     19. MEMBER PROFILE PAGE (EDIT & PERSIST + COPY CERT ID)
     --------------------------------------------------------- */
  const editProfileBtn = document.getElementById("editProfileBtn");
  const cancelEditProfileBtn = document.getElementById("cancelEditProfileBtn");
  const editProfilePanel = document.getElementById("editProfilePanel");
  const editProfileForm = document.getElementById("editProfileForm");
  const profName = document.getElementById("profName");
  const profAvatar = document.getElementById("profAvatar");
  const profHeadline = document.getElementById("profHeadline");
  const profLocation = document.getElementById("profLocation");
  const profBio = document.getElementById("profBio");
  const profLinkedInLink = document.getElementById("profLinkedInLink");

  const getInitials = (name) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "IU";

  const applyProfileData = (data) => {
    if (!data) return;
    if (profName && data.name) profName.textContent = data.name;
    if (profAvatar && data.name) profAvatar.textContent = getInitials(data.name);
    if (profHeadline && data.headline) profHeadline.textContent = data.headline;
    if (profLocation && data.college) profLocation.textContent = data.college;
    if (profBio && data.bio) profBio.textContent = data.bio;
    if (profLinkedInLink && data.linkedin) profLinkedInLink.href = data.linkedin;
  };

  if (profName) {
    try {
      const savedProfile = JSON.parse(localStorage.getItem("interactup_profile_v1") || "null");
      applyProfileData(savedProfile);
    } catch (e) {}

    editProfileBtn?.addEventListener("click", () => {
      if (!editProfilePanel) return;
      const isHidden = editProfilePanel.hidden;
      editProfilePanel.hidden = !isHidden;
      if (isHidden) {
        document.getElementById("editName").value = profName?.textContent || "";
        document.getElementById("editHeadline").value = profHeadline?.textContent || "";
        document.getElementById("editCollege").value = profLocation?.textContent || "";
        document.getElementById("editBio").value = profBio?.textContent.trim() || "";
        document.getElementById("editLinkedIn").value = profLinkedInLink?.href || "";
      }
    });

    cancelEditProfileBtn?.addEventListener("click", () => {
      if (editProfilePanel) editProfilePanel.hidden = true;
    });

    editProfileForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const nextData = {
        name: document.getElementById("editName")?.value.trim() || "Ananya Verma",
        headline: document.getElementById("editHeadline")?.value.trim() || "",
        college: document.getElementById("editCollege")?.value.trim() || "",
        bio: document.getElementById("editBio")?.value.trim() || "",
        linkedin: document.getElementById("editLinkedIn")?.value.trim() || "https://lnkd.in/dD9iUi76"
      };
      applyProfileData(nextData);
      try {
        localStorage.setItem("interactup_profile_v1", JSON.stringify(nextData));
      } catch (err) {}
      if (editProfilePanel) editProfilePanel.hidden = true;
    });
  }

  document.querySelectorAll(".copy-cert-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const certId = btn.dataset.cert || "";
      if (!certId) return;
      navigator.clipboard?.writeText(certId).catch(() => {});
      const prev = btn.textContent;
      btn.textContent = "Copied ✓";
      window.setTimeout(() => {
        btn.textContent = prev;
      }, 1500);
    });
  });
});
