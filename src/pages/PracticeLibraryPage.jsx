import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Dumbbell, Filter, Loader2, Search } from 'lucide-react';
import { loadAllAuthoredTopics } from '../data/contentRegistry';
import { ROADMAPS } from '../data/curriculum/catalog';
import { useProgress } from '../context/ProgressContext';
import PracticeProblemCard from '../components/lesson/PracticeProblemCard';

export default function PracticeLibraryPage() {
  const { isProblemSolved } = useProgress();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  const [roadmapFilter, setRoadmapFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    loadAllAuthoredTopics().then((data) => {
      setEntries(data);
      setLoading(false);
    });
  }, []);

  const allProblems = useMemo(() => {
    const list = [];
    for (const entry of entries) {
      const probs = entry.content?.practiceProblems || [];
      const defaultMode =
        entry.content?.playgroundMode ||
        (entry.roadmapId === 'frontend'
          ? entry.moduleId === 'react'
            ? 'react-guide'
            : entry.moduleId === 'web-fundamentals'
            ? 'conceptual'
            : 'web'
          : entry.roadmapId === 'fastapi'
          ? 'colab-guide'
          : 'pyodide');
      const defaultLang =
        entry.content?.language || (entry.roadmapId === 'frontend' ? 'javascript' : 'python');

      probs.forEach((p, idx) => {
        const problemKey = `${entry.key}#${p.id || idx}`;
        list.push({
          ...p,
          problemKey,
          roadmapId: entry.roadmapId,
          moduleId: entry.moduleId,
          topicId: entry.topicId,
          topicTitle: entry.content?.title || entry.topicId,
          defaultMode,
          defaultLang,
        });
      });
    }
    return list;
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProblems.filter((p) => {
      if (roadmapFilter !== 'all' && p.roadmapId !== roadmapFilter) return false;
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
      const solved = isProblemSolved(p.problemKey);
      if (statusFilter === 'solved' && !solved) return false;
      if (statusFilter === 'unsolved' && solved) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q) &&
        !p.topicTitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allProblems, roadmapFilter, difficultyFilter, statusFilter, query, isProblemSolved]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-anime text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Dumbbell className="h-7 w-7 text-amber-400" />
            Practice Problem Library
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Solve original coding challenges, DSA drills, and conceptual checks with instant test verification.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900">
          Showing {filtered.length} of {allProblems.length} problems
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search problem or topic..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-violet-500 dark:border-slate-800 dark:bg-slate-950"
          />
        </div>

        <select
          value={roadmapFilter}
          onChange={(e) => setRoadmapFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-slate-800 dark:bg-slate-950"
        >
          <option value="all">All Roadmaps</option>
          {ROADMAPS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.title}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-slate-800 dark:bg-slate-950"
        >
          <option value="all">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Challenging">Challenging</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-slate-800 dark:bg-slate-950"
        >
          <option value="all">All Statuses</option>
          <option value="unsolved">Unsolved Only</option>
          <option value="solved">Solved Only</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-16 text-sm text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-violet-400" /> Loading practice library...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
          <Filter className="mx-auto mb-2 h-6 w-6 text-slate-400" />
          No practice problems match your current filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((prob) => (
            <div key={prob.problemKey} className="space-y-1.5">
              <div className="flex items-center gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
                <Link
                  to={`/roadmap/${prob.roadmapId}/${prob.moduleId}/${prob.topicId}`}
                  className="font-semibold text-violet-500 hover:underline"
                >
                  {prob.topicTitle}
                </Link>
                <span>•</span>
                <span className="uppercase">{prob.roadmapId}</span>
              </div>
              <PracticeProblemCard
                problem={prob}
                problemKey={prob.problemKey}
                defaultPlaygroundMode={prob.defaultMode}
                defaultLanguage={prob.defaultLang}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
