/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '@/api/auth';
import { organizationsApi } from '@/api/organizations';
import { client } from '@/api/client';
import type { AuthUser, OrganizationMembership, AuthContextValue } from '@/types/auth';

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [activeOrganizationId, setActiveOrganizationId] = useState<string | null>(
    client.getActiveOrganizationId()
  );
  const [organizations, setOrganizations] = useState<OrganizationMembership[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load organizations for the authenticated user
  const loadOrganizations = async () => {
    try {
      const orgs = await organizationsApi.list();
      setOrganizations(orgs);
    } catch (err) {
      console.error('Falha ao carregar organizações:', err);
    }
  };

  // Refresh user session data from the API
  const refreshSession = async () => {
    try {
      const session = await authApi.getNormalizedSession();
      setUser(session.user);
      
      const newActiveId = session.activeOrganizationId;
      setActiveOrganizationId(newActiveId);
      client.setActiveOrganizationId(newActiveId);
    } catch (err) {
      console.error('Falha ao atualizar sessão:', err);
      // Clean up local session state on failure
      setUser(null);
      setActiveOrganizationId(null);
      client.setActiveOrganizationId(null);
      setOrganizations([]);
    }
  };

  // Check initial session on component mount
  useEffect(() => {
    async function initSession() {
      try {
        const session = await authApi.getNormalizedSession();
        setUser(session.user);
        
        const currentActive = session.activeOrganizationId;
        setActiveOrganizationId(currentActive);
        client.setActiveOrganizationId(currentActive);

        if (session.user) {
          await loadOrganizations();
        }
      } catch (err) {
        // 401 is expected if not logged in
        setUser(null);
        setActiveOrganizationId(null);
        client.setActiveOrganizationId(null);
        setOrganizations([]);
      } finally {
        setIsLoading(false);
      }
    }
    initSession();
  }, []);

  const login = async (input: { email: string; password: string; rememberMe?: boolean }) => {
    setIsLoading(true);
    setError(null);
    try {
      await authApi.signIn(input);
      await refreshSession();
      await loadOrganizations();
    } catch (err: any) {
      setError(err.message || 'Falha ao autenticar.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (input: { name: string; email: string; password: string; avatar?: string | null }) => {
    setIsLoading(true);
    setError(null);
    try {
      await authApi.signUp(input);
      // Native Better Auth sign-up does not auto sign-in on all backend configurations,
      // but in standard workflows we try to login or refresh. We refresh session.
      await refreshSession();
      await loadOrganizations();
    } catch (err: any) {
      setError(err.message || 'Falha ao cadastrar usuário.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authApi.signOut();
    } catch (err) {
      console.error('Erro no logout do servidor:', err);
    } finally {
      // Always clear local state
      setUser(null);
      setActiveOrganizationId(null);
      client.setActiveOrganizationId(null);
      setOrganizations([]);
      setError(null);
      setIsLoading(false);
    }
  };

  const switchOrganization = async (orgId: string) => {
    setIsLoading(true);
    try {
      setActiveOrganizationId(orgId);
      client.setActiveOrganizationId(orgId);

      const result = await organizationsApi.switch(orgId);
      const nextActiveId = result.activeOrganizationId ?? orgId;
      client.setActiveOrganizationId(nextActiveId);
      setActiveOrganizationId(nextActiveId);
      await refreshSession();
      await loadOrganizations();
    } catch (err: any) {
      console.error('Falha ao alternar organização:', err);
      setError(err.message || 'Falha ao alternar organização.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const isAuthenticated = !!user;
  const currentRole =
    organizations.find((org) => org.id === activeOrganizationId)?.role ?? null;

  return (
    <AuthContext.Provider
      value={{
        user,
        activeOrganizationId,
        organizations,
        currentRole,
        isAuthenticated,
        isLoading,
        error,
        login,
        register,
        logout,
        refreshSession,
        loadOrganizations,
        switchOrganization,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
