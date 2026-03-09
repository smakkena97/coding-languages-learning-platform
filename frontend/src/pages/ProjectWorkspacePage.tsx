import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

export const ProjectWorkspacePage = () => {
  const { token } = useAuth();
  const { projectId } = useParams();
  const [message, setMessage] = useState('Initial project commit');
  const [content, setContent] = useState('# Hello from workspace\n');

  const bootstrap = async () => {
    if (!projectId) {
      return;
    }

    const data = await apiClient(
      `/projects/${projectId}/bootstrap-repo`,
      { method: 'POST' },
      token
    );
    alert(`Fork ready: ${JSON.stringify(data)}`);
  };

  const commit = async () => {
    if (!projectId) {
      return;
    }

    const result = await apiClient(
      `/projects/${projectId}/commit`,
      {
        method: 'POST',
        body: JSON.stringify({
          message,
          changedFiles: [{ path: 'README.md', content }]
        })
      },
      token
    );
    alert(`Commit pushed: ${JSON.stringify(result)}`);
  };

  return (
    <section>
      <h2>Project Workspace</h2>
      <button onClick={bootstrap}>Start Project (Fork Template)</button>
      <label htmlFor="commit-message">Commit Message</label>
      <input id="commit-message" value={message} onChange={(e) => setMessage(e.target.value)} />
      <label htmlFor="file-content">README.md Content</label>
      <textarea id="file-content" value={content} onChange={(e) => setContent(e.target.value)} rows={8} />
      <button onClick={commit}>One-Click Commit + Push</button>
    </section>
  );
};
