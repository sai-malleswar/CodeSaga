import React, { useState } from 'react';
import { Download, Moon, RotateCcw, Sliders, Sun, Upload, Check } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { DEVELOPER_RANKS, ROADMAP_THEMES } from '../data/curriculum/themes';
import { ROADMAPS } from '../data/curriculum/catalog';
import { RankCrest } from '../components/anime/AnimeArtwork';

export default function ProgressSettingsPage() {
  const {
    state,
    xp,
    rankInfo,
    roadmapStats,
    totalCompleted,
    totalTopics,
    totalSolved,
    toggleTheme,
    setUserName,
    resetProgress,
    exportProgress,
    importProgress,
  } = useProgress();

  const [nameInput, setNameInput] = useState(state.userName || '');
  const [savedMsg, setSavedMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState('');

  const handleSaveName = (e) => {
    e.preventDefault();
    setUserName(nameInput.trim() || 'Code Explorer');
    setSavedMsg('Saved!');
    setTimeout(() => setSavedMsg(''), 2000);
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codesaga-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importProgress(String(reader.result));
        setImportError('');
        setSavedMsg('Progress imported!');
        setTimeout(() => setSavedMsg(''), 2500);
      } catch {
        setImportError('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-anime text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Sliders className="h-7 w-7 text-cyan-400" />
          Progress & Academy Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Track your XP, developer rank ladder, roadmap mastery, and manage local backups.
        </p>
      </div>

      {/* Developer Rank Ladder */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <RankCrest rankIndex={rankInfo.index} className="h-14 w-14" />
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-400">Current Standing</div>
              <div className="text-xl font-bold text-slate-900 dark:text-white">
                {rankInfo.current.name} • {xp} XP
              </div>
              <div className="text-xs text-slate-500">
                {totalCompleted} / {totalTopics} topics completed • {totalSolved} problems solved
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DEVELOPER_RANKS.map((rank, idx) => {
            const unlocked = xp >= rank.minXp;
            const isCurrent = rank.id === rankInfo.current.id;
            return (
              <div
                key={rank.id}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 transition ${
                  isCurrent
                    ? 'border-violet-500/60 bg-violet-500/10'
                    : unlocked
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'border-slate-200 bg-slate-50/60 opacity-60 dark:border-slate-800 dark:bg-slate-950/40'
                }`}
              >
                <RankCrest rankIndex={idx} className="h-10 w-10 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">{rank.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{rank.animeSub}</div>
                  <div className="text-[11px] font-mono text-amber-500">{rank.minXp} XP required</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Per-Roadmap Breakdown */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Roadmap Breakdown</h2>
        <div className="space-y-4">
          {ROADMAPS.map((rm) => {
            const stat = roadmapStats[rm.id] || { total: 0, completed: 0 };
            const pct = stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0;
            const theme = ROADMAP_THEMES[rm.id];
            return (
              <div key={rm.id} className="space-y-1.5">
                <div className="flex justify-between text-sm font-medium">
                  <span>{rm.title}</span>
                  <span className="font-mono text-xs text-slate-500">
                    {stat.completed} / {stat.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${theme.progressBarClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Preferences & LocalStorage Backup */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60 space-y-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Profile & Appearance</h2>

          <form onSubmit={handleSaveName} className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Developer Name
            </label>
            <div className="flex gap-2">
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-violet-500 dark:border-slate-800 dark:bg-slate-950"
              />
              <button
                type="submit"
                className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
              >
                Save
              </button>
            </div>
            {savedMsg && (
              <p className="text-xs text-emerald-500 flex items-center gap-1">
                <Check className="h-3.5 w-3.5" /> {savedMsg}
              </p>
            )}
          </form>

          <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
            <div>
              <div className="text-sm font-semibold">Theme Preference</div>
              <div className="text-xs text-slate-500">Dark anime mode or clean light mode</div>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
            >
              {state.theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" /> Switch to Light
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" /> Switch to Dark
                </>
              )}
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/60 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">LocalStorage Backup</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            All your progress, bookmarks, and solved problems live locally in your browser. Export a JSON snapshot anytime to keep a safe backup.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadBackup}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500"
            >
              <Download className="h-4 w-4" /> Export Progress JSON
            </button>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
              <Upload className="h-4 w-4" /> Import Backup
              <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
            </label>
          </div>

          {importError && <p className="text-xs text-rose-400">{importError}</p>}

          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/20"
              >
                <RotateCcw className="h-4 w-4" /> Reset All Progress
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-rose-400 font-semibold">Are you sure?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Yes, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
