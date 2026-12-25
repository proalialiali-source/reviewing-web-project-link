import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { COURSES_DATA, durationLabel, getCourse, type Course, type Platform } from "../data/courses";
import { progressOf, useStore } from "../lib/store";
import type { Navigate } from "../lib/router";
import { cn } from "../utils/cn";
import { AppBadge, Chips, ProgressBar } from "./ui";

const vars = (c: Course, i = 0) => ({ "--c": c.color, "--c2": c.color2, "--d": `${i * 90}ms` }) as CSSProperties;

function Tube({ course, big }: { course: Course; big?: boolean }) {
  return (
    <span className={cn("tube", big && "tube-big")} aria-hidden>
      <span className="tube-ring" />
      <span className="tube-glass">
        <span className="tube-beam" />
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} className="spark" style={{ left: `${14 + ((i * 37) % 72)}%`, animationDelay: `${((i * 0.29) % 1.8).toFixed(2)}s` }} />
        ))}
        <span className="emblem">
          <AppBadge course={course} size={big ? 108 : 78} />
        </span>
      </span>
      <span className="tube-base" />
    </span>
  );
}

function Focus({ course, favorite, onClose, navigate }: { course: Course; favorite: boolean; onClose: () => void; navigate: Navigate }) {
  const { completed, certs } = useStore();
  const { pct, done, total } = progressOf(course, completed);
  const back = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    back.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      prevFocus?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return createPortal(
    <div className="focus-view" role="dialog" aria-modal="true" aria-label={course.name} style={vars(course)}>
      <div className="focus-inner">
        <header className="text-center">
          {favorite && <span className="crown">👑 مسارك المفضل ⭐</span>}
          <h2 dir="ltr" className="mt-2 font-display text-2xl font-black uppercase text-white sm:text-4xl">{course.name}</h2>
          <p className="mt-1 text-sm text-slate-300">{course.tagline}</p>
        </header>

        <div className="focus-stage">
          <div className="focus-center">
            <Tube course={course} big />
            <span className="pedestal" />
          </div>
          <div className="callout callout-1">
            <span dir="ltr">01</span>
            <small>مستوى الكورس</small>
            <b>{course.difficulty}</b>
          </div>
          <div className="callout callout-2">
            <span dir="ltr">02</span>
            <small>الدروس والساعات</small>
            <b>{total} دروس · {durationLabel(course)}</b>
          </div>
          <div className="callout callout-3">
            <span dir="ltr">03</span>
            <small>الإنجاز والشهادة</small>
            <b>{pct}% · {certs[course.id] && pct === 100 ? "الشهادة جاهزة 🏆" : `باقي ${total - done} دروس للشهادة`}</b>
            <ProgressBar value={pct} color={course.color} color2={course.color2} className="mt-2" />
          </div>
        </div>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={() => navigate("course", course.id)} className="btn-gold px-8 py-3 text-base">
            دخول الكورس الآن ←
          </button>
          {pct === 100 && (
            <button type="button" onClick={() => navigate("certificates", course.id)} className="btn-ghost justify-center">
              عرض الشهادة
            </button>
          )}
          <button ref={back} type="button" onClick={onClose} className="btn-ghost justify-center">
            العودة لغرفة الكبسولات
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const TICKER = ["تعلم من الصفر للاحتراف", "مسارات للموبايل والكمبيوتر", "تتبع ذكي للتقدم", "شهادات تحفيزية فورية", "مكتبة اختصارات وأدوات المونتير"];

export default function Showcase({ navigate }: { navigate: Navigate }) {
  const { profile, completed } = useStore();
  const [filter, setFilter] = useState<"all" | Platform>("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [centered, setCentered] = useState<string | null>(null);
  const row = useRef<HTMLDivElement>(null);
  const close = useRef(() => setSelected(null)).current;

  const rank = (c: Course) => (c.id === profile?.favorite ? 2 : c.platform === profile?.device ? 1 : 0);
  const list = COURSES_DATA.filter((c) => filter === "all" || c.platform === filter).sort((a, b) => rank(b) - rank(a));
  const current = getCourse(selected ?? undefined);

  // على الموبايل: الكبسولة التي في المنتصف تُضاء تلقائياً
  useEffect(() => {
    const root = row.current!;
    root.scrollTo({ left: 0 });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCentered((e.target as HTMLElement).dataset.id!)),
      { root, rootMargin: "0px -40% 0px -40%", threshold: 0 },
    );
    root.querySelectorAll("[data-id]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [filter]);

  return (
    <section className="showroom" aria-labelledby="showroom-title">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="showroom-title" className="section-title">غرفة مسارات البرامج</h2>
          <p className="text-sm text-slate-400">كل البرامج مفتوحة ليك، اختار وجرّب في أي وقت.</p>
        </div>
        <Chips
          value={filter}
          onChange={setFilter}
          items={[
            { id: "all", label: "الكل" },
            { id: "mobile", label: "الموبايل 📱" },
            { id: "pc", label: "الكمبيوتر 💻" },
          ]}
        />
      </div>

      <div ref={row} key={filter} className={cn("capsules no-scrollbar", current && "has-selection")}>
        {list.map((c, i) => {
          const fav = c.id === profile?.favorite;
          const { pct } = progressOf(c, completed);
          return (
            <button key={c.id} data-id={c.id} type="button" onClick={() => setSelected(c.id)} className={cn("capsule", centered === c.id && "centered")} style={vars(c, i)}>
              <span className="flex h-7 items-end justify-center">{fav && <span className="crown">👑 مسارك المفضل ⭐</span>}</span>
              <span className="relative block">
                <Tube course={c} />
                <span className="plate" dir="ltr">{c.name}</span>
              </span>
              <b className="mt-3 block font-display text-sm text-white">{c.arabicName}</b>
              <span className="block text-xs text-slate-400">
                {c.platform === "mobile" ? "📱" : "💻"} {c.difficulty} · {pct}%
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-center text-xs text-amber-200/70">مرّر المؤشر على أي كبسولة لإضاءتها · اضغط لفتح المسار</p>

      <div className="ticker" dir="ltr">
        <div className="ticker-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="ticker-copy" aria-hidden={copy === 1}>
              {[...TICKER, ...TICKER].map((t, i) => (
                <span key={i} dir="rtl">
                  {t} <em>✦</em>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {current && <Focus course={current} favorite={current.id === profile?.favorite} onClose={close} navigate={navigate} />}
    </section>
  );
}
