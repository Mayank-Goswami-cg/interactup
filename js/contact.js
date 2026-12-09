document.addEventListener("DOMContentLoaded", () => {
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
});