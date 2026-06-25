import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft, ChevronRight, Play, Pause, Maximize, Minimize,
  LayoutGrid, HelpCircle, X,
} from "lucide-react";
import Fireworks from "./Fireworks.jsx";
import { slides, slideMeta } from "./slides.jsx";
import { slideVariants, slideTransition } from "./motion.js";

const SHORTCUTS = [
  { keys: ["→", "Espaço"], label: "Próximo slide" },
  { keys: ["←"], label: "Slide anterior" },
  { keys: ["Home", "End"], label: "Ir ao início / fim" },
  { keys: ["M"], label: "Menu de slides" },
  { keys: ["P"], label: "Apresentação automática" },
  { keys: ["F"], label: "Tela cheia" },
  { keys: ["?"], label: "Mostrar esta ajuda" },
  { keys: ["Esc"], label: "Fechar / sair" },
];

export default function App() {
  const [[index, dir], setState] = useState([0, 0]);
  const [playing, setPlaying] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const reduce = useReducedMotion();
  const lock = useRef(false);
  const touch = useRef(null);
  const n = slides.length;
  const AUTO_MS = 13000;
  const overlayOpen = menuOpen || helpOpen;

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

  const toggleFs = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.();
  }, []);

  const togglePlay = useCallback(() => {
    setPlaying((p) => {
      if (!p && index >= n - 1) go(0, -1); // restart if at the end
      return !p;
    });
  }, [index, n, go]);

  // keyboard
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (overlayOpen) { setMenuOpen(false); setHelpOpen(false); }
        else if (document.fullscreenElement) document.exitFullscreen?.();
        return;
      }
      if (e.key === "?" || (e.key === "/" && e.shiftKey)) { e.preventDefault(); setHelpOpen((v) => !v); setMenuOpen(false); return; }
      if (e.key === "m" || e.key === "M") { e.preventDefault(); setMenuOpen((v) => !v); setHelpOpen(false); return; }
      if (overlayOpen) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault(); paginate(1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault(); paginate(-1);
      } else if (e.key === "Home") { go(0, -1); }
      else if (e.key === "End") { go(n - 1, 1); }
      else if (e.key === "p" || e.key === "P") { togglePlay(); }
      else if (e.key === "f" || e.key === "F") { toggleFs(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paginate, go, n, overlayOpen, togglePlay, toggleFs]);

  // wheel (debounced)
  useEffect(() => {
    const onWheel = (e) => {
      if (lock.current || overlayOpen) return;
      if (Math.abs(e.deltaY) < 18 && Math.abs(e.deltaX) < 18) return;
      lock.current = true;
      paginate((e.deltaY > 0 || e.deltaX > 0) ? 1 : -1);
      setTimeout(() => { lock.current = false; }, 700);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [paginate, overlayOpen]);

  // touch swipe
  useEffect(() => {
    const start = (e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
    const end = (e) => {
      if (!touch.current || overlayOpen) { touch.current = null; return; }
      const dx = e.changedTouches[0].clientX - touch.current.x;
      const dy = e.changedTouches[0].clientY - touch.current.y;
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
  }, [paginate, overlayOpen]);

  // autoplay (presentation mode)
  useEffect(() => {
    if (!playing || overlayOpen) return;
    if (index >= n - 1) { setPlaying(false); return; }
    const t = setTimeout(() => paginate(1), AUTO_MS);
    return () => clearTimeout(t);
  }, [playing, index, n, paginate, overlayOpen]);

  // fullscreen sync
  useEffect(() => {
    const onFs = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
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
          <button className="ctrl" onClick={() => { setMenuOpen((v) => !v); setHelpOpen(false); }} aria-label="Menu de slides">
            <LayoutGrid />
          </button>
          <button className="ctrl" onClick={togglePlay} aria-label={playing ? "Pausar apresentação" : "Reproduzir automaticamente"}>
            {playing ? <Pause /> : <Play />}
          </button>
          <button className="ctrl" onClick={toggleFs} aria-label={isFs ? "Sair da tela cheia" : "Tela cheia"}>
            {isFs ? <Minimize /> : <Maximize />}
          </button>
          <button className="ctrl" onClick={() => { setHelpOpen((v) => !v); setMenuOpen(false); }} aria-label="Ajuda e atalhos">
            <HelpCircle />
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
              data-label={m}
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

      <div className="hint">? atalhos · M menu</div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="overlay" key="menu"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }} onClick={() => setMenuOpen(false)}
          >
            <motion.div
              className="panel" role="dialog" aria-label="Menu de slides"
              initial={{ scale: 0.94, y: 14 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 8 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
            >
              <span className="sub">Navegação</span>
              <h3>Ir para um slide</h3>
              <div className="menu-grid">
                {slideMeta.map((m, i) => (
                  <button
                    key={m}
                    className={"menu-item" + (i === index ? " active" : "")}
                    onClick={() => { go(i); setMenuOpen(false); }}
                  >
                    <span className="mi-num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="mi-name">{m}</span>
                  </button>
                ))}
              </div>
              <div className="close-hint">Esc para fechar</div>
            </motion.div>
          </motion.div>
        )}

        {helpOpen && (
          <motion.div
            className="overlay" key="help"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }} onClick={() => setHelpOpen(false)}
          >
            <motion.div
              className="panel" role="dialog" aria-label="Ajuda e atalhos"
              initial={{ scale: 0.94, y: 14 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 8 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="ctrl" style={{ position: "absolute", top: "1rem", right: "1rem" }} onClick={() => setHelpOpen(false)} aria-label="Fechar"><X /></button>
              <span className="sub">Como navegar</span>
              <h3>Atalhos de teclado</h3>
              <div className="kbd-list">
                {SHORTCUTS.map((s) => (
                  <div className="kbd-row" key={s.label}>
                    <span>{s.label}</span>
                    <span className="kbd-keys">
                      {s.keys.map((k) => <span className="kbd" key={k}>{k}</span>)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="close-hint">Você também pode usar scroll, swipe e os pontinhos abaixo.</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
