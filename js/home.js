document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
});