import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Dumbbell,
  Flame,
  Play,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { ROADMAPS, getAllTopicsFlat } from '../data/curriculum/catalog';
import { ROADMAP_THEMES } from '../data/curriculum/themes';
import { getAuthoredTopicKeys } from '../data/contentRegistry';
import { HeroAnimeBackdrop, RankCrest, RoadmapEmblem } from '../components/anime/AnimeArtwork';

export default function DashboardPage() {
  const {
    state,
    xp,
    rankInfo,
    roadmapStats,
    totalTopics,
    totalCompleted,
    totalSolved,
  } = useProgress();

  const allTopics = useMemo(() => getAllTopicsFlat(), []);
  const authoredCount = useMemo(() => getAuthoredTopicKeys().length, []);

  const overallPercent = totalTopics > 0 ? Math.round((totalCompleted / totalTopics) * 100) : 0;

  const continueTarget = state.lastVisited
    ? `/roadmap/${state.lastVisited.roadmapId}/${state.lastVisited.moduleId}/${state.lastVisited.topicId}`
    : '/roadmap/python/fundamentals/variables';

  const continueLabel = state.lastVisited
    ? `Continue: ${state.lastVisited.title}`
    : 'Start Learning: Python Variables';

  const bookmarkedList = useMemo(() => {
    const map = new Map(allTopics.map((t) => [t.key, t]));
    return state.bookmarkedTopics.map((k) => map.get(k)).filter(Boolean);
  }, [allTopics, state.bookmarkedTopics]);

  const nextRankXp = rankInfo.next ? rankInfo.next.minXp : rankInfo.current.minXp;
  const prevRankXp = rankInfo.current.minXp;
  const rankProgressPct = rankInfo.next
    ? Math.min(100, Math.round(((xp - prevRankXp) / (nextRankXp - prevRankXp)) * 100))
    : 100;

  return (
    <div className="space-y-8">
      {/* Anime Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#10121e] sm:p-8"
      >
        <HeroAnimeBackdrop variant="dashboard" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Personal Coding Academy • {authoredCount} Interactive Lessons Ready</span>
            </div>
            <h1 className="font-anime text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Welcome back, {state.userName}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Master Frontend, Python, DSA, and AI Engineering with crystal-clear theory, visual breakdowns, and real browser-based practice.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={continueTarget}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-fuchsia-500"
              >
                <Play className="h-4 w-4 fill-current" />
                {continueLabel}
              </Link>
              <Link
                to="/practice"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Dumbbell className="h-4 w-4 text-amber-400" />
                Practice Arena
              </Link>
            </div>
          </div>

          {/* Rank Badge Card */}
          <div className="w-full lg:w-80 rounded-2xl border border-slate-200 bg-slate-50/90 p-4 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-950/75">
            <div className="flex items-center gap-3.5">
              <RankCrest rankIndex={rankInfo.index} className="h-14 w-14 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Current Rank
                </div>
                <div className={`text-lg font-bold ${rankInfo.current.color} dark:${rankInfo.current.color}`}>
                  {rankInfo.current.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{rankInfo.current.animeSub}</div>
              </div>
            </div>
            <div className="mt-4 space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-600 dark:text-slate-300">{xp} XP</span>
                <span className="text-slate-500">
                  {rankInfo.next ? `${rankInfo.next.minXp} XP (${rankInfo.next.name})` : 'Max Rank Reached!'}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-fuchsia-500 to-cyan-400 transition-all duration-500"
                  style={{ width: `${rankProgressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Stats Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Overall Progress</span>
            <Trophy className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{overallPercent}%</div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Topics Completed</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {totalCompleted} <span className="text-sm font-normal text-slate-500">/ {totalTopics}</span>
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">+100 XP per topic</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Problems Solved</span>
            <Dumbbell className="h-4 w-4 text-purple-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{totalSolved}</div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Interactive + DSA challenges</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Daily Streak</span>
            <Flame className="h-4 w-4 text-orange-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {state.streak?.count || 1} {(state.streak?.count || 1) === 1 ? 'Day' : 'Days'}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Keep the ninja flame lit</div>
        </div>
      </section>

      {/* Learning Roadmaps */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{ROADMAPS.length} Paths to Mastery</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">Open access — jump into any topic anytime</span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {ROADMAPS.map((rm, idx) => {
            const theme = ROADMAP_THEMES[rm.id];
            const stat = roadmapStats[rm.id] || { total: 0, completed: 0 };
            const pct = stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0;

            return (
              <motion.div
                key={rm.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`group relative overflow-hidden rounded-3xl border bg-white p-6 transition shadow-sm hover:shadow-xl dark:bg-[#10121e] ${theme.borderGlow}`}
              >
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${theme.bgGlow} opacity-60`} />
                <div className="relative z-10 flex flex-col justify-between h-full space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${theme.badgeClass}`}>
                        {theme.animeInspiration}
                      </span>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">{rm.title}</h3>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{theme.animeTitle}</div>
                    </div>
                    <RoadmapEmblem roadmapId={rm.id} className="h-14 w-14 shrink-0 transition-transform duration-300 group-hover:scale-110" />
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{theme.subtitle}</p>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-slate-600 dark:text-slate-300">
                        {stat.completed} / {stat.total} topics completed
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">{pct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800/90">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${theme.progressBarClass} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {rm.modules.length} Modules
                      </span>
                      <Link
                        to={`/roadmap/${rm.id}`}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold shadow transition ${theme.buttonClass}`}
                      >
                        Explore Roadmap <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Bookmarked Topics */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-amber-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Bookmarked Topics</h2>
          </div>
          <Link to="/bookmarks" className="text-xs font-semibold text-violet-500 hover:underline">
            View All
          </Link>
        </div>

        {bookmarkedList.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No bookmarks yet. Click the bookmark button inside any lesson to pin it here for quick revision.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarkedList.slice(0, 6).map((t) => (
              <Link
                key={t.key}
                to={`/roadmap/${t.roadmapId}/${t.moduleId}/${t.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 transition hover:border-amber-400/50 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">{t.title}</div>
                  <div className="truncate text-xs text-slate-500">{t.roadmapTitle} • {t.moduleTitle}</div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
