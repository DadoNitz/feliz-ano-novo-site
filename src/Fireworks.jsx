import { useEffect, useRef } from "react";

// Canvas fireworks: rockets rise with a trail, burst into gravity-affected
// sparks, then fade. A static city skyline is drawn behind. Trails come from
// painting a translucent dark layer each frame.
export default function Fireworks() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, DPR = 1;
    let skyline = null; // offscreen canvas
    let rockets = [];
    let sparks = [];
    let raf = 0;
    let lastSpawn = 0;

    const COLORS = ["#f4cd78", "#e8b14c", "#de6a5b", "#ffd9a0"];
    const rand = (a, b) => a + Math.random() * (b - a);

    function buildSkyline() {
      const off = document.createElement("canvas");
      off.width = W; off.height = H;
      const o = off.getContext("2d");
      const baseY = H;
      const layers = [
        { color: "#11132a", glow: "#f4cd78", dense: false, alpha: 1 },
        { color: "#070811", glow: "#f4cd78", dense: true, alpha: 1 },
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
              o.globalAlpha = 0.45 + r() * 0.5;
              o.fillStyle = L.glow;
              o.fillRect(x + 5 + c * (w - 8) / cols, baseY - h + 8 + rw * (h - 10) / rows, 2.4 * scale, 3.4 * scale);
              o.globalAlpha = 1;
            }
          }
          x += w + (L.dense ? 2 : 6) * scale;
        }
      }
      skyline = off;
    }

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.floor(window.innerWidth * DPR);
      H = Math.floor(window.innerHeight * DPR);
      canvas.width = W; canvas.height = H;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      buildSkyline();
      // background fill once
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#080912");
      g.addColorStop(0.55, "#0e0f1a");
      g.addColorStop(1, "#15162c");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      if (skyline) ctx.drawImage(skyline, 0, 0);
    }

    function launch() {
      const x = rand(W * 0.12, W * 0.88);
      const targetY = rand(H * 0.16, H * 0.5);
      rockets.push({
        x, y: H * 0.92,
        vy: -(H * 0.92 - targetY) / 46,
        targetY,
        color: COLORS[(Math.random() * COLORS.length) | 0],
      });
    }

    function burst(x, y, color) {
      const count = W < 800 ? 26 : 40;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
        const sp = rand(1.4, 4.2) * DPR;
        sparks.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1,
          decay: rand(0.012, 0.022),
          color,
          r: rand(1.2, 2.4) * DPR,
        });
      }
    }

    function frame(t) {
      // trail layer
      ctx.fillStyle = "rgba(8, 9, 18, 0.26)";
      ctx.fillRect(0, 0, W, H);
      if (skyline) ctx.drawImage(skyline, 0, 0);

      if (t - lastSpawn > rand(620, 1050)) { launch(); lastSpawn = t; }

      ctx.globalCompositeOperation = "lighter";
      // rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const rk = rockets[i];
        rk.x += 0; rk.y += rk.vy; rk.vy += 0.02 * DPR;
        ctx.beginPath();
        ctx.fillStyle = "#fff7e0";
        ctx.arc(rk.x, rk.y, 2.4 * DPR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rk.color;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 2 * DPR;
        ctx.beginPath();
        ctx.moveTo(rk.x, rk.y);
        ctx.lineTo(rk.x, rk.y + 16 * DPR);
        ctx.stroke();
        ctx.globalAlpha = 1;
        if (rk.y <= rk.targetY || rk.vy >= -0.4) {
          burst(rk.x, rk.y, rk.color);
          rockets.splice(i, 1);
        }
      }
      // sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy; s.vy += 0.05 * DPR; s.vx *= 0.985; s.vy *= 0.985;
        s.life -= s.decay;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      raf = requestAnimationFrame(frame);
    }

    function staticScene() {
      resize();
      // a couple of static bursts for the reduced-motion case
      ctx.globalCompositeOperation = "lighter";
      const draw = (x, y, color, R) => {
        for (let i = 0; i < 34; i++) {
          const a = (i / 34) * Math.PI * 2;
          ctx.strokeStyle = color; ctx.globalAlpha = 0.7; ctx.lineWidth = 2 * DPR;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a) * R * 0.3, y + Math.sin(a) * R * 0.3);
          ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R);
          ctx.stroke();
        }
      };
      draw(W * 0.28, H * 0.3, "#f4cd78", 90 * DPR);
      draw(W * 0.72, H * 0.24, "#de6a5b", 70 * DPR);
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
