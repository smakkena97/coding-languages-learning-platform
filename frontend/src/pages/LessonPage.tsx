import { useParams } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

export const LessonPage = () => {
  const { token } = useAuth();
  const { lessonId } = useParams();

  const markComplete = async () => {
    if (!lessonId) {
      return;
    }
    await apiClient(`/tracks/lessons/${lessonId}/complete`, { method: 'POST' }, token);
    alert('Lesson marked complete');
  };

  return (
    <section>
      <h2>Lesson</h2>
      <p>Lesson content renderer placeholder for foundations and core concepts.</p>
      <button onClick={markComplete}>Mark Complete</button>
    </section>
  );
};
