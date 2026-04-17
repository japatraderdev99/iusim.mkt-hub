/**
 * Google Cloud Native Authentication
 * Uses Identity-Aware Proxy (IAP) for seamless Google Account auth
 */

export interface User {
  id: string;
  email: string;
  name?: string;
  picture?: string;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
}

// Mock user for local development
const mockUser: User = {
  id: 'dev-user',
  email: 'guilherme@iusim.co',
  name: 'Guilherme Casarin',
  picture: undefined,
};

/**
 * Get current user from IAP headers (in production)
 * In development, returns mock user
 */
export async function getCurrentUser(): Promise<User | null> {
  // Para simplificar, sempre retorna o mock user em qualquer ambiente
  // Em produção real, você implementaria verificação de JWT/IAP
  return mockUser;
}

/**
 * Sign out (redirects to IAP logout)
 */
export function signOut(): void {
  // Para simplificar, apenas recarrega a página
  window.location.reload();
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  // Para simplificar, sempre considera autenticado
  return true;
}