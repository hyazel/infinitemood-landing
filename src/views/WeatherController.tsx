import { useState, useEffect, useRef, useCallback } from "react";
import AudioManager from "../utils/AudioManager";

// ─── Constants ────────────────────────────────────────────────────────────────

const STATES = ["Calm", "Light", "Rain", "Storm"] as const;
const HOLD_MS = 800;
const HOLD_DELAY_MS = 300; // dead zone before ring starts drawing
const AUTO_STEP_MS = 5 * 60 * 1000;   // Version A: 5 min per step
const AUTO_SINE_MS = 10 * 60 * 1000;  // Version B: 10 min full cycle

// SVG geometry
const DOT_CY_MIN = 62;
const DOT_CY_MAX = 20;
const FILL_Y_MIN  = 65;
const FILL_Y_MAX  = 10;

function posToSvg(pos: number) {
  return {
    dotCy: DOT_CY_MIN + (DOT_CY_MAX - DOT_CY_MIN) * pos,
    fillY: FILL_Y_MIN + (FILL_Y_MAX - FILL_Y_MIN) * pos,
  };
}

function stateScale(pos: number) {
  return 1.0 + pos * 0.48;
}

// ─── HoldRing ─────────────────────────────────────────────────────────────────
// Draws a circular progress ring during the hold gesture.

function HoldRing({ progress }: { progress: number }) {
  const r = 46;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - progress);
  return (
    <svg
      viewBox="0 0 100 100"
      width={140} height={140}
      style={{ position: "absolute", top: -10, left: -10, pointerEvents: "none" }}
    >
      <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(156,53,24,.1)" strokeWidth="1.5" />
      <circle
        cx="50" cy="50" r={r} fill="none"
        stroke="#9C3518" strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        transform="rotate(-90 50 50)"
        style={{ transition: "stroke-dashoffset .05s linear" }}
      />
    </svg>
  );
}

// ─── DropGlyph ────────────────────────────────────────────────────────────────
// Pure visual component.
// pos        : 0→1 normalized
// auto       : whether auto mode is active (visual state)
// onDrag     : called during drag
// onCommit   : called on release
// onAutoToggle: called when hold completes

interface DropGlyphProps {
  pos: number;
  auto: boolean;
  onDrag: (pos: number) => void;
  onCommit: (pos: number) => void;
  onAutoToggle: () => void;
  showFill: boolean;
  isPlaying: boolean;
}

