import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { cn } from "../utils/cn";
import Snowfall from "./Snowfall";

const U = 48;
const DECK_W = 15 * U;
const DECK_H = 5 * U;

type Key = { id: string; label: string; x: number; y: number; w: number };

const ROWS: [string, string, number?][][] = [
  [["esc", "Esc"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["0", "0"], ["-", "−"], ["=", "="], ["bs", "⌫", 2]],
  [["tab", "Tab", 1.5], ["q", "Q"], ["w", "W"], ["e", "E"], ["r", "R"], ["t", "T"], ["y", "Y"], ["u", "U"], ["i", "I"], ["o", "O"], ["p", "P"], ["[", "["], ["]", "]"], ["\\", "\\", 1.5]],
  [["caps", "Caps", 1.75], ["a", "A"], ["s", "S"], ["d", "D"], ["f", "F"], ["g", "G"], ["h", "H"], ["j", "J"], ["k", "K"], ["l", "L"], [";", ";"], ["'", "'"], ["enter", "Enter ↵", 2.25]],
  [["shift", "⇧ Shift", 2.25], ["z", "Z"], ["x", "X"], ["c", "C"], ["v", "V"], ["b", "B"], ["n", "N"], ["m", "M"], [",", ","], [".", "."], ["/", "/"], ["rshift", "⇧ Shift", 2.75]],
  [["ctrl", "Ctrl", 1.25], ["win", "⌘", 1.25], ["alt", "Alt", 1.25], ["space", "Space", 6.25], ["ralt", "Alt", 1.25], ["clap", "🎬", 1.25], ["fn", "Fn", 1.25], ["rctrl", "Ctrl", 1.25]],
];

const KEYS: Key[] = ROWS.flatMap((row, y) => {
  let x = 0;
  return row.map(([id, label, w = 1]) => {
    const k = { id, label, x: x * U, y: y * U, w: w * U };
    x += w;
    return k;
  });
});

/** المفاتيح الطائرة: الارتفاع والميل ووظيفة كل اختصار */
const FLOAT: Record<string, { z: number; r: number; hint: string }> = {
  ctrl: { z: 110, r: -8, hint: "+K قص" },
  k: { z: 140, r: 7, hint: "إيقاف" },
  c: { z: 165, r: -10, hint: "المقص" },
  v: { z: 105, r: 9, hint: "تحديد" },
  space: { z: 80, r: 2, hint: "تشغيل" },
  j: { z: 90, r: -6, hint: "رجوع" },
  l: { z: 100, r: 8, hint: "تقديم" },
  m: { z: 135, r: -5, hint: "ماركر" },
};

const ACCENT = new Set(["ctrl", "clap", "esc", "enter", "space"]);

function Keyboard({ act }: { act: number }) {
  return (
    <div className="kb-deck" style={{ width: DECK_W, height: DECK_H }}>
      <div className="kb-base" />
      <div className="kb-under" />
      {KEYS.map((k) => {
        const f = FLOAT[k.id];
        const up = act === 1 && !!f;
        return (
          <div key={k.id} className="kb-slot" style={{ left: k.x, top: k.y, width: k.w, height: U }}>
            <span className={cn("kb-glow", up && "kb-glow-hot")} />
            {f && <span className={cn("kb-shadow", up && "on")} />}
            {f && (
              <span className={cn("kb-stem", up && "on")}>
                <i />
                <i />
              </span>
            )}
            <div className="kb-lift" style={{ transform: up ? `translate3d(0,0,${f.z}px) rotateZ(${f.r}deg)` : "translate3d(0,0,0)" }}>
              <div className={cn("kb-bob", up && "on")} style={{ animationDelay: `${-(k.x % 7) / 3}s` }}>
                <div
                  className={cn("kb-cap", ACCENT.has(k.id) && "accent", up && "hot", k.id === "ctrl" && act === 0 && "hero", act === 3 && "ripple")}
                  style={{ "--delay": `${(k.x + k.y) / 700}s` } as CSSProperties}
                >
                  <span className="kb-front" />
                  <span className="kb-back" />
                  <span className="kb-left" />
                  <span className="kb-right" />
                  <span className="kb-top">
                    {k.id === "ctrl" && act === 0 ? <b>🎬 Ctrl</b> : <b>{k.label}</b>}
                    {up && <small dir="rtl">{f.hint}</small>}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const SPECS = [
  ["01", "القص والإيقاع", "تحكم كامل في التايم لاين والـ Speed Ramp"],
  ["02", "التحريك والـ Keyframes", "موشن جرافيك وانتقالات سينمائية"],
  ["03", "التلوين السينمائي", "تصحيح ألوان و LUTs احترافية"],
  ["04", "هندسة الصوت", "مؤثرات SFX وميكساج نقي"],
];

function Anatomy() {
  return (
    <div className="anatomy">
      <svg className="anatomy-lines" viewBox="0 0 960 440" aria-hidden>
        {/* البطاقات: 01 و03 يمين، 02 و04 يسار */}
        {[
          "M660 95 H590 L510 110",
          "M300 95 H370 L440 180",
          "M660 325 H590 L515 270",
          "M300 325 H370 L450 335",
        ].map((d, i) => {
          const end = d.split("L")[1].trim().split(" ");
          return (
            <g key={d} style={{ animationDelay: `${0.35 + i * 0.12}s` }} className="callout-in">
              <path d={d} fill="none" stroke="#fcd34d" strokeWidth="1" />
              <circle cx={end[0]} cy={end[1]} r="4" fill="#fcd34d" />
              <circle cx={end[0]} cy={end[1]} r="10" fill="#f59e0b" opacity="0.25" />
            </g>
          );
        })}
      </svg>

      <div className="switch" aria-hidden>
        <div className="layer l-cap">
          <span>▶</span>
        </div>
        <div className="layer l-stem">
          <i />
          <i />
        </div>
        <div className="layer l-spring">
          <i />
          <i />
          <i />
        </div>
        <div className="layer l-house" />
        <div className="layer l-pcb" />
      </div>

      <ul className="specs">
        {SPECS.map(([n, title, text], i) => (
          <li key={n} className={`spec spec-${i + 1} callout-in`} style={{ animationDelay: `${0.25 + i * 0.12}s` }}>
            <span dir="ltr">{n} //</span>
            <b>{title}</b>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

const DURATIONS = [2100, 2600, 3800];

export default function Intro({ onLeave, onDone, snow }: { onLeave: () => void; onDone: () => void; snow: boolean }) {
  const [act, setAct] = useState(0);
  const [pulled, setPulled] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  const lock = useRef(0);
  const touch = useRef(0);
  const exit = useRef(0);

  const finish = useCallback(() => {
    if (exit.current) return;
    setLeaving(true);
    onLeave();
    exit.current = window.setTimeout(onDone, 900);
  }, [onLeave, onDone]);

  const step = useCallback((d: number) => {
    const now = Date.now();
    if (now - lock.current < 650) return;
    lock.current = now;
    setPulled(true);
    setAct((a) => Math.max(0, Math.min(3, a + d)));
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => setPulled(true), 650);
    const resize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("resize", resize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", resize);
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    if (act > 2) return;
    const t = window.setTimeout(() => setAct(act + 1), DURATIONS[act]);
    return () => clearTimeout(t);
  }, [act]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "PageDown") step(1);
      else if (e.key === "ArrowUp" || e.key === "ArrowRight" || e.key === "PageUp") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish, step]);

  const { w, h } = size;
  const wide = w >= 900;
  const k = wide ? Math.min(1.1, (w * 0.54) / 820, h / 620) : Math.min(0.85, w / 790, h / 1300);

  // مكان الكيبورد وزاوية الكاميرا في كل مشهد
  const ctrl = KEYS.find((x) => x.id === "ctrl")!;
  const focusX = DECK_W / 2 - (ctrl.x + ctrl.w / 2);
  const focusY = DECK_H / 2 - (ctrl.y + U / 2);
  const poses = [
    { x: wide ? -w * 0.2 : 0, y: wide ? 20 : h * 0.14, s: wide ? k : Math.min(w / 660, h / 1200), rx: wide ? 50 : 38, rz: wide ? -20 : -55, fx: 0, fy: 0 },
    { x: wide ? w * 0.2 : 0, y: wide ? 80 : h * 0.17, s: wide ? k * 0.95 : Math.min(w / 800, h / 1350), rx: wide ? 56 : 40, rz: wide ? 16 : 52, fx: 0, fy: 0 },
    { x: 0, y: h * 0.3, s: k * 0.8, rx: 68, rz: 0, fx: 0, fy: 0 },
    { x: 0, y: h * (wide ? 0.21 : 0.2), s: wide ? Math.min(1.1, h / 700, w / 950) : Math.min(0.85, w / 760, h / 900), rx: 48, rz: 0, fx: 0, fy: 0 },
  ];
  const p = act === 0 && !pulled ? { x: 0, y: 0, s: wide ? 5 : 3.4, rx: 28, rz: -6, fx: focusX, fy: focusY } : poses[act];

  return createPortal(
    <div
      className={cn("intro", leaving && "intro-out")}
      role="dialog"
      aria-modal="true"
      aria-label="التتر الافتتاحي"
      onWheel={(e) => Math.abs(e.deltaY) > 15 && step(e.deltaY > 0 ? 1 : -1)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientY)}
      onTouchEnd={(e) => {
        const d = touch.current - e.changedTouches[0].clientY;
        if (Math.abs(d) > 45) step(d > 0 ? 1 : -1);
      }}
    >
      {snow && <Snowfall />}

      <div className={cn("kb-stage", act === 2 && "dim")}>
        <div className="kb-camera" style={{ transform: `translate3d(${p.x}px, ${p.y}px, 0)` }}>
          <div
            className="kb-rig"
            dir="ltr"
            style={{
              width: DECK_W,
              height: DECK_H,
              marginLeft: -DECK_W / 2,
              marginTop: -DECK_H / 2,
              transform: `scale(${p.s}) rotateX(${p.rx}deg) rotateZ(${p.rz}deg) translate3d(${p.fx}px, ${p.fy}px, 0px)`,
            }}
          >
            <Keyboard act={act} />
          </div>
        </div>
      </div>

      {act === 0 && pulled && (
        <div key="a1" className="intro-copy side-right">
          <span className="eyebrow">أكاديمية احتراف المونتاج // <bdi>24 FPS • 4K</bdi></span>
          <h1>الدقة في كل كادر</h1>
          <p>رحلتك من أول قصّة في التايم لاين... لحد الاحتراف الكامل على الموبايل والكمبيوتر.</p>
        </div>
      )}
      {act === 1 && (
        <div key="a2" className="intro-copy side-left">
          <span className="eyebrow">اختصارات المونتير</span>
          <h1>اكسر المألوف في المونتاج</h1>
          <p>كل اختصار وحركة بتفرق في إحساس المشاهد.</p>
        </div>
      )}
      {act === 2 && <Anatomy />}
      {act === 3 && (
        <div key="a4" className="intro-copy center">
          <h1>صُمّم لصناعة مونتير مختلف</h1>
          <button type="button" autoFocus onClick={finish} className="intro-cta">
            ابدأ رحلتك الآن ←
          </button>
        </div>
      )}
      {act === 3 && <span className="shockwave" aria-hidden />}

      <button type="button" onClick={finish} className="intro-skip">
        تخطي التتر ⏭
      </button>

      <div className="intro-controls">
        {[0, 1, 2, 3].map((i) => (
          <button key={i} type="button" aria-label={`المشهد ${i + 1}`} aria-current={act === i} onClick={() => { setPulled(true); setAct(i); }} className={cn("intro-dot", act === i && "on")} />
        ))}
        {act < 3 && (
          <button type="button" onClick={() => step(1)} className="intro-next">
            التالي ↓
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}
