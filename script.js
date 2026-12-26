document.addEventListener("DOMContentLoaded", () => {
  // 1. Search bar
  const input = document.querySelector("input");
  const mainContainer = document.querySelector(".main") || document.querySelector(".container") || document.body;
  const emptyState = document.createElement("div");
  emptyState.className = "empty-search-state";
  emptyState.textContent = "No matches found.";
  emptyState.style.display = "none";
  mainContainer.appendChild(emptyState);

  if (input) {
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      let anyHit = false;

      document.querySelectorAll("section").forEach((sec) => {
        let secHit = false;
        sec.querySelectorAll(".card").forEach((card) => {
          const lis = [...card.querySelectorAll("li")];
          let cardHit = false;
          if (lis.length) {
            lis.forEach((li) => {
              const ok = !q || li.textContent.toLowerCase().includes(q);
              li.style.display = ok ? "" : "none";
              if (ok) cardHit = true;
            });
          } else {
            cardHit = !q || card.textContent.toLowerCase().includes(q);
          }
          card.style.display = cardHit ? "" : "none";
          if (cardHit) secHit = true;
        });
        const showSec = secHit || !q;
        sec.style.display = showSec ? "" : "none";
        if (secHit) anyHit = true;
      });

      emptyState.style.display = q && !anyHit ? "" : "none";
    });
  }

  // 2. Galaxy wallpaper (single loop: spiral core + parallax stars + shooting star)
  const canvas = document.getElementById("galaxy-bg");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const spiralStars = Array.from({ length: 500 }, (_, i) => ({
      r: Math.pow(Math.random(), 1.2) * 560,
      a: ((i % 3) / 3) * Math.PI * 2 + Math.random() * 1.4,
      size: Math.random() * 2.2 + 0.6,
      speed: 0.0008 + Math.random() * 0.0016,
      hue: i % 3 === 0 ? "232,121,249" : i % 2 === 0 ? "139,92,246" : "255,255,255",
    }));

    const bgStars = Array.from({ length: 130 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.4,
      a: Math.random(),
      speed: Math.random() * 0.015 + 0.004,
    }));

    let shootingStar = null;
    const pointer = { x: 0, y: 0 };

    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    window.addEventListener("pointermove", (e) => {
      pointer.x = (e.clientX / w - 0.5) * 18;
      pointer.y = (e.clientY / h - 0.5) * 18;
    });

    function spawnShooter() {
      if (shootingStar || Math.random() > 0.006) return;
      shootingStar = {
        x: Math.random() * w * 0.8,
        y: Math.random() * h * 0.35,
        vx: 9 + Math.random() * 4,
        vy: 4 + Math.random() * 2,
        life: 1,
      };
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.55;
      const cy = h * 0.45;
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 340);
      glow.addColorStop(0, "rgba(232,121,249,0.28)");
      glow.addColorStop(0.5, "rgba(124,58,237,0.16)");
      glow.addColorStop(1, "rgba(5,2,13,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      for (const s of spiralStars) {
        s.a += s.speed;
        const x = cx + Math.cos(s.a + s.r * 0.012) * s.r * 1.2;
        const y = cy + Math.sin(s.a + s.r * 0.012) * s.r * 0.55;
        ctx.fillStyle = `rgba(${s.hue},0.85)`;
        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const s of bgStars) {
        s.a += s.speed;
        const alpha = 0.35 + Math.sin(s.a) * 0.35;
        ctx.fillStyle = `rgba(235, 225, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x + pointer.x * s.r * 0.35, s.y + pointer.y * s.r * 0.35, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      spawnShooter();
      if (shootingStar) {
        const grad = ctx.createLinearGradient(
          shootingStar.x,
          shootingStar.y,
          shootingStar.x - shootingStar.vx * 7,
          shootingStar.y - shootingStar.vy * 7
        );
        grad.addColorStop(0, `rgba(216, 180, 254, ${shootingStar.life})`);
        grad.addColorStop(1, "rgba(216, 180, 254, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(shootingStar.x - shootingStar.vx * 7, shootingStar.y - shootingStar.vy * 7);
        ctx.stroke();

        shootingStar.x += shootingStar.vx;
        shootingStar.y += shootingStar.vy;
        shootingStar.life -= 0.025;
        if (shootingStar.life <= 0) shootingStar = null;
      }

      requestAnimationFrame(frame);
    }
    frame();
  }

  // 3. Expand buttons
  const backdrop = document.createElement("div");
  backdrop.className = "card-modal-backdrop";
  backdrop.innerHTML = `<div class="card-modal" role="dialog" aria-modal="true"><button class="card-modal-close" type="button">Close</button><div class="card-modal-body"></div></div>`;
  document.body.appendChild(backdrop);

  const modalBody = backdrop.querySelector(".card-modal-body");
  const closeBtn = backdrop.querySelector(".card-modal-close");
  const closeModal = () => backdrop.classList.remove("open");

  closeBtn.addEventListener("click", closeModal);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  document.querySelectorAll(".card").forEach((card) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card-expand-btn";
    btn.textContent = "Expand";
    btn.addEventListener("click", () => {
      const clone = card.cloneNode(true);
      clone.querySelector(".card-expand-btn")?.remove();
      modalBody.innerHTML = "";
      modalBody.appendChild(clone);
      backdrop.classList.add("open");
    });
    card.appendChild(btn);
  });

  // 4. Scroll progress bar, Back to top pill, and Category pills
  const bar = document.createElement("div");
  bar.id = "scroll-progress";
  document.body.appendChild(bar);

  const topBtn = document.createElement("button");
  topBtn.id = "back-to-top";
  topBtn.type = "button";
  topBtn.textContent = "↑ Top";
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.body.appendChild(topBtn);

  document.querySelectorAll(".card").forEach((card) => {
    const heading = card.querySelector("h2, h3, h4");
    if (!heading || card.querySelector(".card-pill")) return;
    const text = heading.textContent.toLowerCase();
    const pill = document.createElement("span");
    pill.className = "card-pill";

    if (text.includes("admin") || text.includes("custom")) {
      pill.textContent = "Admin / Custom";
      pill.classList.add("pill-admin");
    } else if (text.includes("drop")) {
      pill.textContent = "Drop";
      pill.classList.add("pill-drop");
    } else if (text.includes("robux") || text.includes("gamepass")) {
      pill.textContent = "Robux";
      pill.classList.add("pill-robux");
    } else if (text.includes("misc")) {
      pill.textContent = "Misc";
      pill.classList.add("pill-misc");
    } else {
      return;
    }
    heading.before(pill);
  });

  const sections = [...document.querySelectorAll("section[id]")];
  const navLinks = [...document.querySelectorAll("nav a[href^='#']")];

  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    bar.style.width = `${pct}%`;

    topBtn.classList.toggle("is-visible", window.scrollY > 450);

    let currentId = "";
    for (const sec of sections) {
      if (window.scrollY >= sec.offsetTop - 180) currentId = sec.id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === `#${currentId}`);
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
});
