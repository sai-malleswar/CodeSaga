import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, HelpCircle, Loader2, Search } from 'lucide-react';
import { loadAllAuthoredTopics } from '../data/contentRegistry';
import { ROADMAPS } from '../data/curriculum/catalog';
import { ROADMAP_THEMES } from '../data/curriculum/themes';

export default function InterviewQuestionsPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roadmapFilter, setRoadmapFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [openMap, setOpenMap] = useState({});

  useEffect(() => {
    loadAllAuthoredTopics().then((data) => {
      setEntries(data);
      setLoading(false);
    });
  }, []);

  const questions = useMemo(() => {
    const list = [];
    for (const entry of entries) {
      const qs = entry.content?.interviewQuestions || [];
      qs.forEach((iq, idx) => {
        list.push({
          id: `${entry.key}#iq-${idx}`,
          question: iq.question,
          answer: iq.answer,
          roadmapId: entry.roadmapId,
          moduleId: entry.moduleId,
          topicId: entry.topicId,
          topicTitle: entry.content?.title || entry.topicId,
        });
      });
    }
    return list;
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return questions.filter((item) => {
      if (roadmapFilter !== 'all' && item.roadmapId !== roadmapFilter) return false;
      if (
        q &&
        !item.question.toLowerCase().includes(q) &&
        !item.answer.toLowerCase().includes(q) &&
        !item.topicTitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [questions, roadmapFilter, query]);

  const toggleAll = (expand) => {
    const next = {};
    if (expand) filtered.forEach((q) => (next[q.id] = true));
    setOpenMap(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-anime text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <HelpCircle className="h-7 w-7 text-fuchsia-400" />
            Technical Interview Prep
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Test yourself first, then reveal concise, interview-ready answers across all roadmaps.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleAll(true)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={() => toggleAll(false)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
          >
            Collapse All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search interview questions..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-violet-500 dark:border-slate-800 dark:bg-slate-950"
          />
        </div>
        <select
          value={roadmapFilter}
          onChange={(e) => setRoadmapFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-slate-800 dark:bg-slate-950"
        >
          <option value="all">All Roadmaps ({questions.length} questions)</option>
          {ROADMAPS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.title}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-16 text-sm text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-fuchsia-400" /> Loading interview bank...
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const open = Boolean(openMap[item.id]);
            const theme = ROADMAP_THEMES[item.roadmapId];
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60"
              >
                <button
                  type="button"
                  onClick={() => setOpenMap((p) => ({ ...p, [item.id]: !p[item.id] }))}
                  className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${theme?.badgeClass || ''}`}>
                        {item.roadmapId.toUpperCase()}
                      </span>
                      <Link
                        to={`/roadmap/${item.roadmapId}/${item.moduleId}/${item.topicId}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-medium text-violet-500 hover:underline"
                      >
                        {item.topicTitle}
                      </Link>
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      {item.question}
                    </div>
                  </div>
                  {open ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                  )}
                </button>
                {open && (
                  <div className="border-t border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 whitespace-pre-line">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
