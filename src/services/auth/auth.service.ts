import type { User, Session } from '@/types/auth';
import { TokenStorage } from './token-storage';

export const authService = {
  async login(email: string, password: string): Promise<Session> {
    // Simular atraso de rede
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Validação mock simples
    if (!email || !password) {
      throw new Error('E-mail e senha são obrigatórios.');
    }

    if (!email.includes('@')) {
      throw new Error('Por favor, insira um e-mail válido.');
    }

    // Determinar cargo (role) baseado no prefixo do e-mail para testes fáceis
    // Exemplo: admin@empresa.com -> admin, manager@empresa.com -> manager, outro -> employee
    const isManager = email.startsWith('manager');
    const isAdmin = email.startsWith('admin') || email === 'julio.cordeiro@empresa.com';

    let role: User['role'] = 'employee';
    let name = 'Colaborador GenTravel';

    if (isAdmin) {
      role = 'admin';
      name = 'Administrador GenTravel';
    } else if (isManager) {
      role = 'manager';
      name = 'Gestor de Viagens';
    }

    const mockUser: User = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      email,
      role,
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`
    };

    const mockSession: Session = {
      user: mockUser,
      accessToken: 'mock_jwt_access_token_' + Math.random().toString(36).substring(7),
      refreshToken: 'mock_jwt_refresh_token_' + Math.random().toString(36).substring(7),
      expiresIn: 3600
    };

    // Persistir no storage
    TokenStorage.setAccessToken(mockSession.accessToken);
    if (mockSession.refreshToken) {
      TokenStorage.setRefreshToken(mockSession.refreshToken);
    }
    TokenStorage.setUser(mockUser);

    return mockSession;
  },

  async logout(): Promise<void> {
    // Simular chamada de API de deslogar
    await new Promise((resolve) => setTimeout(resolve, 500));
    TokenStorage.clear();
  },

  async getCurrentUser(): Promise<User | null> {
    return TokenStorage.getUser();
  },

  async refreshToken(): Promise<string> {
    const refresh = TokenStorage.getRefreshToken();
    if (!refresh) {
      throw new Error('No refresh token available');
    }

    // Simular chamada de refresh na API
    await new Promise((resolve) => setTimeout(resolve, 800));

    const newAccessToken = 'mock_jwt_access_token_refreshed_' + Math.random().toString(36).substring(7);
    TokenStorage.setAccessToken(newAccessToken);

    return newAccessToken;
  }
};
