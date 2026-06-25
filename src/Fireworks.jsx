import { useEffect, useRef } from "react";

// Canvas fireworks engine — multiple burst types (peony, ring, willow, crackle,
// chrysanthemum) with glowing sprite particles and global motion trails, plus a
// twinkling starfield, a soft moon, a layered city skyline, horizon flashes and
// the occasional grand finale. Honors prefers-reduced-motion with a still scene.
export default function Fireworks() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { alpha: false });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, DPR = 1;
    let skyline = null;       // offscreen canvas
    let stars = [];
    let rockets = [];
    let sparks = [];
    let raf = 0;
    let lastSpawn = 0;
    let nextFinale = 8000;
    let flash = 0;            // horizon glow flash, 0..1
    const MAX_SPARKS = 1500;
    const spriteCache = new Map();

    const PALETTES = {
      gold:  ["#fff3d0", "#ffe1a0", "#f4cd78", "#e8b14c"],
      ember: ["#ffd9c2", "#ff9a78", "#de6a5b", "#c8473a"],
      mix:   ["#ffe9b0", "#f4cd78", "#de6a5b", "#ffd9a0", "#bcd6ff"],
    };
    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = (arr) => arr[(Math.random() * arr.length) | 0];

    function hexToRgb(hex) {
      const h = hex.replace("#", "");
      const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
      const n = parseInt(full, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    // Soft glowing particle sprite, cached per color.
    function sprite(color) {
      let s = spriteCache.get(color);
      if (s) return s;
      const size = 32;
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d");
      const [r, gg, b] = hexToRgb(color);
      const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grad.addColorStop(0, "rgba(255,255,255,0.95)");
      grad.addColorStop(0.25, `rgba(${r},${gg},${b},0.9)`);
      grad.addColorStop(0.55, `rgba(${r},${gg},${b},0.32)`);
      grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      spriteCache.set(color, c);
      return c;
    }

    function buildSkyline() {
      const off = document.createElement("canvas");
      off.width = W; off.height = H;
      const o = off.getContext("2d");
      const baseY = H;
      const layers = [
        { color: "#11132a", glow: "#f4cd78", cool: "#7fa8d8", dense: false },
        { color: "#070811", glow: "#ffd98a", cool: "#6f93c4", dense: true },
      ];
      for (const L of layers) {
        let x = 0;
        let seed = L.dense ? 7 : 3;
        const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
        const scale = W / 960;
        while (x < W) {
          const w = (L.dense ? 26 + r() * 24 : 50 + r() * 80) * scale;
          const h = (L.dense ? 50 + r() * 95 : 95 + r() * 190) * scale;
          o.fillStyle = L.color;
          o.fillRect(x, baseY - h, w, h);
          const cols = Math.max(1, Math.floor(w / (L.dense ? 9 : 16)));
          const rows = Math.max(1, Math.floor(h / (L.dense ? 13 : 26)));
          for (let c = 0; c < cols; c++) for (let rw = 0; rw < rows; rw++) {
            if (r() > (L.dense ? 0.58 : 0.64)) {
              o.globalAlpha = 0.4 + r() * 0.5;
              o.fillStyle = r() > 0.86 ? L.cool : L.glow;
              o.fillRect(x + 5 + c * (w - 8) / cols, baseY - h + 8 + rw * (h - 10) / rows, 2.4 * scale, 3.4 * scale);
              o.globalAlpha = 1;
            }
          }
          x += w + (L.dense ? 2 : 6) * scale;
        }
      }
      skyline = off;
    }

    function buildStars() {
      stars = [];
      const count = Math.min(170, Math.floor((W * H) / (16000 * DPR)));
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H * 0.66,
          r: rand(0.5, 1.6) * DPR,
          base: rand(0.25, 0.8),
          sp: rand(0.0008, 0.0024),
          ph: Math.random() * Math.PI * 2,
          cool: Math.random() > 0.82,
        });
      }
    }

    function paintBackground() {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#05060d");
      g.addColorStop(0.5, "#0b0c18");
      g.addColorStop(1, "#15162c");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    function drawMoon() {
      const mx = W * 0.82, my = H * 0.2, mr = Math.min(W, H) * 0.05;
      const halo = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 4.5);
      halo.addColorStop(0, "rgba(255,244,214,0.18)");
      halo.addColorStop(1, "rgba(255,244,214,0)");
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(mx, my, mr * 4.5, 0, Math.PI * 2); ctx.fill();
      const disc = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
      disc.addColorStop(0, "#fffaf0");
      disc.addColorStop(1, "#e8dcc0");
      ctx.fillStyle = disc;
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    }

    function drawStars(t) {
      for (const s of stars) {
        const a = s.base * (0.45 + 0.55 * Math.sin(t * s.sp + s.ph));
        if (a <= 0) continue;
        ctx.globalAlpha = a;
        ctx.fillStyle = s.cool ? "#cfe0ff" : "#fff4d8";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.floor(window.innerWidth * DPR);
      H = Math.floor(window.innerHeight * DPR);
      canvas.width = W; canvas.height = H;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      buildSkyline();
      buildStars();
      paintBackground();
      if (skyline) ctx.drawImage(skyline, 0, 0);
    }

    function launch(x) {
      const startX = x ?? rand(W * 0.1, W * 0.9);
      rockets.push({
        x: startX,
        y: H * 0.98,
        vx: rand(-0.4, 0.4) * DPR,
        vy: -rand(8.4, 11.6) * DPR,
        color: pick(PALETTES.gold),
      });
    }

    function addSpark(x, y, ang, sp, color, opts) {
      sparks.push({
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        life: 1,
        decay: opts.decay,
        grav: opts.grav,
        drag: opts.drag,
        color,
        r: opts.r,
        flick: opts.flick,
      });
    }

    function burst(x, y) {
      flash = Math.min(1, flash + 0.55);
      const small = W < 800;
      const base = small ? 0.68 : 1;
      const kind = pick(["peony", "peony", "ring", "willow", "crackle", "chrys"]);
      const pal = pick([PALETTES.gold, PALETTES.gold, PALETTES.ember, PALETTES.mix]);

      if (kind === "peony" || kind === "chrys") {
        const count = Math.round((kind === "chrys" ? 64 : 46) * base);
        const decay = kind === "chrys" ? rand(0.006, 0.01) : rand(0.01, 0.018);
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + rand(-0.06, 0.06);
          const sp = rand(1.6, 4.6) * DPR;
          addSpark(x, y, a, sp, pick(pal), { decay, grav: 0.045 * DPR, drag: 0.984, r: rand(1.4, 2.6) * DPR, flick: false });
        }
      } else if (kind === "ring") {
        const count = Math.round(48 * base);
        const color = pick(pal);
        const sp = rand(3, 3.6) * DPR;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          addSpark(x, y, a, sp, color, { decay: rand(0.011, 0.016), grav: 0.03 * DPR, drag: 0.985, r: rand(1.3, 2.2) * DPR, flick: false });
        }
        // bright core puff
        for (let i = 0; i < Math.round(14 * base); i++) {
          addSpark(x, y, Math.random() * Math.PI * 2, rand(0.3, 1.2) * DPR, "#fff3d0", { decay: 0.03, grav: 0.02 * DPR, drag: 0.97, r: rand(1, 1.8) * DPR, flick: true });
        }
      } else if (kind === "willow") {
        const count = Math.round(40 * base);
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
          const sp = rand(2.2, 3.6) * DPR;
          addSpark(x, y, a, sp, pick(PALETTES.gold), { decay: rand(0.005, 0.008), grav: 0.085 * DPR, drag: 0.975, r: rand(1.6, 2.8) * DPR, flick: true });
        }
      } else { // crackle
        const count = Math.round(70 * base);
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = rand(0.5, 3.2) * DPR;
          addSpark(x, y, a, sp, Math.random() > 0.4 ? "#fff3d0" : pick(pal), { decay: rand(0.02, 0.05), grav: 0.04 * DPR, drag: 0.97, r: rand(0.8, 1.6) * DPR, flick: true });
        }
      }

      // occasional secondary ring nested inside
      if (Math.random() > 0.78) {
        const color = pick(PALETTES.ember);
        const count = Math.round(22 * base);
        const sp = rand(1.4, 2) * DPR;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          addSpark(x, y, a, sp, color, { decay: 0.02, grav: 0.035 * DPR, drag: 0.98, r: rand(1.1, 1.8) * DPR, flick: false });
        }
      }

      if (sparks.length > MAX_SPARKS) sparks.splice(0, sparks.length - MAX_SPARKS);
    }

    function drawSpark(s) {
      let a = s.life;
      if (s.flick) a *= 0.55 + 0.45 * Math.random();
      if (a <= 0) return;
      ctx.globalAlpha = Math.min(1, a);
      const rad = s.r * (2.6 + 2.2 * s.life);
      ctx.drawImage(sprite(s.color), s.x - rad, s.y - rad, rad * 2, rad * 2);
    }

    function frame(t) {
      // motion-trail fade
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(7, 8, 16, 0.2)";
      ctx.fillRect(0, 0, W, H);

      drawMoon();
      drawStars(t);
      if (skyline) ctx.drawImage(skyline, 0, 0);

      // horizon flash from bursts
      if (flash > 0.01) {
        const fg = ctx.createLinearGradient(0, H, 0, H * 0.5);
        fg.addColorStop(0, `rgba(244, 205, 120, ${0.16 * flash})`);
        fg.addColorStop(1, "rgba(244, 205, 120, 0)");
        ctx.fillStyle = fg;
        ctx.fillRect(0, H * 0.5, W, H * 0.5);
        flash *= 0.9;
      }

      // spawn cadence
      if (t - lastSpawn > rand(560, 1020)) { launch(); lastSpawn = t; }
      if (t > nextFinale) {
        const n = 4 + ((Math.random() * 3) | 0);
        for (let i = 0; i < n; i++) setTimeout(() => launch(rand(W * 0.15, W * 0.85)), i * 160);
        nextFinale = t + rand(24000, 40000);
      }

      ctx.globalCompositeOperation = "lighter";

      for (let i = rockets.length - 1; i >= 0; i--) {
        const rk = rockets[i];
        rk.x += rk.vx; rk.y += rk.vy; rk.vy += 0.08 * DPR;
        const rad = 5 * DPR;
        ctx.globalAlpha = 0.9;
        ctx.drawImage(sprite(rk.color), rk.x - rad, rk.y - rad, rad * 2, rad * 2);
        if (rk.vy >= -1.2 * DPR) { burst(rk.x, rk.y); rockets.splice(i, 1); }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= s.drag; s.vy *= s.drag; s.vy += s.grav;
        s.x += s.vx; s.y += s.vy;
        s.life -= s.decay;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        drawSpark(s);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(frame);
    }

    function staticScene() {
      resize();
      drawMoon();
      drawStars(0);
      if (skyline) ctx.drawImage(skyline, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      const draw = (x, y, pal, R, n) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const color = pick(pal);
          const dist = R * rand(0.55, 1);
          const px = x + Math.cos(a) * dist, py = y + Math.sin(a) * dist;
          const rad = 3 * DPR;
          ctx.globalAlpha = 0.85;
          ctx.drawImage(sprite(color), px - rad, py - rad, rad * 2, rad * 2);
        }
      };
      draw(W * 0.28, H * 0.3, PALETTES.gold, 120 * DPR, 46);
      draw(W * 0.7, H * 0.24, PALETTES.ember, 95 * DPR, 40);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    let onResize;
    if (reduce) {
      staticScene();
      onResize = () => staticScene();
    } else {
      resize();
      raf = requestAnimationFrame(frame);
      onResize = () => resize();
    }
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />;
}
