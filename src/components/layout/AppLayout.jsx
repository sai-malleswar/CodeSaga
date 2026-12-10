import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Dumbbell,
  HelpCircle,
  Bookmark,
  Sliders,
  Search,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Flame,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useProgress } from '../../context/ProgressContext';
import { ROADMAPS, getAllTopicsFlat } from '../../data/curriculum/catalog';
import { ROADMAP_THEMES } from '../../data/curriculum/themes';
import { isTopicAuthored } from '../../data/contentRegistry';
import { RoadmapEmblem, RankCrest } from '../anime/AnimeArtwork';

export default function AppLayout({ children }) {
  const { state, xp, rankInfo, toggleTheme, toggleSidebar, isTopicCompleted } = useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  const allTopics = useMemo(() => getAllTopicsFlat(), []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allTopics.filter((t) => isTopicAuthored(t.roadmapId, t.moduleId, t.id)).slice(0, 10);
    return allTopics
      .filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.moduleTitle.toLowerCase().includes(q) ||
          t.roadmapTitle.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [allTopics, searchQuery]);

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/practice', label: 'Practice Library', icon: Dumbbell },
    { to: '/interview', label: 'Interview Prep', icon: HelpCircle },
    { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
    { to: '/progress', label: 'Progress & Settings', icon: Sliders },
  ];

  const collapsed = state.sidebarCollapsed;

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-3">
      <div className="space-y-5">
        {/* Brand */}
        <div className="flex items-center justify-between px-1 pt-1">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 via-purple-600 to-cyan-500 text-white font-anime font-bold shadow-lg shadow-purple-500/20">
              CS
            </div>
            {!collapsed && (
              <div>
                <div className="font-anime text-base font-extrabold tracking-wide text-slate-900 dark:text-white">
                  CodeSaga
                </div>
                <div className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Personal Academy
                </div>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={toggleSidebar}
            className="hidden lg:flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-violet-600/15 text-violet-600 dark:text-violet-300 border border-violet-500/30'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                  }`
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Roadmaps quick switcher */}
        <div className="space-y-1.5 border-t border-slate-200 pt-4 dark:border-slate-800/80">
          {!collapsed && (
            <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Map className="h-3.5 w-3.5" /> Roadmaps
            </div>
          )}
          {ROADMAPS.map((rm) => {
            const theme = ROADMAP_THEMES[rm.id];
            return (
              <NavLink
                key={rm.id}
                to={`/roadmap/${rm.id}`}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                    isActive
                      ? 'bg-slate-200/80 text-slate-900 dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/50'
                  }`
                }
                title={rm.title}
              >
                <RoadmapEmblem roadmapId={rm.id} className="h-6 w-6 shrink-0" />
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{rm.title}</div>
                    <div className="truncate text-[10px] opacity-70">{theme.animeTitle}</div>
                  </div>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Rank Card at Bottom */}
      {!collapsed && (
        <Link
          to="/progress"
          onClick={() => setMobileOpen(false)}
          className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5 transition hover:border-violet-500/40 dark:border-slate-800 dark:bg-slate-900/80"
        >
          <RankCrest rankIndex={rankInfo.index} className="h-9 w-9 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
              {rankInfo.current.name}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{xp} XP</div>
          </div>
        </Link>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 dark:bg-[#09090f] dark:text-slate-100 anime-grid-bg">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-slate-200 bg-white/90 backdrop-blur-md transition-all duration-200 dark:border-slate-800/80 dark:bg-[#0c0d16]/90 sticky top-0 h-screen overflow-y-auto ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-68 bg-white dark:bg-[#0c0d16] h-full overflow-y-auto border-r border-slate-800">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#09090f]/80 sm:px-6">
          <div className="flex items-center gap-3 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex w-full max-w-md items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-100/70 px-3.5 py-2 text-xs sm:text-sm text-slate-500 transition hover:border-violet-500/40 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-4 w-4 shrink-0" />
                <span>Search topics, patterns, algorithms...</span>
              </span>
              <kbd className="hidden sm:inline-block rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 shadow-xs dark:bg-slate-800 dark:text-slate-400">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500 dark:text-orange-300">
              <Flame className="h-3.5 w-3.5" />
              <span>{state.streak?.count || 1}d streak</span>
            </div>

            <div className="hidden md:flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{xp} XP</span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              title={`Switch to ${state.theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {state.theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>

      {/* Global Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-4 pt-20 backdrop-blur-xs">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-700 bg-white shadow-2xl dark:bg-[#111320]">
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any roadmap, module, or subtopic..."
                className="flex-1 bg-transparent text-sm outline-none text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-slate-800"
              >
                ESC
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
              {searchResults.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500">No matching topics found.</div>
              ) : (
                searchResults.map((topic) => {
                  const authored = isTopicAuthored(topic.roadmapId, topic.moduleId, topic.id);
                  const done = isTopicCompleted(topic.key);
                  return (
                    <button
                      key={topic.key}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        navigate(`/roadmap/${topic.roadmapId}/${topic.moduleId}/${topic.id}`);
                      }}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                            {topic.title}
                          </span>
                          {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {topic.roadmapTitle} → {topic.moduleTitle}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          authored
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {authored ? 'Lesson Ready' : 'Queued'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
