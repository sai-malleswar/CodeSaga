import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  ScrollText,
} from 'lucide-react';
import {
  getModuleById,
  getRoadmapById,
  getTopicNeighbors,
} from '../data/curriculum/catalog';
import { ROADMAP_THEMES } from '../data/curriculum/themes';
import { isTopicAuthored, loadTopicContent } from '../data/contentRegistry';
import { useProgress } from '../context/ProgressContext';
import LessonRenderer from '../components/lesson/LessonRenderer';

export default function LessonPage() {
  const { roadmapId, moduleId, topicId } = useParams();
  const topicKey = `${roadmapId}/${moduleId}/${topicId}`;

  const roadmap = getRoadmapById(roadmapId);
  const mod = getModuleById(roadmapId, moduleId);
  const theme = ROADMAP_THEMES[roadmapId];
  const { current, prev, next } = getTopicNeighbors(roadmapId, moduleId, topicId);

  const {
    isTopicCompleted,
    toggleTopicComplete,
    isBookmarked,
    toggleBookmark,
    setLastVisited,
  } = useProgress();

  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  const completed = isTopicCompleted(topicKey);
  const bookmarked = isBookmarked(topicKey);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadTopicContent(roadmapId, moduleId, topicId)
      .then((data) => {
        if (!active) return;
        setLesson(data);
        setLoading(false);
        if (current) {
          setLastVisited({
            roadmapId,
            moduleId,
            topicId,
            title: current.title,
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setLesson(null);
        setLoading(false);
      });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [roadmapId, moduleId, topicId]);

  if (!roadmap || !mod || !current) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
        <p className="text-lg font-semibold">Lesson topic not found.</p>
        <Link to="/" className="mt-4 inline-block text-sm text-violet-400 hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const readyNeighbors = roadmap.modules
    .flatMap((m) => m.topics.map((t) => ({ ...t, moduleId: m.id, moduleTitle: m.title })))
    .filter((t) => isTopicAuthored(roadmapId, t.moduleId, t.id))
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Breadcrumbs */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-slate-900 dark:hover:text-white">
          Dashboard
        </Link>
        <span>/</span>
        <Link to={`/roadmap/${roadmapId}`} className="hover:text-slate-900 dark:hover:text-white">
          {roadmap.title}
        </Link>
        <span>/</span>
        <span>{mod.title}</span>
        <span>/</span>
        <span className="font-semibold text-slate-900 dark:text-white">{current.title}</span>
      </nav>

      {/* Clean Distraction-Free Lesson Header */}
      <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${theme?.badgeClass || ''}`}>
                {mod.title}
              </span>
              {lesson?.estimatedMinutes && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5" /> {lesson.estimatedMinutes} min read
                </span>
              )}
              {lesson?.difficulty && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {lesson.difficulty}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {lesson?.title || current.title}
            </h1>
            {lesson?.subtitle && (
              <p className="text-sm text-slate-600 dark:text-slate-300">{lesson.subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleBookmark(topicKey)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                bookmarked
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-500 dark:text-amber-300'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
              {bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>

            <button
              type="button"
              onClick={() => toggleTopicComplete(topicKey)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                completed
                  ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                  : 'bg-violet-600 text-white hover:bg-violet-500'
              }`}
            >
              {completed ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
              {completed ? 'Completed (+100 XP)' : 'Mark Complete'}
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      {loading ? (
        <div className="flex items-center justify-center rounded-3xl border border-slate-200 bg-white p-16 dark:border-slate-800 dark:bg-slate-900/50">
          <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
          <span className="ml-3 text-sm text-slate-400">Loading lesson scroll...</span>
        </div>
      ) : lesson ? (
        <LessonRenderer lesson={lesson} topicMeta={current} topicKey={topicKey} />
      ) : (
        <div className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-amber-500 font-bold text-sm uppercase tracking-wider">
            <ScrollText className="h-5 w-5" />
            <span>Curriculum Module Queued</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            “{current.title}” is scheduled in CONTENT_PROGRESS.md
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            CodeSaga never uses thin summaries or fake placeholder lessons. Every authored lesson follows the full 12-section teaching methodology with 3+ code examples, visual diagrams, and 5–10+ tested practice problems.
          </p>
          {readyNeighbors.length > 0 && (
            <div className="pt-2 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Complete Lessons Ready in {roadmap.title}:
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {readyNeighbors.map((t) => (
                  <Link
                    key={t.id}
                    to={`/roadmap/${roadmapId}/${t.moduleId}/${t.id}`}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium hover:border-violet-500/50 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <span>{t.title}</span>
                    <ArrowRight className="h-4 w-4 text-violet-400" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Previous & Next Topic Footer */}
      <footer className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        {prev ? (
          <Link
            to={`/roadmap/${roadmapId}/${prev.moduleId}/${prev.id}`}
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 transition hover:border-violet-500/50 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <ArrowLeft className="h-4 w-4 text-slate-400" />
            <div>
              <div className="text-[11px] text-slate-500">Previous Topic</div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">{prev.title}</div>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {next ? (
          <Link
            to={`/roadmap/${roadmapId}/${next.moduleId}/${next.id}`}
            className="flex items-center justify-end gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-right transition hover:border-violet-500/50 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <div>
              <div className="text-[11px] text-slate-500">Next Topic</div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">{next.title}</div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </Link>
        ) : (
          <Link
            to={`/roadmap/${roadmapId}`}
            className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-500"
          >
            Back to {roadmap.title} Overview <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </footer>
    </div>
  );
}
