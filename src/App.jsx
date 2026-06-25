import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, Pause, Maximize, Minimize } from "lucide-react";
import Fireworks from "./Fireworks.jsx";
import { slides, slideMeta } from "./slides.jsx";
import { slideVariants, slideTransition } from "./motion.js";

export default function App() {
  const [[index, dir], setState] = useState([0, 0]);
  const [playing, setPlaying] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const reduce = useReducedMotion();
  const lock = useRef(false);
  const touch = useRef(null);
  const n = slides.length;
  const AUTO_MS = 13000;

  const go = useCallback((next, direction) => {
    setState(([cur]) => {
      const target = Math.max(0, Math.min(n - 1, next));
      if (target === cur) return [cur, 0];
      return [target, direction ?? (target > cur ? 1 : -1)];
    });
  }, [n]);

  const paginate = useCallback((d) => {
    setState(([cur]) => {
      const target = Math.max(0, Math.min(n - 1, cur + d));
      if (target === cur) return [cur, 0];
      return [target, d];
    });
  }, [n]);

  // keyboard
  useEffect(() => {
    const onKey = (e) => {
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault(); paginate(1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault(); paginate(-1);
      } else if (e.key === "Home") { go(0, -1); }
      else if (e.key === "End") { go(n - 1, 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paginate, go, n]);

  // wheel (debounced)
  useEffect(() => {
    const onWheel = (e) => {
      if (lock.current) return;
      if (Math.abs(e.deltaY) < 18 && Math.abs(e.deltaX) < 18) return;
      lock.current = true;
      paginate((e.deltaY > 0 || e.deltaX > 0) ? 1 : -1);
      setTimeout(() => { lock.current = false; }, 700);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [paginate]);

  // touch swipe
  useEffect(() => {
    const start = (e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
    const end = (e) => {
      if (!touch.current) return;
      const dx = e.changedTouches[0].clientX - touch.current.x;
      const dy = e.changedTouches[0].clientY - touch.current.y;
      // horizontal swipe navigates; vertical is left for scrolling tall slides
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        paginate(dx < 0 ? 1 : -1);
      }
      touch.current = null;
    };
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    return () => {
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchend", end);
    };
  }, [paginate]);

  // autoplay (presentation mode)
  useEffect(() => {
    if (!playing) return;
    if (index >= n - 1) { setPlaying(false); return; }
    const t = setTimeout(() => paginate(1), AUTO_MS);
    return () => clearTimeout(t);
  }, [playing, index, n, paginate]);

  const togglePlay = useCallback(() => {
    setPlaying((p) => {
      if (!p && index >= n - 1) go(0, -1); // restart if at the end
      return !p;
    });
  }, [index, n, go]);

  // fullscreen
  useEffect(() => {
    const onFs = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const toggleFs = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      document.documentElement.requestFullscreen?.();
    }
  }, []);

  const Slide = slides[index];

  return (
    <div className="app">
      <Fireworks />
      <div className="vignette" />
      <div className="edge top" />
      <div className="edge bottom" />

      <div className="progress">
        <motion.i
          animate={{ scaleX: (index + 1) / n }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      {playing && (
        <div className="autobar" aria-hidden="true">
          <motion.i
            key={index}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: AUTO_MS / 1000, ease: "linear" }}
          />
        </div>
      )}

      <header className="topbar">
        <span className="brand"><b>Feliz Ano Novo</b> · Rubem Fonseca</span>
        <div className="controls">
          <button className="ctrl" onClick={togglePlay} aria-label={playing ? "Pausar apresentação" : "Reproduzir automaticamente"}>
            {playing ? <Pause /> : <Play />}
          </button>
          <button className="ctrl" onClick={toggleFs} aria-label={isFs ? "Sair da tela cheia" : "Tela cheia"}>
            {isFs ? <Minimize /> : <Maximize />}
          </button>
          <span className="page-num"><b>{String(index + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}</span>
        </div>
      </header>

      <div className="stage">
        <AnimatePresence custom={dir} mode="sync" initial={false}>
          <motion.section
            className="slide"
            key={index}
            custom={dir}
            variants={reduce ? undefined : slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={slideTransition}
          >
            <Slide />
          </motion.section>
        </AnimatePresence>
      </div>

      <nav className="nav" aria-label="Navegação dos slides">
        <button className="navbtn" onClick={() => paginate(-1)} disabled={index === 0} aria-label="Slide anterior">
          <ChevronLeft />
        </button>
        <div className="dots">
          {slideMeta.map((m, i) => (
            <button
              key={m}
              className={"dot" + (i === index ? " active" : "")}
              onClick={() => go(i)}
              aria-label={`Ir para ${m}`}
              aria-current={i === index}
            />
          ))}
        </div>
        <button className="navbtn" onClick={() => paginate(1)} disabled={index === n - 1} aria-label="Próximo slide">
          <ChevronRight />
        </button>
      </nav>

      <div className="hint">use ← → / espaço / scroll</div>
    </div>
  );
}
