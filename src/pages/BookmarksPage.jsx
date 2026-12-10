import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, CheckCircle2, Trash2 } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { getAllTopicsFlat } from '../data/curriculum/catalog';
import { ROADMAP_THEMES } from '../data/curriculum/themes';

export default function BookmarksPage() {
  const { state, toggleBookmark, isTopicCompleted } = useProgress();
  const allTopics = useMemo(() => getAllTopicsFlat(), []);

  const bookmarkedTopics = useMemo(() => {
    const map = new Map(allTopics.map((t) => [t.key, t]));
    return state.bookmarkedTopics.map((k) => map.get(k)).filter(Boolean);
  }, [allTopics, state.bookmarkedTopics]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-anime text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Bookmark className="h-7 w-7 text-amber-400" />
          Bookmarked Lessons
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Your personal revision deck of pinned topics across all roadmaps.
        </p>
      </div>

      {bookmarkedTopics.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900/50">
          <Bookmark className="mx-auto mb-3 h-8 w-8 text-slate-400" />
          <p className="text-base font-semibold text-slate-900 dark:text-white">No bookmarks saved yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Open any lesson and click “Bookmark” to save it here for rapid review.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            Browse Roadmaps <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {bookmarkedTopics.map((topic) => {
            const theme = ROADMAP_THEMES[topic.roadmapId];
            const done = isTopicCompleted(topic.key);
            return (
              <div
                key={topic.key}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${theme?.badgeClass || ''}`}>
                      {topic.roadmapTitle}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/roadmap/${topic.roadmapId}/${topic.moduleId}/${topic.id}`}
                    className="block truncate text-base font-bold text-slate-900 hover:text-violet-500 dark:text-white"
                  >
                    {topic.title}
                  </Link>
                  <div className="truncate text-xs text-slate-500">{topic.moduleTitle}</div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(topic.key)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-400 dark:border-slate-800"
                    title="Remove bookmark"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <Link
                    to={`/roadmap/${topic.roadmapId}/${topic.moduleId}/${topic.id}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                  >
                    Open <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
