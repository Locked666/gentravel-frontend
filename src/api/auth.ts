import { client } from './client';
import type { SessionDto, CurrentUserResponse } from '@/types/auth';

export const authApi = {
  // Better Auth native signup
  async signUp(input: {
    name: string;
    email: string;
    password: string;
    image?: string | null;
    callbackURL?: string | null;
    rememberMe?: boolean;
    avatar?: string | null;
  }): Promise<unknown> {
    return client.post<unknown>('/auth/sign-up/email', input);
  },

  // Better Auth native signin
  async signIn(input: {
    email: string;
    password: string;
    callbackURL?: string | null;
    rememberMe?: boolean;
  }): Promise<unknown> {
    return client.post<unknown>('/auth/sign-in/email', input);
  },

  // Better Auth native signout
  async signOut(): Promise<void> {
    await client.post<void>('/auth/sign-out');
  },

  // Better Auth native session info
  async getSession(): Promise<unknown> {
    return client.get<unknown>('/auth/get-session');
  },

  // Better Auth native request password reset
  async requestPasswordReset(input: {
    email: string;
    redirectTo?: string;
  }): Promise<unknown> {
    return client.post<unknown>('/auth/request-password-reset', input);
  },

  // Better Auth native reset password
  async resetPassword(input: {
    newPassword: string;
    token?: string;
  }): Promise<unknown> {
    return client.post<unknown>('/auth/reset-password', input);
  },

  // Custom session endpoint (returns normalized SessionDto)
  async getNormalizedSession(): Promise<SessionDto> {
    return client.get<SessionDto>('/auth/session');
  },

  // Custom refresh session endpoint
  async refreshSession(): Promise<SessionDto> {
    return client.post<SessionDto>('/auth/refresh-session');
  },

  // Custom get me info
  async getMe(): Promise<CurrentUserResponse> {
    return client.get<CurrentUserResponse>('/users/me');
  }
};
export default authApi;