function DropGlyph({ pos, auto, onDrag, onCommit, onAutoToggle, showFill, isPlaying }: DropGlyphProps) {
  const glyphRef  = useRef<HTMLDivElement>(null);
  const dotRef    = useRef<SVGCircleElement>(null);
  const fillRef   = useRef<SVGRectElement>(null);

  const drag = useRef({ active: false, moved: false, startY: 0, startPos: 0 });
  const holdTimer  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdRafRef = useRef<number | null>(null);
  const holdStart  = useRef<number>(0);
  const [holdProgress, setHoldProgress] = useState(0);

  const applySvg = useCallback((p: number) => {
    const { dotCy, fillY } = posToSvg(p);
    dotRef.current?.setAttribute("cy",  dotCy.toFixed(2));
    fillRef.current?.setAttribute("y",  fillY.toFixed(2));
  }, []);

  useEffect(() => {
    if (!drag.current.active) applySvg(pos);
  }, [pos, applySvg]);

  const clamp = (v: number) => Math.max(0, Math.min(1, v));

  // ── Hold logic ──────────────────────────────────────────────────────────────
  const cancelHold = useCallback(() => {
    if (holdTimer.current) { clearTimeout(holdTimer.current); holdTimer.current = null; }
    if (holdRafRef.current) { cancelAnimationFrame(holdRafRef.current); holdRafRef.current = null; }
    setHoldProgress(0);
  }, []);

  const startHold = useCallback(() => {
    holdStart.current = performance.now();
    const tick = () => {
      const elapsed = performance.now() - holdStart.current;
      // Only start drawing ring after dead zone
      const ringElapsed = Math.max(0, elapsed - HOLD_DELAY_MS);
      const p = Math.min(1, ringElapsed / (HOLD_MS - HOLD_DELAY_MS));
      setHoldProgress(p);
      if (p < 1) holdRafRef.current = requestAnimationFrame(tick);
    };
    holdRafRef.current = requestAnimationFrame(tick);
    holdTimer.current = setTimeout(() => {
      cancelHold();
      onAutoToggle();
    }, HOLD_MS);
  }, [cancelHold, onAutoToggle]);

  // ── Drag logic ──────────────────────────────────────────────────────────────
  const begin = useCallback((clientY: number) => {
    drag.current = { active: true, moved: false, startY: clientY, startPos: pos };
    startHold();
    if (glyphRef.current) {
      glyphRef.current.style.transition = "transform .22s cubic-bezier(.34,1.45,.64,1)";
      glyphRef.current.style.transform = `translate(-50%,-50%) scale(${stateScale(pos).toFixed(3)})`;
    }
  }, [pos, startHold]);

  const move = useCallback((clientY: number) => {
    if (!drag.current.active) return;
    const dy = Math.abs(clientY - drag.current.startY);
    if (dy > 6 && !drag.current.moved) {
      drag.current.moved = true;
      cancelHold(); // moved = not a hold
    }
    if (!drag.current.moved) return;

    const delta = (drag.current.startY - clientY) / 120;
    const newPos = clamp(drag.current.startPos + delta);
    applySvg(newPos);

    const rawDelta = drag.current.startY - clientY;
    const lean = Math.max(-3, Math.min(3, -rawDelta * 0.015));
    if (glyphRef.current) {
      glyphRef.current.style.transition = "transform .06s ease";
      glyphRef.current.style.transform = `translate(-50%,-50%) scale(${stateScale(newPos).toFixed(3)}) rotate(${lean.toFixed(1)}deg)`;
    }
    onDrag(newPos);
  }, [applySvg, cancelHold, onDrag]);

  const end = useCallback((clientY: number) => {
    if (!drag.current.active) return;
    const wasDrag = drag.current.moved;
    drag.current.active = false;
    cancelHold();

    if (glyphRef.current) {
      glyphRef.current.style.transition = "transform .5s cubic-bezier(.34,1.45,.64,1)";
      glyphRef.current.style.transform = "translate(-50%,-50%) scale(1)";
    }

    if (wasDrag) {
      const delta = (drag.current.startY - clientY) / 120;
      const newPos = clamp(drag.current.startPos + delta);
      applySvg(newPos);
      onCommit(newPos);
    }
  }, [applySvg, cancelHold, onCommit]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => move(e.clientY);
    const onMouseUp   = (e: MouseEvent) => { if (drag.current.active) end(e.clientY); };
    const onTouchMove = (e: TouchEvent) => { e.preventDefault(); move(e.touches[0].clientY); };
    const onTouchEnd  = (e: TouchEvent) => { if (drag.current.active) end(e.changedTouches[0].clientY); };
    window.addEventListener("mousemove",  onMouseMove);
    window.addEventListener("mouseup",    onMouseUp);
    window.addEventListener("touchmove",  onTouchMove, { passive: false });
    window.addEventListener("touchend",   onTouchEnd);
    return () => {
      window.removeEventListener("mousemove",  onMouseMove);
      window.removeEventListener("mouseup",    onMouseUp);
      window.removeEventListener("touchmove",  onTouchMove);
      window.removeEventListener("touchend",   onTouchEnd);
    };
  }, [move, end]);

  const { dotCy, fillY } = posToSvg(pos);

  return (
    <div style={{ position: "relative", width: 120, height: 120 }}>
      {/* Hold ring */}
      {holdProgress > 0 && <HoldRing progress={holdProgress} />}

      {/* Auto mode ring — slow rotation */}
      {auto && (
        <svg
          viewBox="0 0 100 100" width={140} height={140}
          style={{ position: "absolute", top: -10, left: -10, pointerEvents: "none" }}
        >
          <circle
            cx="50" cy="50" r="46" fill="none"
            stroke="#9C3518" strokeWidth="1"
            strokeDasharray="6 10"
            style={{ animation: "ring-rotate 8s linear infinite", transformOrigin: "50px 50px" }}
          />
        </svg>
      )}

      <div
        ref={glyphRef}
        style={{
          width: 120, height: 120,
          position: "relative", left: "50%", top: "50%",
          transform: "translate(-50%,-50%)",
          cursor: auto ? "default" : "grab",
          userSelect: "none", touchAction: "none",
        }}
        onMouseDown={(e) => { e.stopPropagation(); begin(e.clientY); }}
        onTouchStart={(e) => { e.stopPropagation(); e.preventDefault(); begin(e.touches[0].clientY); }}
      >
        <svg viewBox="0 0 80 80" fill="none" overflow="visible" width="120" height="120">
          <defs>
            <mask id="drop-mask">
              <path d="M40 6 C40 6 14 34 14 52 C14 67 26 76 40 76 C54 76 66 67 66 52 C66 34 40 6 40 6Z" fill="white" />
            </mask>
          </defs>
          {showFill && (
            <rect
              ref={fillRef}
              x="0" y={fillY.toFixed(2)} width="80" height="80"
              fill="rgba(156,53,24,.22)"
              mask="url(#drop-mask)"
            />
          )}
          <path
            d="M40 6 C40 6 14 34 14 52 C14 67 26 76 40 76 C54 76 66 67 66 52 C66 34 40 6 40 6Z"
            stroke={auto ? "#9C3518" : isPlaying ? "rgba(156,53,24,.9)" : "rgba(59,31,16,.8)"}
            strokeWidth="2.5"
            style={{ transition: "stroke .3s ease" }}
          />
          <circle
            ref={dotRef}
            cx="40" cy={dotCy.toFixed(2)} r="5"
            fill="#9C3518"
            style={{ transition: auto ? "cy .8s ease-in-out" : undefined }}
          />
        </svg>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes ring-rotate { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

// ─── useAutoMode ──────────────────────────────────────────────────────────────
// Shared hook. Returns { auto, toggleAuto, pos } and calls onUpdate(pos) as needed.

function useAutoMode(
  initialPos: number,
  mode: "stepped" | "sine",
  onUpdate: (pos: number) => void,
) {
  const [auto, setAuto] = useState(false);
  const [pos, setPos] = useState(initialPos);
  const posRef = useRef(initialPos);
  const autoRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const stepRef = useRef(0);         // Version A: current step index
  const sineStartRef = useRef(0);    // Version B: epoch when sinus started
  const sinePhaseRef = useRef(0);    // Version B: phase offset so we start from current pos

  const stop = useCallback(() => {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
  }, []);

  const startStepped = useCallback(() => {
    // Advance one step immediately, then every AUTO_STEP_MS
    const advance = () => {
      if (!autoRef.current) return;
      stepRef.current = (stepRef.current + 1) % 4;
      const newPos = stepRef.current / 3;
      posRef.current = newPos;
      setPos(newPos);
      onUpdate(newPos);
      rafRef.current = setTimeout(advance, AUTO_STEP_MS) as unknown as number;
    };
    // Start from current step
    stepRef.current = Math.round(posRef.current * 3);
    rafRef.current = setTimeout(advance, AUTO_STEP_MS) as unknown as number;
  }, [onUpdate]);

  const startSine = useCallback(() => {
    // Compute phase so sinus starts at current pos
    // pos = 0.5 + 0.5 * sin(phase) => sin(phase) = (pos - 0.5) / 0.5
    const sinVal = Math.max(-1, Math.min(1, (posRef.current - 0.5) / 0.5));
    sinePhaseRef.current = Math.asin(sinVal);
    sineStartRef.current = performance.now();

    const tick = () => {
      if (!autoRef.current) return;
      const elapsed = (performance.now() - sineStartRef.current) / AUTO_SINE_MS; // 0→1 per cycle
      const angle = sinePhaseRef.current + elapsed * 2 * Math.PI;
      const newPos = 0.5 + 0.5 * Math.sin(angle);
      posRef.current = newPos;
      setPos(newPos);
      onUpdate(newPos);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [onUpdate]);

  const toggleAuto = useCallback(() => {
    const next = !autoRef.current;
    autoRef.current = next;
    setAuto(next);
    if (next) {
      if (mode === "stepped") startStepped();
      else startSine();
    } else {
      stop();
    }
  }, [mode, startStepped, startSine, stop]);

  // Expose a way to update pos from outside (manual drag)
  const setManualPos = useCallback((p: number) => {
    posRef.current = p;
    setPos(p);
  }, []);

  // Cleanup on unmount
  useEffect(() => () => stop(), [stop]);

  return { auto, pos, toggleAuto, setManualPos };
}

// ─── Version A ────────────────────────────────────────────────────────────────

function VersionA({ isPlaying }: { isPlaying: boolean }) {
  const audio = AudioManager.getInstance();

  const sendLevel = useCallback((p: number) => {
    const level = Math.round(p * 3);
    audio.setMeteoTestLevel(level);
  }, [audio]);

  const { auto, pos, toggleAuto, setManualPos } = useAutoMode(0, "stepped", sendLevel);

  const snap = (p: number) => Math.round(p * 3) / 3;

  const handleDrag = useCallback((p: number) => {
    setManualPos(snap(p));
  }, [setManualPos]);

  const handleCommit = useCallback((p: number) => {
    const snapped = snap(p);
    setManualPos(snapped);
    sendLevel(snapped);
  }, [setManualPos, sendLevel]);

  const level = Math.round(pos * 3);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <DropGlyph
        pos={snap(pos)}
        auto={auto}
        onDrag={handleDrag}
        onCommit={handleCommit}
        onAutoToggle={toggleAuto}
        showFill={false}
        isPlaying={isPlaying}
      />
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontStyle: "italic", fontWeight: 300, color: "rgba(59,31,16,.65)", lineHeight: 1 }}>
          {STATES[level]}
        </div>
        <div style={{ fontSize: 9, color: "rgba(59,31,16,.3)", marginTop: 6, letterSpacing: "0.2em" }}>
          meteo_type = {level}{auto ? " · auto" : ""}
        </div>
      </div>
    </div>
  );
}

// ─── Version B ────────────────────────────────────────────────────────────────

function VersionB({ isPlaying }: { isPlaying: boolean }) {
  const audio = AudioManager.getInstance();

  const sendVolume = useCallback((p: number) => {
    audio.setRainVolume(p);
  }, [audio]);

  const { auto, pos, toggleAuto, setManualPos } = useAutoMode(0, "sine", sendVolume);

  const handleDrag = useCallback((p: number) => {
    setManualPos(p);
    audio.setRainVolume(p);
  }, [setManualPos, audio]);

  const handleCommit = useCallback((p: number) => {
    setManualPos(p);
    audio.setRainVolume(p);
  }, [setManualPos, audio]);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <DropGlyph
        pos={pos}
        auto={auto}
        onDrag={handleDrag}
        onCommit={handleCommit}
        onAutoToggle={toggleAuto}
        showFill={true}
        isPlaying={isPlaying}
      />
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif", fontStyle: "italic", fontWeight: 300, color: "rgba(59,31,16,.65)", lineHeight: 1 }}>
          {pos.toFixed(2)}
        </div>
        <div style={{ fontSize: 9, color: "rgba(59,31,16,.3)", marginTop: 6, letterSpacing: "0.2em" }}>
          rain-volume = {pos.toFixed(2)}{auto ? " · auto" : ""}
        </div>
      </div>
    </div>
  );
}

