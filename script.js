(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Starfield over the hero sky ---------- */
  const canvas = document.getElementById("stars");
  const ctx = canvas.getContext("2d");
  let stars = [];
  let shooting = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    const count = Math.round((w * h) / 9000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      // Keep stars in the sky, above the horizon line of the photo.
      y: Math.pow(Math.random(), 1.6) * h * 0.72,
      r: Math.random() * 1.1 + 0.2,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.8 + 0.3,
    }));
  }

  function spawnShootingStar(w, h) {
    shooting = {
      x: Math.random() * w * 0.6 + w * 0.2,
      y: Math.random() * h * 0.25,
      vx: -(Math.random() * 4 + 6),
      vy: Math.random() * 2 + 2,
      life: 1,
    };
  }

  function draw(t) {
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    ctx.clearRect(0, 0, w, h);

    for (const s of stars) {
      const a = reduceMotion ? 0.7 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.speed + s.phase));
      ctx.globalAlpha = a;
      ctx.fillStyle = "#f3ead9";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reduceMotion) {
      if (!shooting && Math.random() < 0.002) spawnShootingStar(w, h);
      if (shooting) {
        const s = shooting;
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
        grad.addColorStop(0, `rgba(243, 234, 217, ${s.life})`);
        grad.addColorStop(1, "rgba(243, 234, 217, 0)");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 12, s.y - s.vy * 12);
        ctx.stroke();
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.012;
        if (s.life <= 0) shooting = null;
      }
    }

    ctx.globalAlpha = 1;
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(draw);

  /* ---------- Top bar + hero parallax ---------- */
  const topbar = document.getElementById("topbar");
  const hero = document.querySelector(".hero");

  function onScroll() {
    const y = window.scrollY;
    topbar.classList.toggle("is-scrolled", y > 40);
    if (!reduceMotion && y < window.innerHeight) {
      hero.style.setProperty("--parallax", (y * 0.25).toFixed(1));
    }
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("menu");

  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  }

  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  // Stagger siblings that enter together.
  document.querySelectorAll(".reveal").forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.setProperty("--delay", `${siblings.indexOf(el) * 110}ms`);
    revealObserver.observe(el);
  });

  /* ---------- Active section in nav ---------- */
  const links = new Map([...menu.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a]));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          links.forEach((a) => a.classList.remove("is-active"));
          links.get(entry.target.id)?.classList.add("is-active");
        }
      }
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  links.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
  });

  /* ---------- On repeat: load the Apple Music player only on request ---------- */
  const playBtn = document.getElementById("np-play");
  const player = document.getElementById("np-player");
  const musicCard = playBtn.closest(".hour-music");

  function loadPlayer() {
    if (player.firstChild) return;
    const iframe = document.createElement("iframe");
    iframe.src = playBtn.dataset.embed;
    iframe.title = "Something Just Like This — Apple Music player";
    iframe.allow = "autoplay *; encrypted-media *; clipboard-write";
    iframe.sandbox = "allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation";
    player.appendChild(iframe);
    playBtn.hidden = true;
    musicCard.classList.add("is-playing");
  }

  playBtn.addEventListener("click", loadPlayer);
  musicCard.querySelector(".hour-art").addEventListener("click", loadPlayer);

  document.getElementById("year").textContent = new Date().getFullYear();
})();
