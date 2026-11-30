(() => {
  const hero = document.querySelector(".hero");
  const bar = document.querySelector(".mobile-cta-bar");
  if (hero && bar && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => { bar.hidden = entry.isIntersecting; }).observe(hero);
  }
  const proof = document.querySelector(".job-proof");
  if (proof) {
    const controls = proof.querySelector(".proof-controls");
    const range = controls.querySelector("input");
    const update = () => {
      proof.classList.add("comparing");
      proof.style.setProperty("--split", range.value + "%");
      range.setAttribute("aria-valuetext", range.value + "% before visible");
    };
    controls.addEventListener("click", e => {
      if (e.target.hasAttribute("data-stills")) proof.classList.remove("comparing");
      if (e.target.hasAttribute("data-pos")) { range.value = e.target.dataset.pos; update(); }
    });
    range.addEventListener("input", update);
    controls.hidden = false;
    update();
  }
  const stillMode = matchMedia("(prefers-reduced-motion: reduce), (max-width: 760px), (max-height: 620px)");
  document.querySelectorAll("[data-showroom-film]").forEach(video => {
    const button = document.querySelector(`button[aria-controls="${video.id}"]`);
    let inView = false;
    let intention = "auto";
    let loaded = false;
    const sources = [...video.querySelectorAll("source[data-src]")].filter(source => video.canPlayType(source.type));
    if (!button || !sources.length) return;
    button.hidden = false;
    function sync() {
      const automatic = !stillMode.matches && !navigator.connection?.saveData;
      const shouldPlay = inView && !document.hidden && (intention === "play" || (automatic && intention === "auto"));
      if (!shouldPlay) {
        video.pause();
        if (loaded && !automatic && intention !== "play") {
          sources.forEach(source => source.removeAttribute("src"));
          loaded = false;
          video.load();
          button.textContent = "Play film";
        }
        return;
      }
      if (!loaded) {
        sources.forEach(source => { source.src = source.dataset.src; });
        loaded = true;
        video.load();
      }
      video.play().catch(() => { /* The separate poster and manual play remain available. */ });
    }
    video.addEventListener("playing", () => { video.classList.add("is-playing"); button.hidden = false; button.textContent = "Pause film"; });
    video.addEventListener("pause", () => { button.textContent = "Play film"; });
    video.addEventListener("emptied", () => video.classList.remove("is-playing"));
    function failed() {
      // A failed alternate source must not hide a working fallback.
      if (!loaded || (!video.error && video.networkState !== video.NETWORK_NO_SOURCE)) return;
      video.classList.remove("is-playing");
      loaded = false;
      intention = "pause";
      button.textContent = "Retry film";
    }
    video.addEventListener("error", failed);
    sources.forEach(source => source.addEventListener("error", () => setTimeout(failed, 0)));
    button.addEventListener("click", () => {
      intention = video.paused ? "play" : "pause";
      inView = true;
      sync();
    });
    stillMode.addEventListener("change", () => { if (intention === "play") intention = "auto"; sync(); });
    document.addEventListener("visibilitychange", sync);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }, {threshold:0.05}).observe(video);
    }
  });
})();
