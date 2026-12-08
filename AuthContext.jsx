import { createContext, useContext, useState } from 'react';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const AUTH_STORAGE_KEY = 'swiftparcel_auth';

const AuthContext = createContext(null);

function getInitialAuthState() {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!saved) {
      return { customer: null, token: null, role: null };
    }
    const parsed = JSON.parse(saved);
    return {
      customer: parsed.customer || null,
      token: parsed.token || null,
      role: parsed.role || null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getInitialAuthState);

  const login = ({ customer, token, role }) => {
    const nextAuth = {
      customer,
      token,
      role: role || customer?.role || null,
    };
    setAuth(nextAuth);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
  };

  const logout = () => {
    const emptyAuth = { customer: null, token: null, role: null };
    setAuth(emptyAuth);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        customer: auth.customer,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
