export type SuccessResponse<T> = {
  success: true;
  data: T;
  message?: string;
};

export type ErrorResponse = {
  success: false;
  error: string;
  code: string;
};

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}

export interface SessionDto {
  user: AuthUser;
  activeOrganizationId: string | null;
}

export interface OrganizationMembership {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  metadata: Record<string, unknown> | null;
  role: "administrador" | "gestor" | "tecnico" | string;
  memberSince: string;
}

export interface CurrentUserResponse {
  user: AuthUser;
  activeOrganizationId: string | null;
  tenant: {
    organizationId: string;
    role: "administrador" | "gestor" | "tecnico" | string;
  } | null;
}

export interface AuthContextValue {
  user: AuthUser | null;
  activeOrganizationId: string | null;
  organizations: OrganizationMembership[];
  currentRole: OrganizationMembership["role"] | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login(input: { email: string; password: string; rememberMe?: boolean }): Promise<void>;
  register(input: { name: string; email: string; password: string; avatar?: string | null }): Promise<void>;
  logout(): Promise<void>;
  refreshSession(): Promise<void>;
  loadOrganizations(): Promise<void>;
  switchOrganization(organizationId: string): Promise<void>;
}
