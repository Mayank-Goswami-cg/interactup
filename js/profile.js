document.addEventListener("DOMContentLoaded", () => {
  /* ---------------------------------------------------------
     MEMBER PROFILE PAGE (EDIT, TABS, GOALS & COPY CERT ID)
     --------------------------------------------------------- */
  const editProfileBtn = document.getElementById("editProfileBtn");
  const cancelEditProfileBtn = document.getElementById("cancelEditProfileBtn");
  const resetProfileBtn = document.getElementById("resetProfileBtn");
  const editProfilePanel = document.getElementById("editProfilePanel");
  const editProfileForm = document.getElementById("editProfileForm");
  const shareProfileBtn = document.getElementById("shareProfileBtn");
  const profileToast = document.getElementById("profileToast");

  const profName = document.getElementById("profName");
  const profAvatar = document.getElementById("profAvatar");
  const profHeadline = document.getElementById("profHeadline");
  const profLocation = document.getElementById("profLocation");
  const profBio = document.getElementById("profBio");
  const profLinkedInLink = document.getElementById("profLinkedInLink");

  const defaultProfile = {
    name: "Ananya Verma",
    headline: "B.Com (Hons) • Impromptu Speaker & Connect Circle Host",
    college: "Delhi University • Delhi NCR Chapter • Member since 2025",
    bio: "Started at InteractUp to overcome microphone hesitation in Mrs. Shweta Shukla’s 4-person fluency batch. Now mentoring newcomers in Connect Circle mixers, competing in weekend Mock Press arenas, and co-building student initiatives.",
    linkedin: "https://lnkd.in/dD9iUi76"
  };

  const showToast = (msg) => {
    if (!profileToast) return;
    profileToast.textContent = msg;
    profileToast.hidden = false;
    window.setTimeout(() => {
      profileToast.hidden = true;
    }, 2400);
  };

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
    if (profAvatar && data.name && !profAvatar.querySelector("img")) {
      profAvatar.textContent = getInitials(data.name);
    }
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
        document.getElementById("editName").value = profName?.textContent.trim() || "";
        document.getElementById("editHeadline").value = profHeadline?.textContent.trim() || "";
        document.getElementById("editCollege").value = profLocation?.textContent.trim() || "";
        document.getElementById("editBio").value = profBio?.textContent.trim() || "";
        document.getElementById("editLinkedIn").value = profLinkedInLink?.href || "";
        editProfilePanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });

    cancelEditProfileBtn?.addEventListener("click", () => {
      if (editProfilePanel) editProfilePanel.hidden = true;
    });

    resetProfileBtn?.addEventListener("click", () => {
      applyProfileData(defaultProfile);
      try {
        localStorage.removeItem("interactup_profile_v1");
      } catch (e) {}
      if (editProfilePanel) editProfilePanel.hidden = true;
      showToast("Profile restored to default ✓");
    });

    editProfileForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const nextData = {
        name: document.getElementById("editName")?.value.trim() || defaultProfile.name,
        headline: document.getElementById("editHeadline")?.value.trim() || defaultProfile.headline,
        college: document.getElementById("editCollege")?.value.trim() || defaultProfile.college,
        bio: document.getElementById("editBio")?.value.trim() || defaultProfile.bio,
        linkedin: document.getElementById("editLinkedIn")?.value.trim() || defaultProfile.linkedin
      };
      applyProfileData(nextData);
      try {
        localStorage.setItem("interactup_profile_v1", JSON.stringify(nextData));
      } catch (err) {}
      if (editProfilePanel) editProfilePanel.hidden = true;
      showToast("Profile updated ✓");
    });
  }

  shareProfileBtn?.addEventListener("click", () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    showToast("Profile link copied to clipboard ✓");
  });

  /* Dashboard Tabs */
  const profileTabs = document.querySelectorAll(".profile-tab");
  const profilePanels = document.querySelectorAll(".profile-panel");
  profileTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.profileTab;
      profileTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      profilePanels.forEach((p) => {
        p.classList.toggle("active", p.id === `panel-${target}`);
      });
    });
  });

  /* Copy Certificate IDs */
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

  /* Weekly Goals Persistence */
  const goalCheckboxes = document.querySelectorAll('#profileGoalList input[type="checkbox"]');
  try {
    const savedGoals = JSON.parse(localStorage.getItem("interactup_goals_v1") || "null");
    if (savedGoals) {
      goalCheckboxes.forEach((cb) => {
        const key = cb.dataset.goal;
        if (key && key in savedGoals) cb.checked = Boolean(savedGoals[key]);
      });
    }
  } catch (e) {}

  const syncGoalClasses = () => {
    const state = {};
    goalCheckboxes.forEach((cb) => {
      cb.closest(".goal-item")?.classList.toggle("is-done", cb.checked);
      if (cb.dataset.goal) state[cb.dataset.goal] = cb.checked;
    });
    try {
      localStorage.setItem("interactup_goals_v1", JSON.stringify(state));
    } catch (e) {}
  };

  goalCheckboxes.forEach((cb) => cb.addEventListener("change", syncGoalClasses));
  syncGoalClasses();
});
