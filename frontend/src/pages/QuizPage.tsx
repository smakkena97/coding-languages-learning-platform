import { useParams } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

export const QuizPage = () => {
  const { token } = useAuth();
  const { quizId } = useParams();

  const submitAttempt = async () => {
    if (!quizId) {
      return;
    }

    await apiClient(
      `/tracks/quizzes/${quizId}/attempt`,
      {
        method: 'POST',
        body: JSON.stringify({ score: 85, answers: { q1: 'a', q2: 'b' } })
      },
      token
    );

    alert('Quiz attempt saved');
  };

  return (
    <section>
      <h2>Quiz</h2>
      <p>Quiz UI placeholder.</p>
      <button onClick={submitAttempt}>Submit Attempt</button>
    </section>
  );
};