// ─── Main View ────────────────────────────────────────────────────────────────

export default function WeatherController() {
  const audio = AudioManager.getInstance();
  const [isReady, setIsReady] = useState(false);
  const [version, setVersion] = useState<"A" | "B">("A");
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    audio.waitForReady().then(() => setIsReady(true));
  }, [audio]);

  const handleVersionChange = useCallback((v: "A" | "B") => {
    if (v !== version && isPlaying) {
      if (version === "A") audio.stopMeteoTest();
      else audio.stopMeteoSystem();
      setIsPlaying(false);
    }
    setVersion(v);
  }, [audio, version, isPlaying]);

  const handlePlay = useCallback(() => {
    if (version === "A") audio.playMeteoTest();
    else audio.playMeteoSystem();
    setIsPlaying(true);
  }, [audio, version]);

  const handleStop = useCallback(() => {
    if (version === "A") audio.stopMeteoTest();
    else audio.stopMeteoSystem();
    setIsPlaying(false);
  }, [audio, version]);

  return (
    <div style={{
      minHeight: "100vh", background: "#ede9e3", color: "rgba(59,31,16,.8)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      fontFamily: "Manrope, sans-serif", gap: 40, userSelect: "none",
    }}>

      {/* Header */}
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 9, color: "rgba(59,31,16,.4)", marginBottom: 8, letterSpacing: "0.22em", textTransform: "uppercase" }}>
          Sound Design / Test
        </div>
        <div style={{ fontSize: 16, color: "rgba(59,31,16,.7)", fontWeight: 300, letterSpacing: "0.06em" }}>
          Weather Controller
        </div>
        <div style={{ fontSize: 9, color: "rgba(59,31,16,.3)", marginTop: 6, letterSpacing: "0.1em" }}>
          {version === "A" ? "event:/Meteo/Meteo_test · meteo_type 0–3" : "event:/Meteo/Meteo_system · rain-volume 0–1"}
        </div>
      </div>

      {/* Version toggle */}
      <div style={{ display: "flex", gap: 6 }}>
        {(["A", "B"] as const).map((v) => (
          <button key={v} onClick={() => handleVersionChange(v)} style={{
            width: 36, height: 26, borderRadius: 13,
            border: `1px solid ${version === v ? "#9C3518" : "rgba(59,31,16,.2)"}`,
            background: version === v ? "#9C3518" : "rgba(237,233,227,.75)",
            color: version === v ? "#ede9e3" : "rgba(59,31,16,.4)",
            fontSize: 8, fontFamily: "Manrope, sans-serif", letterSpacing: "0.12em",
            cursor: "pointer", transition: "all .2s",
          }}>{v}</button>
        ))}
      </div>

      {/* Slider */}
      {version === "A"
        ? <VersionA isPlaying={isPlaying} />
        : <VersionB isPlaying={isPlaying} />
      }

      {/* Transport */}
      <div style={{ display: "flex", gap: 12 }}>
        <button onClick={handlePlay} disabled={!isReady || isPlaying} style={{
          background: isPlaying ? "rgba(59,31,16,.08)" : "#9C3518",
          color: isPlaying ? "rgba(59,31,16,.3)" : "#ede9e3",
          border: "none", padding: "10px 28px", fontSize: 9,
          fontFamily: "Manrope, sans-serif", letterSpacing: "0.22em",
          textTransform: "uppercase", cursor: isPlaying ? "default" : "pointer", transition: "all .2s",
          minWidth: 88, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          {!isReady && (
            <span style={{
              width: 8, height: 8, borderRadius: "50%",
              border: "1.5px solid rgba(237,233,227,.4)",
              borderTopColor: "#ede9e3",
              display: "inline-block",
              animation: "spin .7s linear infinite",
            }} />
          )}
          {!isReady ? "Loading" : "Play"}
        </button>
        <button onClick={handleStop} disabled={!isPlaying} style={{
          background: "none",
          color: isPlaying ? "rgba(59,31,16,.6)" : "rgba(59,31,16,.2)",
          border: `1px solid ${isPlaying ? "rgba(59,31,16,.25)" : "rgba(59,31,16,.1)"}`,
          padding: "10px 28px", fontSize: 9,
          fontFamily: "Manrope, sans-serif", letterSpacing: "0.22em",
          textTransform: "uppercase", cursor: isPlaying ? "pointer" : "default", transition: "all .2s",
        }}>Stop</button>
      </div>

      {/* Status */}
      <div style={{ fontSize: 8, color: "rgba(59,31,16,.3)", letterSpacing: "0.18em", textTransform: "uppercase" }}>
        {!isReady ? "FMOD initializing..." : isPlaying ? "Playing" : "Stopped"}
      </div>
    </div>
  );
}
