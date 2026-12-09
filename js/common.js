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
    const rawHref = (link.getAttribute("href") || "").split("#")[0].toLowerCase();
    if (!rawHref) return;
    const hrefFile = rawHref.split("/").filter(Boolean).pop() || "";
    const isMatch = hrefFile === currentFile || (currentFile === "index.html" && (hrefFile === "" || hrefFile === "index.html"));
    if (isMatch) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else {
      link.classList.remove("active");
      link.removeAttribute("aria-current");
    }
  });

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

  /* Auto-enter & run counters on pages without the entrance overlay */
  if (!document.getElementById("entranceOverlay")) {
    body.classList.add("is-entered");
    document.querySelectorAll(".count-up").forEach((el) => {
      const target = Number(el.dataset.target || 0);
      const suffix = el.dataset.suffix || "";
      const duration = reducedMotion ? 10 : 1100;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(target * eased).toLocaleString("en-IN") + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
});
