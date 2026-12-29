(() => {
  const videos = document.querySelectorAll(".section-video-bg video");
  const visible = new Set();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let scrolling = false;
  let timer;

  function sync(video) {
    if (document.hidden || scrolling || reduced.matches ||
        navigator.connection?.saveData || !visible.has(video)) {
      video.pause();
      return;
    }
    video.muted = true;
    video.play().catch(() => {});
  }
  const update = () => videos.forEach(sync);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (entry.isIntersecting) visible.add(video);
      else visible.delete(video);
      sync(video);
    }
  }, { rootMargin: "120px 0px" });
  videos.forEach(video => observer.observe(video));

  // Avoid repainting the page behind the cards while scrolling.
  addEventListener("scroll", () => {
    if (!scrolling) {
      scrolling = true;
      update();
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      scrolling = false;
      update();
    }, 180);
  }, { passive: true });
  document.addEventListener("visibilitychange", update);
  reduced.addEventListener("change", update);
})();