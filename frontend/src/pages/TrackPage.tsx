import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

type Module = {
  id: string;
  title: string;
  type: string;
  position: number;
};

export const TrackPage = () => {
  const { token } = useAuth();
  const { trackId } = useParams();
  const [modules, setModules] = useState<Module[]>([]);

  useEffect(() => {
    if (!token || !trackId) {
      return;
    }
    apiClient<Module[]>(`/tracks/${trackId}/modules`, {}, token).then(setModules).catch(console.error);
  }, [token, trackId]);

  return (
    <section>
      <h2>Track Modules</h2>
      <ul>
        {modules.map((module) => (
          <li key={module.id}>
            {module.position}. {module.title} ({module.type})
            <span> | </span>
            <Link to={`/lessons/${module.id}`}>Lesson</Link>
            <span> | </span>
            <Link to={`/quizzes/${module.id}`}>Quiz</Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
