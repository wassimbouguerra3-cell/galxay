import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   GLOBAL STYLES  — keyframes + CSS classes only
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700;900&family=Share+Tech+Mono&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #root { width: 100%; height: 100%; overflow: hidden; background: #000; }
    ::-webkit-scrollbar { display: none; }
    input  { -webkit-appearance: none; appearance: none; }
    button { -webkit-tap-highlight-color: transparent; cursor: pointer; }

    @keyframes nebulaShift {
      0%   { background-position: 0% 0%,    100% 100%, center, 0% 100%,  center; }
      50%  { background-position: 60% 40%,  40%  60%,  center, 100% 0%,  center; }
      100% { background-position: 100% 100%, 0%  0%,   center, 50% 50%,  center; }
    }
    @keyframes corePulse {
      0%,100% { box-shadow: 0 0 28px 6px #F8CB2Eaa, 0 0 70px 18px #F8CB2E44, inset 0 0 28px #F8CB2E22; }
      50%      { box-shadow: 0 0 48px 14px #F8CB2Edd, 0 0 110px 38px #F8CB2E66, inset 0 0 48px #F8CB2E44; }
    }
    @keyframes goldGlow {
      0%,100% { text-shadow: 0 0 10px #F8CB2Ecc, 0 0 28px #F8CB2E66; }
      50%      { text-shadow: 0 0 22px #F8CB2Eff, 0 0 60px #F8CB2Eaa; }
    }
    @keyframes bigBang {
      0%   { transform: scale(0); opacity: 1; }
      100% { transform: scale(7); opacity: 0; }
    }
    @keyframes orbitCW  { to { transform: translate(-50%,-50%) rotate(360deg);  } }
    @keyframes orbitCCW { to { transform: translate(-50%,-50%) rotate(-360deg); } }
    @keyframes blink    { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
    @keyframes starFloat {
      0%,100% { transform: translateY(0);    }
      50%      { transform: translateY(-5px); }
    }
    @keyframes wrongShake {
      0%,100% { transform: translateX(0);     }
      20%      { transform: translateX(-10px); }
      40%      { transform: translateX(10px);  }
      60%      { transform: translateX(-7px);  }
      80%      { transform: translateX(7px);   }
    }
    @keyframes hintPulse { 0%,100% { opacity:.55; } 50% { opacity:.9; } }

    .core-pulse   { animation: corePulse  2.5s ease-in-out infinite; }
    .gold-glow    { animation: goldGlow   2.5s ease-in-out infinite; }
    .orbit-cw     { animation: orbitCW   28s   linear      infinite; }
    .orbit-ccw    { animation: orbitCCW  18s   linear      infinite; }
    .blink        { animation: blink      1s   step-end    infinite; }
    .hint-pulse   { animation: hintPulse 2.5s  ease-in-out infinite; }
    .do-shake     { animation: wrongShake 0.44s ease; }
  `}</style>
);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   SHARED STYLE TOKENS  (pure JS objects)
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const T = {
  // Full-screen layer — covers viewport, flex-centred
  screen: {
    position: "fixed", inset: 0,
    display: "flex", alignItems: "center", justifyContent: "center",
    width: "100%", height: "100%",
  },
  // Responsive card shell
  card: {
    width: "90%",
    maxWidth: 450,
    background: "rgba(255,255,255,0.04)",
    backdropFilter: "blur(24px)",
    WebkitBackdropFilter: "blur(24px)",
    border: "1.5px solid rgba(169,16,121,0.55)",
    borderRadius: 24,
    padding: "28px 24px",
    display: "flex", flexDirection: "column", gap: 16,
    boxShadow: "0 0 40px rgba(169,16,121,0.2), 0 0 80px rgba(46,2,73,0.3), inset 0 0 30px rgba(0,0,0,0.4)",
  },
  // Standard text input
  input: {
    width: "100%", padding: "14px 16px",
    textAlign: "center", borderRadius: 12,
    background: "rgba(255,255,255,0.05)",
    border: "1.5px solid rgba(169,16,121,0.4)",
    color: "#fff", fontSize: 15, outline: "none",
    fontFamily: "Poppins, sans-serif",
    transition: "border 0.2s, box-shadow 0.2s",
  },
  // Primary gradient button
  btnPrimary: {
    width: "100%", padding: "14px 0",
    borderRadius: 12, border: "none",
    background: "linear-gradient(135deg, #A91079 0%, #570861 55%, #2E0249 100%)",
    color: "#F8CB2E", fontFamily: "Poppins, sans-serif",
    fontSize: 15, fontWeight: 700, letterSpacing: "0.08em",
    boxShadow: "0 0 32px rgba(169,16,121,0.42)",
  },
  mono: { fontFamily: "Share Tech Mono, monospace" },
  poppins: { fontFamily: "Poppins, sans-serif" },
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   NEBULA BACKGROUND STYLE
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const nebulaStyle = {
  position: "fixed", inset: 0, width: "100%", height: "100%",
  background: `
    radial-gradient(ellipse at 15% 15%, #57086180 0%, transparent 50%),
    radial-gradient(ellipse at 85% 85%, #A9107960 0%, transparent 50%),
    radial-gradient(ellipse at 50% 50%, #2E024990 0%, transparent 65%),
    radial-gradient(ellipse at 75% 20%, #6d0a7a50 0%, transparent 40%),
    linear-gradient(135deg, #05000f 0%, #130020 40%, #1e0136 70%, #05000f 100%)
  `,
  backgroundSize: "200% 200%, 200% 200%, 100% 100%, 150% 150%, 100% 100%",
  animation: "nebulaShift 14s ease-in-out infinite alternate",
};

const scanlinesStyle = {
  position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none",
  background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,240,255,0.012) 3px, rgba(0,240,255,0.012) 4px)",
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   DATA
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const RIDDLES = [
  { q: "I have keys, but no locks. I have space, but no room. You can enter, but never leave. What am I?",                                        a: "keyboard",  trait: "Brilliant",     hint: "You're using one right now."       },
  { q: "What has to be broken before you can use it?",                                                                                            a: "egg",       trait: "Inspirational", hint: "Found at breakfast."               },
  { q: "What begins with T, ends with T, and has T in it?",                                                                                       a: "teapot",    trait: "Stunning",      hint: "Think of something you brew."      },
  { q: "The more of this there is, the less you see. What is it?",                                                                                a: "darkness",  trait: "Mysterious",    hint: "It appears when light disappears." },
  { q: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?",                                   a: "echo",      trait: "Unique",        hint: "Call out in a canyon."             },
  { q: "I have cities, but no houses live there. I have mountains, but no trees grow there. I have water, but no fish swim there. What am I?",   a: "map",       trait: "Visionary",     hint: "Travelers can't live without it."  },
  { q: "The more you take, the more you leave behind. What am I?",                                                                                a: "footsteps", trait: "Bold",          hint: "They appear when you walk."        },
  { q: "I'm not alive, but I can grow. I don't have lungs, but I need air. I don't have a mouth, but water kills me. What am I?",                a: "fire",      trait: "Fierce",        hint: "It keeps you warm on cold nights." },
  { q: "What can travel around the world while staying in a corner?",                                                                             a: "stamp",     trait: "Extraordinary", hint: "Found on an envelope."             },
  { q: "I have hands but cannot clap. I have a face but wear no expression. I tell you something, but speak no words. What am I?",               a: "clock",     trait: "Timeless",      hint: "It hangs on walls and ticks."      },
];

const TERMINAL_LOGS = [
  "> [SYSTEM] Hadia_Galaxy initialization...",
  "> [INFO]   Decrypting traits through logic...",
  "> [STATUS] Perfection sequence active.",
];

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   HOOK — live viewport width
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function useVW() {
  const [w, setW] = useState(() => window.innerWidth);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w;
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   PARTICLES
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const PARTICLE_DATA = Array.from({ length: 70 }, (_, i) => ({
  id: i,
  angle: (360 / 70) * i + (Math.random() - 0.5) * 10,
  dist:  90 + Math.random() * 220,
  size:  3  + Math.random() * 6,
  color: ["#F8CB2E","#A91079","#00f0ff","#ff0090","#ffffff","#c084fc"][i % 6],
  delay: Math.random() * 0.25,
}));

function ParticleBurst({ active }) {
  if (!active) return null;
  return (
    <div style={{ ...T.screen, zIndex: 50, pointerEvents: "none" }}>
      {PARTICLE_DATA.map(p => {
        const rad = (p.angle * Math.PI) / 180;
        return (
          <motion.div key={p.id}
            style={{ position: "absolute", borderRadius: "50%", width: p.size, height: p.size,
                     background: p.color, willChange: "transform,opacity" }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(rad) * p.dist, y: Math.sin(rad) * p.dist, opacity: 0, scale: 0 }}
            transition={{ duration: 0.85, delay: p.delay, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   BIG BANG
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function BigBang({ onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 1300); return () => clearTimeout(t); }, [onDone]);
  return (
    <div style={{ ...T.screen, zIndex: 50, pointerEvents: "none" }}>
      {["#F8CB2E","#A91079","#00f0ff","#ffffff","#c084fc"].map((color, i) => (
        <div key={i} style={{
          position: "absolute", borderRadius: "50%",
          width: 90, height: 90, opacity: 0,
          border: `2px solid ${color}`,
          animation: `bigBang ${0.75 + i * 0.14}s ease-out forwards`,
          animationDelay: `${i * 0.07}s`,
        }} />
      ))}
      <motion.div style={{ position: "absolute", inset: 0,
        background: "radial-gradient(circle, #F8CB2E55, #A9107966, transparent 70%)" }}
        initial={{ opacity: 0.9 }} animate={{ opacity: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />
    </div>
  );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   GOLDEN PULSE
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function GoldenPulse() {
  return (
    <div style={{ ...T.screen, zIndex: 30, pointerEvents: "none" }}>
      {[0, 1, 2].map(i => (
        <motion.div key={i} style={{ position: "absolute", borderRadius: "50%",
          border: "2px solid #F8CB2E", willChange: "width,height,opacity" }}
          initial={{ width: 80,  height: 80,  opacity: 0.9 }}
          animate={{ width: 340, height: 340, opacity: 0   }}
          transition={{ duration: 0.7, delay: i * 0.12, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   STAR FIELD
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const STAR_DATA = Array.from({ length: 55 }, (_, i) => ({
  id: i,
  left:     `${(i * 17.3 + Math.sin(i) * 33) % 100}%`,
  top:      `${(i * 13.7 + Math.cos(i) * 27) % 100}%`,
  size:     i % 5 === 0 ? 2.5 : 1.5,
  opacity:  0.1 + (i % 7) * 0.08,
  duration: `${4 + (i % 6)}s`,
  delay:    `${(i % 5) * 0.7}s`,
}));

function StarField() {
  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      {STAR_DATA.map(s => (
        <div key={s.id} style={{
          position: "absolute", borderRadius: "50%", background: "#fff",
          left: s.left, top: s.top, width: s.size, height: s.size, opacity: s.opacity,
          animation: `starFloat ${s.duration} ease-in-out infinite`,
          animationDelay: s.delay,
        }} />
      ))}
    </div>
  );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ORBIT WORD
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function OrbitWord({ word, index, total, radius }) {
  const angleRad = ((index / Math.max(total, 1)) * 360 - 90) * (Math.PI / 180);
  const ox = Math.cos(angleRad) * radius;
  const oy = Math.sin(angleRad) * radius;
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1, x: ox, y: oy }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
      style={{ position: "absolute", left: "50%", top: "50%",
               transform: `translate(-50%,-50%) translate(${ox}px,${oy}px)`,
               pointerEvents: "none", whiteSpace: "nowrap", zIndex: 20 }}>
      <span className="gold-glow"
        style={{ ...T.poppins, fontSize: 11, fontWeight: 700, color: "#F8CB2E",
                 display: "block", transform: "translate(-50%,-50%)" }}>
        {word}
      </span>
    </motion.div>
  );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ACCESS GATE
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function AccessGate({ onUnlock }) {
  const [val, setVal]             = useState("");
  const [wrong, setWrong]         = useState(false);
  const [burst, setBurst]         = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  const attempt = useCallback(() => {
    if (val.trim().toLowerCase() === "love") {
      setBurst(true);
      setTimeout(() => setUnlocking(true), 320);
    } else {
      setWrong(true);
      setTimeout(() => { setWrong(false); setVal(""); }, 520);
    }
  }, [val]);

  return (
    <motion.div
      style={{ ...T.screen, zIndex: 40, background: "#000" }}
      exit={{ opacity: 0, scale: 1.06, filter: "blur(10px)" }}
      transition={{ duration: 0.85 }}>

      {unlocking && <BigBang onDone={onUnlock} />}
      <ParticleBurst active={burst} />
      <div style={scanlinesStyle} />

      {/* Corner brackets */}
      {[
        { top:  16, left:  16, borderTop: "1.5px solid rgba(0,240,255,0.35)", borderLeft:  "1.5px solid rgba(0,240,255,0.35)" },
        { top:  16, right: 16, borderTop: "1.5px solid rgba(0,240,255,0.35)", borderRight: "1.5px solid rgba(0,240,255,0.35)" },
        { bottom: 16, left:  16, borderBottom: "1.5px solid rgba(0,240,255,0.35)", borderLeft:  "1.5px solid rgba(0,240,255,0.35)" },
        { bottom: 16, right: 16, borderBottom: "1.5px solid rgba(0,240,255,0.35)", borderRight: "1.5px solid rgba(0,240,255,0.35)" },
      ].map((s, i) => (
        <div key={i} style={{ position: "fixed", width: 36, height: 36, pointerEvents: "none", ...s }} />
      ))}

      {/* ── CENTRED CARD ── */}
      <motion.div
        animate={wrong ? { x: [-10, 10, -8, 8, -4, 4, 0] } : {}}
        transition={{ duration: 0.42 }}
        style={{
          position: "relative", zIndex: 10,
          width: "90%", maxWidth: 450,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 20,
        }}>

        {/* Rotating glyph */}
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          style={{ fontSize: 44, lineHeight: 1, filter: "drop-shadow(0 0 18px #A91079)", userSelect: "none" }}>
          ✦
        </motion.span>

        {/* Hint */}
        <div style={{ textAlign: "center" }}>
          <p style={{
            ...T.poppins, fontSize: 18, fontWeight: 600, color: "#fff", lineHeight: 1.55,
            textShadow: "0 0 22px rgba(0,240,255,0.65), 0 0 55px rgba(0,240,255,0.25)",
          }}>
            The force that transcends dimensions...
          </p>
          <p style={{ ...T.mono, fontSize: 12, color: "rgba(0,240,255,0.45)", letterSpacing: "0.3em", marginTop: 6 }}>
            (4 letters)
          </p>
        </div>

        {/* Input */}
        <input
          type="text" value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === "Enter" && attempt()}
          placeholder="_ _ _ _"
          maxLength={12} autoComplete="off" autoCapitalize="none"
          style={{
            ...T.input, ...T.mono,
            fontSize: 20, letterSpacing: "0.45em",
            backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
            border: wrong ? "1.5px solid #ff0090" : "1.5px solid rgba(0,240,255,0.28)",
            boxShadow: wrong ? "0 0 24px rgba(255,0,144,0.5)" : "0 0 20px rgba(0,240,255,0.12)",
          }}
        />

        {/* Button */}
        <motion.button
          onClick={attempt} whileTap={{ scale: 0.93 }} whileHover={{ scale: 1.03 }}
          style={{ ...T.btnPrimary, border: "1.5px solid rgba(248,203,46,0.32)" }}>
          ✦ Unlock the Universe ✦
        </motion.button>

        {/* Error message */}
        <AnimatePresence>
          {wrong && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ ...T.mono, fontSize: 11, color: "#ff0090", letterSpacing: "0.2em" }}>
              ACCESS DENIED — TRY AGAIN
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   RIDDLE CARD
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function RiddleCard({ riddle, index, total, onCorrect }) {
  const [val, setVal]           = useState("");
  const [status, setStatus]     = useState("idle");
  const [showHint, setShowHint] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const cardRef                 = useRef(null);

  const submit = useCallback(() => {
    if (status === "correct") return;
    if (val.trim().toLowerCase() === riddle.a.toLowerCase()) {
      setStatus("correct");
      setTimeout(() => onCorrect(riddle.trait), 900);
    } else {
      setStatus("wrong");
      setAttempts(n => n + 1);
      if (cardRef.current) {
        cardRef.current.classList.remove("do-shake");
        void cardRef.current.offsetWidth;
        cardRef.current.classList.add("do-shake");
      }
      setTimeout(() => { setStatus("idle"); setVal(""); }, 480);
    }
  }, [val, riddle, status, onCorrect]);

  const cardBorder  = status === "correct" ? "1.5px solid rgba(248,203,46,0.7)"
                    : status === "wrong"   ? "1.5px solid rgba(255,0,144,0.7)"
                    :                        "1.5px solid rgba(169,16,121,0.55)";
  const inputBorder = status === "correct" ? "1.5px solid #F8CB2E"
                    : status === "wrong"   ? "1.5px solid #ff0090"
                    :                        "1.5px solid rgba(255,255,255,0.12)";
  const inputBg     = status === "correct" ? "rgba(248,203,46,0.08)" : "rgba(255,255,255,0.05)";

  return (
    /* Full-screen centring wrapper */
    <motion.div
      style={{ ...T.screen, zIndex: 20, padding: "16px" }}
      initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -28 }} transition={{ duration: 0.42 }}>

      {status === "correct" && <GoldenPulse />}

      {/* Glass card — w:90% maxW:450px, no hard px widths */}
      <div ref={cardRef}
        style={{ ...T.card, border: cardBorder }}>

        {/* Progress bar row */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ ...T.mono, fontSize: 10, color: "rgba(248,203,46,0.6)", letterSpacing: "0.22em", flexShrink: 0 }}>
            {index + 1}/{total}
          </span>
          <div style={{ flex: 1, height: 2, background: "rgba(255,255,255,0.08)", borderRadius: 2, overflow: "hidden" }}>
            <motion.div
              style={{ height: "100%", borderRadius: 2, background: "#F8CB2E", boxShadow: "0 0 8px #F8CB2E" }}
              animate={{ width: `${(index / total) * 100}%` }}
              transition={{ type: "spring", stiffness: 110 }}
            />
          </div>
          <span style={{ ...T.mono, fontSize: 10, color: "rgba(0,240,255,0.5)", letterSpacing: "0.18em", flexShrink: 0 }}>
            TRAIT {index + 1}
          </span>
        </div>

        {/* Label */}
        <p style={{ ...T.mono, fontSize: 10, color: "rgba(169,16,121,0.85)", letterSpacing: "0.28em" }}>
          — DECRYPT THE RIDDLE —
        </p>

        {/* Question */}
        <p style={{ ...T.poppins, fontSize: 16, fontWeight: 400, color: "rgba(255,255,255,0.92)", lineHeight: 1.65 }}>
          {riddle.q}
        </p>

        {/* Hint */}
        <AnimatePresence>
          {showHint && (
            <motion.p className="hint-pulse"
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}
              style={{ ...T.poppins, fontSize: 13, fontStyle: "italic", color: "rgba(0,240,255,0.65)" }}>
              💡 {riddle.hint}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Answer input */}
        <input
          type="text" value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === "Enter" && submit()}
          placeholder="Type your answer..."
          disabled={status === "correct"}
          autoComplete="off" autoCapitalize="none"
          style={{
            ...T.input, border: inputBorder, background: inputBg,
            boxShadow: status === "correct" ? "0 0 20px rgba(248,203,46,0.3)"
                      : status === "wrong"  ? "0 0 16px rgba(255,0,144,0.3)" : "none",
          }}
        />

        {/* Buttons row */}
        <div style={{ display: "flex", gap: 10 }}>
          <motion.button
            onClick={submit} disabled={status === "correct"}
            whileTap={{ scale: 0.93 }} whileHover={{ scale: 1.02 }}
            style={{
              flex: 1, padding: "12px 0", borderRadius: 12, border: "none",
              ...T.poppins, fontSize: 14, fontWeight: 600,
              background: status === "correct"
                ? "linear-gradient(135deg, #F8CB2E, #c49800)"
                : "linear-gradient(135deg, #A91079, #570861)",
              color: status === "correct" ? "#1a0030" : "#F8CB2E",
              boxShadow: "0 0 24px rgba(169,16,121,0.3)",
            }}>
            {status === "correct" ? "✓ Correct!" : "Submit"}
          </motion.button>

          <AnimatePresence>
            {attempts >= 2 && !showHint && (
              <motion.button
                onClick={() => setShowHint(true)}
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }} whileTap={{ scale: 0.93 }}
                style={{
                  padding: "12px 16px", borderRadius: 12,
                  background: "rgba(0,240,255,0.07)",
                  border: "1px solid rgba(0,240,255,0.25)",
                  color: "rgba(0,240,255,0.75)", ...T.poppins, fontSize: 13, fontWeight: 600,
                }}>
                Hint
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Wrong feedback */}
        <AnimatePresence>
          {status === "wrong" && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ ...T.mono, fontSize: 11, color: "#ff0090", textAlign: "center", letterSpacing: "0.18em" }}>
              ✗ NOT QUITE — TRY AGAIN
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   TERMINAL OVERLAY
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function Terminal({ onClose, solved }) {
  const [lines, setLines] = useState([]);
  const extraLogs = solved === RIDDLES.length
    ? ["> [COMPLETE] All traits decrypted.", "> [RESULT]   Identity: 100% Unique. ✓"] : [];
  const allLogs = [...TERMINAL_LOGS, `> [DATA]   Traits revealed: ${solved} / ${RIDDLES.length}`, ...extraLogs];

  useEffect(() => {
    setLines([]);
    allLogs.forEach((l, i) => setTimeout(() => setLines(p => [...p, l]), i * 480 + 80));
  }, [solved]); // eslint-disable-line

  return (
    <motion.div
      /* Sits above ⌨️ button: bottom = button(48) + gap(16) + button-bottom(24) = 88px */
      style={{
        position: "fixed", bottom: 88, left: 16, right: 16, zIndex: 50,
        borderRadius: 16, overflow: "hidden",
        maxWidth: 450, margin: "0 auto",
        background: "rgba(0,0,0,0.94)",
        backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(248,203,46,0.28)",
        boxShadow: "0 0 50px rgba(248,203,46,0.1), 0 0 100px rgba(169,16,121,0.08)",
      }}
      initial={{ opacity: 0, y: 50, scale: 0.88 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 50, scale: 0.88 }}
      transition={{ type: "spring", stiffness: 200, damping: 22 }}>

      {/* Title bar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 16px",
        borderBottom: "1px solid rgba(248,203,46,0.13)",
        background: "rgba(248,203,46,0.05)",
      }}>
        <div style={{ display: "flex", gap: 8 }}>
          {["#ff5f57","#febc2e","#28c840"].map((c, i) => (
            <span key={i} style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: c }} />
          ))}
        </div>
        <span style={{ ...T.mono, fontSize: 11, color: "rgba(248,203,46,0.65)", letterSpacing: "0.18em" }}>
          GALAXY_HADIA — TERMINAL
        </span>
        <button onClick={onClose}
          style={{ background: "none", border: "none", color: "#ff0090", fontSize: 16, lineHeight: 1 }}>✕</button>
      </div>

      {/* Logs */}
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 6, minHeight: 100 }}>
        <AnimatePresence>
          {lines.map((line, i) => (
            <motion.p key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              style={{
                ...T.mono, fontSize: 11, lineHeight: 1.7,
                color: line.includes("RESULT") || line.includes("COMPLETE") ? "#F8CB2E"
                     : line.includes("ERROR")  ? "#ff0090" : "#00f0ff",
              }}>
              {line}
            </motion.p>
          ))}
        </AnimatePresence>
        {lines.length < allLogs.length && (
          <span className="blink" style={{ ...T.mono, fontSize: 12, color: "#00f0ff" }}>█</span>
        )}
      </div>
    </motion.div>
  );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   GALAXY SCREEN
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function GalaxyScreen() {
  const [riddleIndex,   setRiddleIndex]   = useState(0);
  const [traits,        setTraits]        = useState([]);
  const [showTerminal,  setShowTerminal]  = useState(false);
  const [allDone,       setAllDone]       = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  const vw       = useVW();
  const isMobile = vw < 640;

  /* Orbit radius — vw-relative, never bleeds off screen */
  const showOrbit   = allDone || !isMobile;
  const orbitRadius = allDone
    ? Math.min(vw * 0.24, 118)
    : Math.min(vw * 0.20, 112);
  const coreSize     = allDone ? (isMobile ? 110 : 130) : (isMobile ? 82 : 100);
  const coreFontSize = allDone ? (isMobile ? 18  : 22)  : (isMobile ? 14 : 16);

  const handleCorrect = useCallback((trait) => {
    setTraits(p => [...p, trait]);
    setTransitioning(true);
    setTimeout(() => {
      const next = riddleIndex + 1;
      if (next >= RIDDLES.length) setAllDone(true);
      else setRiddleIndex(next);
      setTransitioning(false);
    }, 700);
  }, [riddleIndex]);

  /* Core anchor position */
  const coreTop       = allDone ? "50%" : (isMobile ? "13%" : "50%");
  const coreTransform = allDone
    ? "translate(-50%,-50%)"
    : isMobile ? "translate(-50%, 0)" : "translate(-50%,-50%)";

  return (
    <motion.div
      style={{ ...nebulaStyle }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>

      <div style={scanlinesStyle} />
      <StarField />

      {/* ── CORE ANCHOR (zero-size, centred) ── */}
      <div style={{
        position: "fixed", left: "50%", top: coreTop,
        transform: coreTransform,
        width: 0, height: 0, zIndex: 10, pointerEvents: "none",
        transition: "top 0.8s cubic-bezier(0.34,1.56,0.64,1), transform 0.8s cubic-bezier(0.34,1.56,0.64,1)",
      }}>
        {/* Orbit rings */}
        {showOrbit && traits.length > 0 && (
          <>
            <div className="orbit-cw" style={{
              position: "absolute", top: "50%", left: "50%", borderRadius: "50%",
              width: orbitRadius * 2 + 40, height: orbitRadius * 2 + 40,
              border: "1px solid rgba(248,203,46,0.25)",
              transition: "width 0.6s, height 0.6s",
            }} />
            <div className="orbit-ccw" style={{
              position: "absolute", top: "50%", left: "50%", borderRadius: "50%",
              width: orbitRadius * 2, height: orbitRadius * 2,
              border: "1px dashed rgba(169,16,121,0.35)",
              transition: "width 0.6s, height 0.6s",
            }} />
          </>
        )}

        {/* Orbit words */}
        {showOrbit && traits.map((t, i) => (
          <OrbitWord key={t} word={t} index={i} total={traits.length} radius={orbitRadius} />
        ))}

        {/* Core circle */}
        <div className="core-pulse" style={{
          position: "absolute", top: "50%", left: "50%",
          transform: "translate(-50%,-50%)",
          width: coreSize, height: coreSize, borderRadius: "50%",
          background: "radial-gradient(circle at 38% 32%, #ffe97a, #F8CB2E 52%, #b88a00 100%)",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          zIndex: 15, transition: "width 0.6s, height 0.6s",
        }}>
          <span style={{
            ...T.poppins, fontSize: coreFontSize, fontWeight: 900,
            color: "#2E0249", lineHeight: 1.2, textAlign: "center",
            transition: "font-size 0.5s",
          }}>HADIA</span>
          <AnimatePresence>
            {allDone && (
              <motion.span initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                style={{ ...T.poppins, fontSize: 9, color: "#570861", fontWeight: 700, marginTop: 2 }}>
                ✦ Complete ✦
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Progress strip */}
      {!allDone && (
        <div style={{
          position: "fixed", top: 12, left: "50%", transform: "translateX(-50%)",
          zIndex: 30, textAlign: "center",
        }}>
          <p style={{ ...T.mono, fontSize: 10, letterSpacing: "0.22em",
            color: `rgba(248,203,46,${traits.length > 0 ? 0.7 : 0.35})` }}>
            {traits.length} / {RIDDLES.length} TRAITS
          </p>
          <div style={{ width: 112, height: 2, background: "rgba(255,255,255,0.08)",
            borderRadius: 2, margin: "5px auto 0", overflow: "hidden" }}>
            <motion.div style={{ height: "100%", borderRadius: 2, background: "#F8CB2E", boxShadow: "0 0 8px #F8CB2E" }}
              animate={{ width: `${(traits.length / RIDDLES.length) * 100}%` }}
              transition={{ type: "spring", stiffness: 110 }}
            />
          </div>
        </div>
      )}

      {/* Riddle card */}
      <AnimatePresence mode="wait">
        {!allDone && !transitioning && (
          <RiddleCard key={riddleIndex} riddle={RIDDLES[riddleIndex]}
            index={riddleIndex} total={RIDDLES.length} onCorrect={handleCorrect} />
        )}
      </AnimatePresence>

      {/* All-done */}
      <AnimatePresence>
        {allDone && (
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 160 }}
            style={{
              position: "fixed", bottom: 96, left: 0, right: 0, zIndex: 20,
              display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: "0 24px",
            }}>
            <motion.p
              animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 3, repeat: Infinity }}
              style={{ ...T.poppins, fontSize: 22, fontWeight: 700, color: "#F8CB2E",
                textAlign: "center", textShadow: "0 0 30px rgba(248,203,46,0.6)" }}>
              Galaxy Complete ✦
            </motion.p>
            <p style={{ ...T.poppins, fontSize: 14, color: "rgba(255,255,255,0.5)",
              textAlign: "center", maxWidth: 280, lineHeight: 1.7 }}>
              Every riddle solved. Every trait revealed.<br />This galaxy was always yours, Hadia.
            </p>
            <motion.div
              animate={{ boxShadow: ["0 0 20px rgba(248,203,46,0.2)","0 0 50px rgba(248,203,46,0.5)","0 0 20px rgba(248,203,46,0.2)"] }}
              transition={{ duration: 3, repeat: Infinity }}
              style={{
                background: "rgba(255,255,255,0.04)", backdropFilter: "blur(24px)",
                border: "1px solid rgba(248,203,46,0.3)", borderRadius: 16,
                padding: "12px 24px",
              }}>
              <p style={{ ...T.mono, fontSize: 11, color: "rgba(248,203,46,0.65)", letterSpacing: "0.2em", textAlign: "center" }}>
                {RIDDLES.length} / {RIDDLES.length} — IDENTITY DECRYPTED
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terminal button — fixed bottom-6 right-6 */}
      <motion.button
        onClick={() => setShowTerminal(v => !v)}
        whileTap={{ scale: 0.88 }} whileHover={{ scale: 1.1 }}
        initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.1, type: "spring" }}
        style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 40,
          width: 48, height: 48, borderRadius: "50%", fontSize: 20,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(0,0,0,0.78)", backdropFilter: "blur(14px)",
          border: "1.5px solid rgba(248,203,46,0.38)",
          boxShadow: "0 0 20px rgba(248,203,46,0.18)",
        }}>
        ⌨️
      </motion.button>

      <AnimatePresence>
        {showTerminal && <Terminal onClose={() => setShowTerminal(false)} solved={traits.length} />}
      </AnimatePresence>
    </motion.div>
  );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   ROOT — master viewport wrapper
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
export default function App() {
  const [step, setStep] = useState(1);
  return (
    <>
      <GlobalStyles />
      {/*
        fixed inset-0            → anchored to viewport corners
        width/height: 100%       → full viewport
        display flex             → enables centering
        alignItems/justifyContent center → H+V centre for children
        overflow hidden          → nothing bleeds outside
        background #000          → black base, no flash between steps
      */}
      <div style={{
        position: "fixed", inset: 0,
        width: "100%", height: "100%",
        display: "flex", alignItems: "center", justifyContent: "center",
        overflow: "hidden", background: "#000",
      }}>
        <AnimatePresence mode="wait">
          {step === 1 && <AccessGate   key="gate"   onUnlock={() => setStep(2)} />}
          {step === 2 && <GalaxyScreen key="galaxy" />}
        </AnimatePresence>
      </div>
    </>
  );
}