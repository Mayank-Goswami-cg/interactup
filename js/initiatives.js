document.addEventListener("DOMContentLoaded", () => {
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
});