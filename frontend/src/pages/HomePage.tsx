import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Track } from '../types';

export const HomePage = () => {
  const { token } = useAuth();
  const [tracks, setTracks] = useState<Track[]>([]);

  useEffect(() => {
    if (!token) {
      return;
    }
    apiClient<Track[]>('/tracks', {}, token).then(setTracks).catch(console.error);
  }, [token]);

  return (
    <section>
      <h2>Learning Tracks</h2>
      <p>Beginner to intermediate content with lessons, quizzes, and mini projects.</p>
      <div className="track-grid">
        {tracks.map((track) => (
          <article className="card" key={track.id}>
            <h3>{track.name}</h3>
            <p>{track.description}</p>
            <Link to={`/tracks/${track.id}`}>Open Track</Link>
          </article>
        ))}
      </div>
    </section>
  );
};
