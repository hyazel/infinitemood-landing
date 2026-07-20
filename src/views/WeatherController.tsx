import { useState, useEffect, useCallback, useRef } from "react";
import AudioManager from "../utils/AudioManager";

// --- Types ---

type MeteoLevel = 0 | 1 | 2 | 3;

const STATES: string[] = ["Calm", "Light", "Rain", "Storm"];
const STEPS = STATES.length - 1; // 3

// SVG constants (from interactions-1ab.html)
const DOT_MIN = 62; // cy at level 0
const DOT_MAX = 20; // cy at level 3
const FILL_Y_MAX = 65; // rect y at level 0
const FILL_Y_MIN = 10; // rect y at level 3

function levelToRatio(level: number) {
  return level / STEPS;
}

function stateScale(s: number) {
  return 1.0 + s * 0.16;
}

// --- Drop Glyph ---

interface DropGlyphProps {
  level: MeteoLevel;
  onCommit: (level: MeteoLevel) => void;
  onDrag: (level: MeteoLevel) => void;
  isPlaying: boolean;
  showFill: boolean;
  snapped: boolean;
}

function DropGlyph({ level, onCommit, onDrag, isPlaying, showFill, snapped }: DropGlyphProps) {
  const glyphRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{
    active: boolean;
    startY: number;
    startLevel: number;
    pendingLevel: MeteoLevel;
    pendingPos: number; // continuous position for version B
    lastPos: number;    // last released continuous position (version B)
  }>({ active: false, startY: 0, startLevel: 0, pendingLevel: 0, pendingPos: 0, lastPos: 0 });

  const dotRef = useRef<SVGCircleElement>(null);
  const fillRef = useRef<SVGRectElement>(null);
  const [pulsing, setPulsing] = useState(false);

  // Sync dot + fill to committed level — only when not dragging, and only in snapped mode
  useEffect(() => {
    if (dragState.current.active) return;
    if (!snapped) return; // version B: position managed entirely by drag
    const ratio = levelToRatio(level);
    dotRef.current?.setAttribute("cy", String(DOT_MIN + (DOT_MAX - DOT_MIN) * ratio));
    fillRef.current?.setAttribute("y", String(FILL_Y_MAX + (FILL_Y_MIN - FILL_Y_MAX) * ratio));
  }, [level, snapped]);

  const begin = useCallback((y: number) => {
    const startPos = snapped ? level : dragState.current.lastPos;
    dragState.current = { ...dragState.current, active: true, startY: y, startLevel: startPos, pendingLevel: level, pendingPos: startPos };
    if (glyphRef.current) {
      glyphRef.current.style.transition = "transform .22s cubic-bezier(.34,1.45,.64,1)";
      glyphRef.current.style.transform = `translate(-50%,-50%) scale(${stateScale(startPos)})`;
    }
  }, [level, snapped]);

  const move = useCallback((y: number) => {
    if (!dragState.current.active) return;
    const { startY, startLevel } = dragState.current;
    const rawDelta = (startY - y) / 40;
    // Visual-only: fluid position
    const pos = Math.max(0, Math.min(STEPS, startLevel + rawDelta));
    const lo = Math.floor(pos);
    const hi = Math.min(STEPS, lo + 1);
    const frac = pos - lo;
    const sc = stateScale(lo) * (1 - frac) + stateScale(hi) * frac;
    const lean = Math.max(-3, Math.min(3, -rawDelta * 0.9));

    if (glyphRef.current) {
      glyphRef.current.style.transition = "transform .06s ease";
      glyphRef.current.style.transform = `translate(-50%,-50%) scale(${sc.toFixed(3)}) rotate(${lean.toFixed(1)}deg)`;
    }

    // Fill + dot follow drag visually (no snap yet)
    const fracStep = pos - Math.round(pos);
    const baseY = FILL_Y_MAX + (FILL_Y_MIN - FILL_Y_MAX) * (pos / STEPS);
    fillRef.current?.setAttribute("y", (baseY + fracStep * 2).toFixed(1));
    const dotY = DOT_MIN + (DOT_MAX - DOT_MIN) * (pos / STEPS);
    dotRef.current?.setAttribute("cy", dotY.toFixed(1));

    // Track pending level — snapped (A) or continuous (B)
    const pendingSnapped = Math.max(0, Math.min(STEPS, Math.round(pos))) as MeteoLevel;
    dragState.current.pendingPos = pos;
    if (snapped) {
      if (pendingSnapped !== dragState.current.pendingLevel) {
        dragState.current.pendingLevel = pendingSnapped;
        onDrag(pendingSnapped);
      }
    } else {
      dragState.current.pendingLevel = pendingSnapped;
      onDrag(pendingSnapped);
    }
  }, []);

  const end = useCallback(() => {
    if (!dragState.current.active) return;
    const { startLevel, pendingLevel, pendingPos } = dragState.current;
    const changed = pendingLevel !== startLevel;
    dragState.current.active = false;

    if (glyphRef.current) {
      glyphRef.current.style.transition = "transform .5s cubic-bezier(.34,1.45,.64,1)";
      glyphRef.current.style.transform = "translate(-50%,-50%) scale(1)";
    }

    // Version B: leave dot + fill exactly where released (continuous pos)
    // Version A: snap to integer position
    const finalPos = snapped ? pendingLevel : pendingPos;
    dragState.current.lastPos = finalPos;
    const finalRatio = finalPos / STEPS;
    const finalDotY = DOT_MIN + (DOT_MAX - DOT_MIN) * finalRatio;
    const finalFillY = FILL_Y_MAX + (FILL_Y_MIN - FILL_Y_MAX) * finalRatio;
    dotRef.current?.setAttribute("cy", finalDotY.toFixed(1));
    fillRef.current?.setAttribute("y", finalFillY.toFixed(1));

    if (changed) {
      setPulsing(true);
      setTimeout(() => setPulsing(false), 420);
    }

    // Commit to audio only on release
    onCommit(pendingLevel);
  }, [onCommit]);

  // Mouse events
  useEffect(() => {
    const onMove = (e: MouseEvent) => { if (dragState.current.active) move(e.clientY); };
    const onUp = () => { if (dragState.current.active) end(); };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [move, end]);

  // Touch events
  useEffect(() => {
    const onMove = (e: TouchEvent) => { if (dragState.current.active) move(e.touches[0].clientY); };
    const onUp = () => { if (dragState.current.active) end(); };
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, [move, end]);

  return (
    <div
      ref={glyphRef}
      style={{
        width: "120px",
        height: "120px",
        cursor: "grab",
        userSelect: "none",
        touchAction: "none",
        transform: "translate(-50%,-50%)",
        position: "relative",
        left: "50%",
        top: "50%",
      }}
      onMouseDown={(e) => { e.stopPropagation(); begin(e.clientY); }}
      onTouchStart={(e) => { e.stopPropagation(); e.preventDefault(); begin(e.touches[0].clientY); }}
    >
      <svg viewBox="0 0 80 80" fill="none" overflow="visible" width="120" height="120">
        <defs>
          <mask id="mask-meteo-test">
            <path
              d="M40 6 C40 6 14 34 14 52 C14 67 26 76 40 76 C54 76 66 67 66 52 C66 34 40 6 40 6Z"
              fill="white"
            />
          </mask>
        </defs>
        {showFill && (
          <rect
            ref={fillRef}
            x="0"
            y={String(FILL_Y_MAX)}
            width="80"
            height="80"
            fill="rgba(156,53,24,.22)"
            mask="url(#mask-meteo-test)"
          />
        )}
        <path
          d="M40 6 C40 6 14 34 14 52 C14 67 26 76 40 76 C54 76 66 67 66 52 C66 34 40 6 40 6Z"
          stroke={isPlaying ? "rgba(156,53,24,.9)" : "rgba(59,31,16,.8)"}
          strokeWidth="2.5"
          style={{ transition: "stroke 0.3s ease" }}
        />
        <circle
          ref={dotRef}
          cx="40"
          cy={String(DOT_MIN)}
          r="5"
          fill="#9C3518"
          style={{
            transformBox: "fill-box",
            transformOrigin: "50% 50%",
            animation: pulsing ? "dot-pulse .4s cubic-bezier(.34,1.45,.64,1) forwards" : "none",
          }}
        />
      </svg>
      <style>{`
        @keyframes dot-pulse {
          0%  { transform: scale(1); }
          35% { transform: scale(1.7); }
          100%{ transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

// --- Main View ---

export default function WeatherController() {
  const audio = AudioManager.getInstance();

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [meteoLevel, setMeteoLevelState] = useState<MeteoLevel>(0);
  const [displayLevel, setDisplayLevel] = useState<MeteoLevel>(0);
  const [version, setVersion] = useState<"A" | "B">("A");

  useEffect(() => {
    audio.waitForReady().then(() => setIsReady(true));
  }, [audio]);

  const handlePlay = useCallback(() => {
    audio.playMeteoTest();
    audio.setMeteoTestLevel(meteoLevel);
    setIsPlaying(true);
  }, [audio, meteoLevel]);

  const handleStop = useCallback(() => {
    audio.stopMeteoTest();
    setIsPlaying(false);
  }, [audio]);

  // Called only on drag release
  const handleCommit = useCallback(
    (level: MeteoLevel) => {
      setMeteoLevelState(level);
      setDisplayLevel(level);
      if (isPlaying) {
        audio.setMeteoTestLevel(level);
      }
    },
    [audio, isPlaying]
  );

  // Called during drag for label feedback only
  const handleDrag = useCallback((level: MeteoLevel) => {
    setDisplayLevel(level);
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#ede9e3",
        color: "rgba(59,31,16,.8)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Manrope, sans-serif",
        gap: "48px",
        userSelect: "none",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "9px", color: "rgba(59,31,16,.4)", marginBottom: "8px", letterSpacing: "0.22em", textTransform: "uppercase" }}>
          Sound Design / Test
        </div>
        <div style={{ fontSize: "16px", color: "rgba(59,31,16,.7)", fontWeight: 300, letterSpacing: "0.06em" }}>
          Weather Controller
        </div>
        <div style={{ fontSize: "9px", color: "rgba(59,31,16,.3)", marginTop: "6px", letterSpacing: "0.1em" }}>
          event:/Meteo/Meteo_test
        </div>
      </div>

      {/* Version toggle */}
      <div style={{ display: "flex", gap: "6px" }}>
        {(["A", "B"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setVersion(v)}
            style={{
              width: "36px",
              height: "26px",
              borderRadius: "13px",
              border: `1px solid ${version === v ? "#9C3518" : "rgba(59,31,16,.2)"}`,
              background: version === v ? "#9C3518" : "rgba(237,233,227,.75)",
              color: version === v ? "#ede9e3" : "rgba(59,31,16,.4)",
              fontSize: "8px",
              fontFamily: "Manrope, sans-serif",
              letterSpacing: "0.12em",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {v}
          </button>
        ))}
      </div>

      {/* Drop Glyph */}
      <div style={{ position: "relative", width: "120px", height: "120px" }}>
        <DropGlyph
          level={meteoLevel}
          onCommit={handleCommit}
          onDrag={handleDrag}
          isPlaying={isPlaying}
          showFill={version === "B"}
          snapped={version === "A"}
        />
      </div>

      {/* State label */}
      <div style={{ textAlign: "center", minHeight: "48px" }}>
        <div style={{ fontSize: "28px", fontFamily: "Cormorant Garamond, serif", fontStyle: "italic", fontWeight: 300, color: "rgba(59,31,16,.65)", letterSpacing: "0.06em", lineHeight: 1 }}>
          {STATES[displayLevel]}
        </div>
        <div style={{ fontSize: "9px", color: "rgba(59,31,16,.3)", marginTop: "6px", letterSpacing: "0.2em" }}>
          meteo_type = {meteoLevel}
        </div>
      </div>

      {/* Transport */}
      <div style={{ display: "flex", gap: "12px" }}>
        <button
          onClick={handlePlay}
          disabled={!isReady || isPlaying}
          style={{
            background: isPlaying ? "rgba(59,31,16,.08)" : "#9C3518",
            color: isPlaying ? "rgba(59,31,16,.3)" : "#ede9e3",
            border: "none",
            padding: "10px 28px",
            fontSize: "9px",
            fontFamily: "Manrope, sans-serif",
            fontWeight: 400,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            cursor: isPlaying ? "default" : "pointer",
            transition: "all 0.2s",
          }}
        >
          Play
        </button>
        <button
          onClick={handleStop}
          disabled={!isPlaying}
          style={{
            background: "none",
            color: isPlaying ? "rgba(59,31,16,.6)" : "rgba(59,31,16,.2)",
            border: `1px solid ${isPlaying ? "rgba(59,31,16,.25)" : "rgba(59,31,16,.1)"}`,
            padding: "10px 28px",
            fontSize: "9px",
            fontFamily: "Manrope, sans-serif",
            fontWeight: 400,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            cursor: isPlaying ? "pointer" : "default",
            transition: "all 0.2s",
          }}
        >
          Stop
        </button>
      </div>

      {/* Status */}
      <div style={{ fontSize: "8px", color: "rgba(59,31,16,.3)", letterSpacing: "0.18em", textTransform: "uppercase" }}>
        {!isReady ? "FMOD initializing..." : isPlaying ? "Playing" : "Stopped"}
      </div>
    </div>
  );
}
