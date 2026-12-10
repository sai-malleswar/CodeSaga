import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProgressProvider } from './context/ProgressContext';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import RoadmapOverviewPage from './pages/RoadmapOverviewPage';
import LessonPage from './pages/LessonPage';
import PracticeLibraryPage from './pages/PracticeLibraryPage';
import InterviewQuestionsPage from './pages/InterviewQuestionsPage';
import BookmarksPage from './pages/BookmarksPage';
import ProgressSettingsPage from './pages/ProgressSettingsPage';

export default function App() {
  return (
    <ProgressProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/roadmap/:roadmapId" element={<RoadmapOverviewPage />} />
            <Route path="/roadmap/:roadmapId/:moduleId/:topicId" element={<LessonPage />} />
            <Route path="/practice" element={<PracticeLibraryPage />} />
            <Route path="/interview" element={<InterviewQuestionsPage />} />
            <Route path="/bookmarks" element={<BookmarksPage />} />
            <Route path="/progress" element={<ProgressSettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </ProgressProvider>
  );
}
