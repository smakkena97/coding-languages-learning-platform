import { Link, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { TrackPage } from './pages/TrackPage';
import { LessonPage } from './pages/LessonPage';
import { QuizPage } from './pages/QuizPage';
import { ProjectWorkspacePage } from './pages/ProjectWorkspacePage';
import { DashboardPage } from './pages/DashboardPage';
import { AuthPage } from './pages/AuthPage';
import { SettingsPage } from './pages/SettingsPage';

export const App = () => (
  <div className="app-shell">
    <header className="top-nav">
      <h1>Code Tracks</h1>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/settings">Settings</Link>
        <Link to="/auth">Auth</Link>
      </nav>
    </header>
    <main>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/tracks/:trackId" element={<TrackPage />} />
        <Route path="/lessons/:lessonId" element={<LessonPage />} />
        <Route path="/quizzes/:quizId" element={<QuizPage />} />
        <Route path="/projects/:projectId/workspace" element={<ProjectWorkspacePage />} />
      </Routes>
    </main>
  </div>
);
