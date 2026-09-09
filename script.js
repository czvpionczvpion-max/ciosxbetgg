(() => {
  const canvas = document.getElementById("bg-anim");
  if (!canvas) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let w = 0;
  let h = 0;
  let dpr = 1;
  let t = 0;
  let raf = 0;
  let running = true;

  const blobs = [
    { x: 0.18, y: 0.22, r: 0.38, a: 0.18, s: 0.32, p: 0 },
    { x: 0.82, y: 0.18, r: 0.28, a: 0.10, s: 0.26, p: 1.7 },
    { x: 0.72, y: 0.78, r: 0.30, a: 0.12, s: 0.40, p: 3.1 },
  ];

  const sparks = Array.from({ length: 36 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    z: 0.35 + Math.random() * 0.65,
    tw: Math.random() * Math.PI * 2,
    sp: 0.08 + Math.random() * 0.16,
    kind: i % 6 === 0 ? "coin" : "dot",
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function blob(x, y, r, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255, 92, 0, ${alpha})`);
    g.addColorStop(0.5, `rgba(255, 92, 0, ${alpha * 0.28})`);
    g.addColorStop(1, "rgba(255, 92, 0, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function coin(x, y, size, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#ff8a33";
    ctx.shadowColor = "rgba(255, 92, 0, 0.85)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function frame() {
    if (!running) return;

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    blobs.forEach((b, i) => {
      const nx = (b.x + Math.sin(t * b.s + b.p) * 0.08) * w;
      const ny = (b.y + Math.cos(t * b.s * 0.85 + b.p) * 0.07) * h;
      const nr = Math.min(w, h) * b.r * (0.9 + Math.sin(t * 0.4 + i) * 0.08);
      blob(nx, ny, nr, b.a);
    });

    sparks.forEach((s) => {
      s.y -= s.sp * 0.0018;
      s.tw += 0.03;

      if (s.y < -0.04) {
        s.y = 1.04;
        s.x = Math.random();
      }

      const x = s.x * w + Math.sin(s.tw) * 10;
      const y = s.y * h;
      const pulse = 0.25 + (Math.sin(s.tw * 1.6) + 1) * 0.28;

      if (s.kind === "coin") {
        coin(x, y, 3.2 + s.z * 2.4, pulse * 0.7);
      } else {
        ctx.globalAlpha = pulse * 0.5 * s.z;
        ctx.fillStyle = s.z > 0.7 ? "#ffb070" : "#ff5c00";
        ctx.beginPath();
        ctx.arc(x, y, 1 + s.z, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    });

    ctx.globalCompositeOperation = "source-over";
    t += 0.012;
    raf = requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);

  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running && !reduce) {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }
  });

  resize();

  if (reduce) {
    blobs.forEach((b) => {
      blob(b.x * w, b.y * h, Math.min(w, h) * b.r, b.a);
    });
  } else {
    raf = requestAnimationFrame(frame);
  }
})();

(() => {
  const buttons = document.querySelectorAll("[data-copy]");
  if (!buttons.length) return;

  async function copyCode(btn) {
    const code = btn.getAttribute("data-copy");
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const input = document.createElement("textarea");
      input.value = code;
      input.setAttribute("readonly", "");
      input.style.position = "absolute";
      input.style.left = "-9999px";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }

    const prev = btn.textContent;
    btn.textContent = "Skopiowano";
    btn.classList.add("is-copied");

    window.setTimeout(() => {
      btn.textContent = prev;
      btn.classList.remove("is-copied");
    }, 1800);
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => copyCode(btn));
  });
})();

(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("mobile-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const open = nav.hasAttribute("hidden");
    if (open) nav.removeAttribute("hidden");
    else nav.setAttribute("hidden", "");
    toggle.setAttribute("aria-expanded", String(open));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.setAttribute("hidden", "");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
})();
