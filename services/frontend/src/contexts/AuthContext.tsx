'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, AuthState, getCurrentUser, signOut as authSignOut } from '@/lib/auth';

interface AuthCtx extends AuthState {
  signOut: () => void;
}

const Ctx = createContext<AuthCtx>({ user: null, loading: true, isAuthenticated: false, signOut: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setLoading(false);
    }
  }


  const signOut = () => {
    authSignOut();
  };

  const isAuthenticated = !!user;

  return (
    <Ctx.Provider value={{ user, loading, isAuthenticated, signOut }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
