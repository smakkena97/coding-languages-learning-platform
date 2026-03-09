import { useEffect, useState } from 'react';
import { apiClient } from '../api/client';
import { useAuth } from '../context/AuthContext';

export const SettingsPage = () => {
  const { token } = useAuth();
  const [status, setStatus] = useState<{ connected: boolean; username?: string }>({ connected: false });
  const [oauthCode, setOauthCode] = useState('');

  const loadStatus = () => {
    if (!token) {
      return;
    }

    apiClient<{ connected: boolean; username?: string }>('/github/status', {}, token)
      .then(setStatus)
      .catch(() => setStatus({ connected: false }));
  };

  useEffect(() => {
    loadStatus();
  }, [token]);

  const connect = async () => {
    await apiClient('/github/connect', {
      method: 'POST',
      body: JSON.stringify({ code: oauthCode })
    }, token);

    loadStatus();
  };

  const disconnect = async () => {
    await apiClient('/github/disconnect', { method: 'POST' }, token);
    loadStatus();
  };

  return (
    <section>
      <h2>Settings</h2>
      <h3>GitHub Account</h3>
      <p>Connected: {status.connected ? `yes (${status.username})` : 'no'}</p>
      <input
        placeholder="GitHub OAuth code"
        value={oauthCode}
        onChange={(e) => setOauthCode(e.target.value)}
      />
      <button onClick={connect}>Connect GitHub</button>
      <button onClick={disconnect}>Disconnect GitHub</button>
    </section>
  );
};
