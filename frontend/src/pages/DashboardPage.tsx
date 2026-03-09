import { useEffect, useState } from 'react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

type DashboardSummary = {
  lessonsCompleted: number;
  quizStats: { best_score: number; attempts: number };
  projects: Array<{ id: string; title: string; status: string }>;
};

export const DashboardPage = () => {
  const { token } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    }

    apiClient<DashboardSummary>('/dashboard/summary', {}, token).then(setSummary).catch(console.error);
  }, [token]);

  if (!summary) {
    return <p>Sign in to load dashboard.</p>;
  }

  return (
    <section>
      <h2>Dashboard</h2>
      <p>Lessons completed: {summary.lessonsCompleted}</p>
      <p>Quiz attempts: {summary.quizStats.attempts}</p>
      <p>Best score: {summary.quizStats.best_score}</p>
      <h3>Projects</h3>
      <ul>
        {summary.projects.map((project) => (
          <li key={project.id}>{project.title} ({project.status})</li>
        ))}
      </ul>
    </section>
  );
};
