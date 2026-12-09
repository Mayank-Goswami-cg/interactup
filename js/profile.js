document.addEventListener("DOMContentLoaded", () => {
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
});
