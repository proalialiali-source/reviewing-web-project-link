import { Award, CheckCircle2, Clock, Flame, History, Play, Settings2, Star, Wrench, Zap } from "lucide-react";
import { COURSES_DATA, durationLabel, getCourse, lessonsOf, type Course } from "../data/courses";
import { displayName, progressOf, useStore } from "../lib/store";
import type { Navigate } from "../lib/router";
import Showcase from "./Showcase";
import { AppBadge, ProgressBar, TimelineRuler } from "./ui";

/** تمثيل الكورس كتايم لاين: كل درس = كليب، والمكتمل منها ملوّن */
function CourseTimeline({ course, completed, pct }: { course: Course; completed: Set<string>; pct: number }) {
  return (
    <div dir="ltr" className="rounded-2xl border border-white/10 bg-black/40 p-3">
      <TimelineRuler className="mb-2 opacity-60" />
      <div className="relative space-y-1.5">
        {["V2", "V1", "A1"].map((track, row) => (
          <div key={track} className="flex items-center gap-2">
            <span className="w-5 shrink-0 text-[10px] font-bold text-slate-500">{track}</span>
            <div className="flex h-7 flex-1 gap-[3px]">
              {lessonsOf(course).map((l, i) => {
                const done = completed.has(l.id);
                const color = row === 2 ? course.color2 : course.color;
                const hidden = row === 0 && i % 4 !== 1 && i % 4 !== 2;
                return (
                  <span
                    key={l.id}
                    className="overflow-hidden rounded-[5px] border transition-colors duration-500"
                    style={{
                      flex: 1,
                      visibility: hidden ? "hidden" : "visible",
                      background: done ? `${color}aa` : `${color}1c`,
                      borderColor: done ? color : `${color}33`,
                    }}
                  >
                    {row === 2 && <span className="wave block h-full w-full" style={{ color: done ? "#160f0a" : color }} />}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
        <div className="pointer-events-none absolute inset-y-0 right-0 left-7">
          <span className="absolute -inset-y-1 w-[2px] bg-amber-400 shadow-[0_0_10px_#f59e0b] transition-[left] duration-1000" style={{ left: `calc(${pct}% - 1px)` }} />
        </div>
      </div>
      <p className="mt-2 text-center font-mono text-[11px] text-amber-300/80">
        {pct}% RENDERED
      </p>
    </div>
  );
}

export default function Dashboard({ navigate, openPrefs }: { navigate: Navigate; openPrefs: () => void }) {
  const s = useStore();
  const { profile, completed } = s;
  const favorite = getCourse(profile?.favorite) ?? COURSES_DATA[0];
  const fav = progressOf(favorite, completed);

  const lastCourse = getCourse(s.lastApp);
  const lastLesson = lastCourse && lessonsOf(lastCourse).find((l) => l.id === s.lastByApp[lastCourse.id]);

  const stats = [
    { icon: <Zap size={18} />, label: "نقاط الخبرة", value: `${s.xp} XP`, color: "#EA580C" },
    { icon: <Flame size={18} />, label: "أيام متتالية", value: s.streak, color: "#F59E0B" },
    { icon: <CheckCircle2 size={18} />, label: "دروس مكتملة", value: s.lessonsDone, color: "#FCD34D" },
    { icon: <Award size={18} />, label: "شهاداتك", value: s.finishedApps.length, color: "#FB8F7A" },
  ];

  return (
    <div className="space-y-8">
      {/* الترحيب */}
      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="card relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -end-10 -top-20 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl" />
          <p className="text-sm font-semibold text-cyan-300">● REC — استوديو التعلم شغال</p>
          <h1 className="mt-2 font-display text-3xl font-black leading-tight text-white sm:text-4xl">
            أهلاً {displayName(profile)} <span className="inline-block">🎬</span>
          </h1>
          <p className="mt-2 max-w-md leading-7 text-slate-400">
            {s.lessonsDone ? "كل درس بتخلصه كليب جديد على التايم لاين بتاعك. كمّل!" : "أول كليب على التايم لاين هو أصعب واحد. يلا نبدأ مشهدك الأول."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="tag">المستوى: {profile?.level ?? "مبتدئ"}</span>
            <button type="button" onClick={openPrefs} className="tag cursor-pointer transition hover:border-violet-400/60 hover:text-white">
              <Settings2 size={12} /> تغيير تفضيلاتي
            </button>
            <button type="button" onClick={() => navigate("toolkit")} className="tag cursor-pointer transition hover:border-cyan-400/60 hover:text-white">
              <Wrench size={12} /> أدوات المونتير
            </button>
          </div>
        </div>

        <div className="card flex flex-col justify-center p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-400/10 text-2xl">{s.rank.icon}</span>
            <div>
              <p className="text-xs text-slate-500">رتبتك الحالية</p>
              <p className="font-display text-xl font-black text-white">{s.rank.name}</p>
            </div>
          </div>
          <ProgressBar value={s.rankPct} color="#F59E0B" color2="#EA580C" className="mt-4 h-2" />
          <p className="mt-2 text-xs text-slate-400">
            {s.nextRank ? `باقي ${s.nextRank.min - s.xp} XP للوصول إلى «${s.nextRank.name}»` : "وصلت لأعلى رتبة — إنت مخرج إبداعي بحق!"}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((st) => (
          <div key={st.label} className="card flex items-center gap-3 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: `${st.color}1f`, color: st.color }}>
              {st.icon}
            </span>
            <div className="min-w-0">
              <p className="font-display text-xl font-black text-white">{st.value}</p>
              <p className="truncate text-xs text-slate-500">{st.label}</p>
            </div>
          </div>
        ))}
      </section>

      {lastCourse && lastLesson && (
        <button type="button" onClick={() => navigate("course", lastCourse.id)} className="card flex w-full items-center gap-4 border-amber-400/20 p-4 text-start transition hover:border-amber-400/50">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amber-400 text-black">
            <History size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold text-amber-300">أكمل من حيث توقفت</span>
            <b className="block truncate font-display text-white">{lastLesson.title}</b>
            <span className="text-xs text-slate-500">
              {lastCourse.name} · {lastLesson.duration}
            </span>
          </span>
          <Play size={20} className="shrink-0 rotate-180 text-slate-400" />
        </button>
      )}

      {/* المسار المختار */}
      <section
        className="relative overflow-hidden rounded-[2rem] border p-5 sm:p-8"
        style={{
          borderColor: `${favorite.color}55`,
          background: `radial-gradient(90% 120% at 100% 0%, ${favorite.color}22, transparent 60%), radial-gradient(80% 100% at 0% 100%, ${favorite.color2}22, transparent 60%), #1e1510`,
          boxShadow: `0 30px 80px -40px ${favorite.color}`,
        }}
      >
        <div className="grid items-center gap-6 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-300">
              <Star size={13} fill="currentColor" /> مسارك المختار (الأولوية لك)
            </p>
            <div className="mt-4 flex items-center gap-4">
              <AppBadge course={favorite} size={68} />
              <div className="min-w-0">
                <h2 dir="ltr" className="text-right font-display text-2xl font-black text-white sm:text-3xl">{favorite.name}</h2>
                <p className="text-sm text-slate-400">{favorite.tagline}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="tag">{favorite.difficulty}</span>
              <span className="tag"><Clock size={12} /> {durationLabel(favorite)}</span>
              <span className="tag">{fav.done}/{fav.total} دروس</span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <ProgressBar value={fav.pct} color={favorite.color} color2={favorite.color2} className="h-2" />
              <b className="font-display text-white">{fav.pct}%</b>
            </div>
            <button type="button" onClick={() => navigate("course", favorite.id)} className="btn-primary mt-5 w-full px-8 py-3.5 text-base sm:w-auto">
              <Play size={18} className="rotate-180" fill="currentColor" />
              {fav.pct === 100 ? "راجع الدروس" : "ابدأ / أكمل التعلم الآن"}
            </button>
          </div>
          <CourseTimeline course={favorite} completed={completed} pct={fav.pct} />
        </div>
      </section>

      <Showcase navigate={navigate} />
    </div>
  );
}
