document.addEventListener("DOMContentLoaded", () => {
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
});