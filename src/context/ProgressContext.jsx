import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getRankForXp } from '../data/curriculum/themes';
import { getAllTopicsFlat } from '../data/curriculum/catalog';

const STORAGE_KEY = 'codesaga_progress_v1';

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayIso() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

const DEFAULT_STATE = {
  completedTopics: [],
  solvedProblems: {}, // { [problemId]: { difficulty: 'Easy'|'Medium'|'Challenging', solvedAt: ISO } }
  bookmarkedTopics: [],
  quizResults: {}, // { [topicKey]: { score, total } }
  lastVisited: null, // { roadmapId, moduleId, topicId, title }
  streak: { count: 1, lastActiveDate: todayIso() },
  theme: 'dark',
  sidebarCollapsed: false,
  userName: 'Code Explorer',
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    const merged = { ...DEFAULT_STATE, ...parsed };

    // Update daily streak on load
    const today = todayIso();
    const last = merged.streak?.lastActiveDate;
    if (last !== today) {
      if (last === yesterdayIso()) {
        merged.streak = { count: (merged.streak?.count || 0) + 1, lastActiveDate: today };
      } else {
        merged.streak = { count: 1, lastActiveDate: today };
      }
    }
    return merged;
  } catch {
    return DEFAULT_STATE;
  }
}

const DIFFICULTY_XP = {
  Easy: 50,
  Medium: 75,
  Challenging: 120,
  Hard: 120,
};

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
      document.body.classList.add('bg-[#09090f]', 'text-slate-100');
      document.body.classList.remove('bg-slate-50', 'text-slate-900');
    } else {
      root.classList.remove('dark');
      document.body.classList.remove('bg-[#09090f]', 'text-slate-100');
      document.body.classList.add('bg-slate-50', 'text-slate-900');
    }
  }, [state.theme]);

  const xp = useMemo(() => {
    const topicXp = state.completedTopics.length * 100;
    const problemXp = Object.values(state.solvedProblems).reduce(
      (sum, entry) => sum + (DIFFICULTY_XP[entry?.difficulty] || 50),
      0
    );
    const quizXp = Object.values(state.quizResults).reduce(
      (sum, res) => sum + (res?.score || 0) * 15,
      0
    );
    return topicXp + problemXp + quizXp;
  }, [state.completedTopics, state.solvedProblems, state.quizResults]);

  const rankInfo = useMemo(() => getRankForXp(xp), [xp]);

  const touchActivity = (prev) => {
    const today = todayIso();
    if (prev.streak?.lastActiveDate === today) return prev.streak;
    if (prev.streak?.lastActiveDate === yesterdayIso()) {
      return { count: (prev.streak?.count || 0) + 1, lastActiveDate: today };
    }
    return { count: 1, lastActiveDate: today };
  };

  const toggleTopicComplete = (topicKey) => {
    setState((prev) => {
      const exists = prev.completedTopics.includes(topicKey);
      const completedTopics = exists
        ? prev.completedTopics.filter((k) => k !== topicKey)
        : [...prev.completedTopics, topicKey];
      return {
        ...prev,
        completedTopics,
        streak: touchActivity(prev),
      };
    });
  };

  const markProblemSolved = (problemId, difficulty = 'Easy') => {
    setState((prev) => {
      if (prev.solvedProblems[problemId]) return prev;
      return {
        ...prev,
        solvedProblems: {
          ...prev.solvedProblems,
          [problemId]: { difficulty, solvedAt: new Date().toISOString() },
        },
        streak: touchActivity(prev),
      };
    });
  };

  const toggleProblemSolved = (problemId, difficulty = 'Easy') => {
    setState((prev) => {
      const nextSolved = { ...prev.solvedProblems };
      if (nextSolved[problemId]) {
        delete nextSolved[problemId];
      } else {
        nextSolved[problemId] = { difficulty, solvedAt: new Date().toISOString() };
      }
      return {
        ...prev,
        solvedProblems: nextSolved,
        streak: touchActivity(prev),
      };
    });
  };

  const toggleBookmark = (topicKey) => {
    setState((prev) => {
      const exists = prev.bookmarkedTopics.includes(topicKey);
      const bookmarkedTopics = exists
        ? prev.bookmarkedTopics.filter((k) => k !== topicKey)
        : [...prev.bookmarkedTopics, topicKey];
      return { ...prev, bookmarkedTopics };
    });
  };

  const saveQuizResult = (topicKey, score, total) => {
    setState((prev) => ({
      ...prev,
      quizResults: {
        ...prev.quizResults,
        [topicKey]: { score, total },
      },
      streak: touchActivity(prev),
    }));
  };

  const setLastVisited = (visit) => {
    setState((prev) => ({
      ...prev,
      lastVisited: visit,
      streak: touchActivity(prev),
    }));
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const toggleSidebar = () => {
    setState((prev) => ({
      ...prev,
      sidebarCollapsed: !prev.sidebarCollapsed,
    }));
  };

  const setUserName = (userName) => {
    setState((prev) => ({ ...prev, userName }));
  };

  const resetProgress = () => {
    setState({
      ...DEFAULT_STATE,
      theme: state.theme,
      userName: state.userName,
    });
  };

  const exportProgress = () => JSON.stringify(state, null, 2);

  const importProgress = (jsonText) => {
    const parsed = JSON.parse(jsonText);
    setState({ ...DEFAULT_STATE, ...parsed });
  };

  const allTopics = useMemo(() => getAllTopicsFlat(), []);

  const roadmapStats = useMemo(() => {
    const completedSet = new Set(state.completedTopics);
    const byRoadmap = {};
    for (const topic of allTopics) {
      if (!byRoadmap[topic.roadmapId]) {
        byRoadmap[topic.roadmapId] = { total: 0, completed: 0 };
      }
      byRoadmap[topic.roadmapId].total += 1;
      if (completedSet.has(topic.key)) {
        byRoadmap[topic.roadmapId].completed += 1;
      }
    }
    return byRoadmap;
  }, [allTopics, state.completedTopics]);

  const value = {
    state,
    xp,
    rankInfo,
    roadmapStats,
    totalTopics: allTopics.length,
    totalCompleted: state.completedTopics.length,
    totalSolved: Object.keys(state.solvedProblems).length,
    isTopicCompleted: (key) => state.completedTopics.includes(key),
    isProblemSolved: (id) => Boolean(state.solvedProblems[id]),
    isBookmarked: (key) => state.bookmarkedTopics.includes(key),
    toggleTopicComplete,
    markProblemSolved,
    toggleProblemSolved,
    toggleBookmark,
    saveQuizResult,
    setLastVisited,
    toggleTheme,
    toggleSidebar,
    setUserName,
    resetProgress,
    exportProgress,
    importProgress,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
