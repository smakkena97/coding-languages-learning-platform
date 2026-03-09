import { createContext, useContext, useMemo, useState } from 'react';

type AuthContextType = {
  token: string;
  setToken: (value: string) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setTokenState] = useState(localStorage.getItem('token') ?? '');

  const setToken = (value: string) => {
    setTokenState(value);
    localStorage.setItem('token', value);
  };

  const context = useMemo(() => ({ token, setToken }), [token]);

  return <AuthContext.Provider value={context}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
