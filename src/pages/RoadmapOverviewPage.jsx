import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Compass,
  FolderGit2,
  GitBranch,
  Layers,
  Sparkles,
} from 'lucide-react';
import { getRoadmapById } from '../data/curriculum/catalog';
import { ROADMAP_THEMES } from '../data/curriculum/themes';
import { isTopicAuthored } from '../data/contentRegistry';
import { useProgress } from '../context/ProgressContext';
import { HeroAnimeBackdrop, RoadmapEmblem } from '../components/anime/AnimeArtwork';

export default function RoadmapOverviewPage() {
  const { roadmapId } = useParams();
  const roadmap = getRoadmapById(roadmapId);
  const theme = ROADMAP_THEMES[roadmapId];
  const { isTopicCompleted, roadmapStats } = useProgress();
  const [viewMode, setViewMode] = useState('tree'); // 'tree' | 'cards'

  if (!roadmap || !theme) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
        <p className="text-lg font-semibold">Roadmap not found.</p>
        <Link to="/" className="mt-4 inline-block text-sm text-violet-400 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const stat = roadmapStats[roadmap.id] || { total: 0, completed: 0 };
  const pct = stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0;

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
        </Link>
      </div>

      {/* Anime Roadmap Banner */}
      <section
        className={`relative overflow-hidden rounded-3xl border bg-white p-6 shadow-lg dark:bg-[#10121e] sm:p-8 ${theme.borderGlow}`}
      >
        <HeroAnimeBackdrop variant={roadmap.id} />
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <RoadmapEmblem roadmapId={roadmap.id} className="h-16 w-16 shrink-0" />
            <div className="space-y-1.5">
              <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${theme.badgeClass}`}>
                {theme.animeInspiration} • {theme.animeTitle}
              </span>
              <h1 className="font-anime text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {roadmap.title}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">{theme.subtitle}</p>
              <p className="text-xs italic text-slate-500 dark:text-slate-400">“{theme.motto}”</p>
            </div>
          </div>

          <div className="w-full md:w-64 space-y-2 rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-950/75">
            <div className="flex justify-between text-xs font-semibold">
              <span>Roadmap Mastery</span>
              <span>{pct}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${theme.progressBarClass}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {stat.completed} of {stat.total} topics completed
            </div>
          </div>
        </div>
      </section>

      {/* View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <Compass className="h-4 w-4 text-violet-400" />
          <span>{roadmap.modules.length} Modules • Click any node to open the lesson</span>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'tree'
                ? 'bg-violet-600 text-white'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" /> Skill Tree
          </button>
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'cards'
                ? 'bg-violet-600 text-white'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" /> Module Grid
          </button>
        </div>
      </div>

      {/* Modules & Interactive Skill Tree */}
      <div className={viewMode === 'tree' ? 'relative space-y-8 pl-4 sm:pl-8' : 'grid grid-cols-1 gap-6 lg:grid-cols-2'}>
        {viewMode === 'tree' && (
          <div className="pointer-events-none absolute left-4 sm:left-8 top-6 bottom-6 w-0.5 bg-gradient-to-b from-violet-500/60 via-cyan-500/40 to-transparent" />
        )}

        {roadmap.modules.map((mod, mIdx) => {
          const modCompleted = mod.topics.filter((t) =>
            isTopicCompleted(`${roadmap.id}/${mod.id}/${t.id}`)
          ).length;
          const modPct = mod.topics.length > 0 ? Math.round((modCompleted / mod.topics.length) * 100) : 0;

          return (
            <motion.div
              key={mod.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={`relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/65 ${
                viewMode === 'tree' ? 'ml-4 sm:ml-6' : ''
              }`}
            >
              {viewMode === 'tree' && (
                <div className="absolute -left-7 sm:-left-9 top-7 flex h-6 w-6 items-center justify-center rounded-full border-2 border-violet-500 bg-[#09090f] text-[10px] font-bold text-violet-300">
                  {mIdx + 1}
                </div>
              )}

              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    Stage {mIdx + 1}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{mod.title}</h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{mod.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {modCompleted} / {mod.topics.length} done ({modPct}%)
                  </div>
                  <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ml-auto">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${theme.progressBarClass}`}
                      style={{ width: `${modPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Subtopic Nodes */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {mod.topics.map((topic) => {
                  const key = `${roadmap.id}/${mod.id}/${topic.id}`;
                  const done = isTopicCompleted(key);
                  const authored = isTopicAuthored(roadmap.id, mod.id, topic.id);

                  return (
                    <Link
                      key={topic.id}
                      to={`/roadmap/${roadmap.id}/${mod.id}/${topic.id}`}
                      className={`group flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm transition ${
                        done
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : authored
                          ? 'border-slate-200 bg-slate-50 hover:border-violet-500/50 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-violet-400/50'
                          : 'border-slate-200/70 bg-slate-50/50 opacity-80 hover:opacity-100 dark:border-slate-800/60 dark:bg-slate-950/30'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : authored ? (
                          <Sparkles className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                        ) : (
                          <Circle className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                        )}
                        <span className="truncate font-medium">{topic.title}</span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          authored
                            ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
                            : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {authored ? 'Ready' : 'Queued'}
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* Module Mini-Project */}
              {mod.miniProject && (
                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-3.5">
                  <FolderGit2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-500">
                      Module Mini-Project: {mod.miniProject.title}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {mod.miniProject.description}
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
