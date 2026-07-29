import type { SuccessResponse, ErrorResponse } from '@/types/auth';

// import dotenv from 'dotenv';
// dotenv.config();

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(
    message: string,
    code: string,
    status: number
  ) {
    super(message);
    this.code = code;
    this.status = status;
    this.name = 'ApiError';
  }
}

const API_BASE_URL = 'http://localhost:3000/api/v1';

// const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:3000/api/v1';
const ACTIVE_ORG_KEY = 'gentravel:active_org_id';

interface RequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

const TENANT_REQUIRED_PREFIXES = [
  "/users/",
  "/entities/",
  "/trips/",
  "/vehicles/",
];

const TENANT_OPTIONAL_PREFIXES = [
  "/auth/",
  "/health",
  "/organizations/",
];

export const client = {
  getApiUrl(path: string): string {
    return `${API_BASE_URL}${path}`;
  },

  getActiveOrganizationId(): string | null {
    return localStorage.getItem(ACTIVE_ORG_KEY);
  },

  setActiveOrganizationId(id: string | null): void {
    if (id) {
      localStorage.setItem(ACTIVE_ORG_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_ORG_KEY);
    }
  },

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = this.getApiUrl(path);

    const headers = {
      'content-type': 'application/json',
      ...options.headers,
    } as Record<string, string>;

    const activeOrgId = this.getActiveOrganizationId();
    const isTenantOptional = TENANT_OPTIONAL_PREFIXES.some((prefix) =>
      path.startsWith(prefix),
    );
    const tenantRequired = TENANT_REQUIRED_PREFIXES.some((prefix) =>
      path.startsWith(prefix),
    );

    if (activeOrgId) {
      headers["x-organization-id"] = activeOrgId;
    } else if (tenantRequired && !isTenantOptional) {
      throw new ApiError(
        "Selecione uma organização ativa antes de acessar este recurso.",
        "TENANT_REQUIRED",
        403,
      );
    }

    const config: RequestInit = {
      ...options,
      headers,
      credentials: 'include',
    };

    try {
      const response = await fetch(url, config);

      if (response.status === 429) {
        throw new ApiError(
          'Muitas requisições. Por favor, tente novamente mais tarde.',
          'RATE_LIMIT_EXCEEDED',
          429
        );
      }

      // Handle 401 Unauthorized
      if (response.status === 401) {
        // Clear active organization
        this.setActiveOrganizationId(null);

        // If not checking session or logging in, redirect to login
        const isAuthCheck =
          path.includes('/auth/session') ||
          path.includes('/auth/get-session') ||
          path.includes('/auth/sign-in') ||
          path.includes('/auth/sign-up');

        if (!isAuthCheck) {
          window.location.href = '/login';
        }

        throw new ApiError(
          'Sessão expirada. Por favor, faça login novamente.',
          'UNAUTHORIZED',
          401
        );
      }

      // Handle status code indicating error
      if (!response.ok) {
        let errorData: any;
        try {
          errorData = await response.json();
        } catch {
          errorData = null;
        }

        if (errorData && errorData.success === false) {
          throw new ApiError(
            errorData.error || 'Ocorreu um erro na requisição.',
            errorData.code || 'UNKNOWN_ERROR',
            response.status
          );
        }

        throw new ApiError(
          errorData?.message || errorData?.error || `Erro de API: ${response.statusText}`,
          'HTTP_ERROR',
          response.status
        );
      }

      // Handle successful responses
      if (response.status === 204) {
        return {} as T;
      }

      let responseData: any;
      try {
        responseData = await response.json();
      } catch {
        return {} as T;
      }

      // Check if response conforms to SuccessResponse envelope
      if (responseData && typeof responseData === 'object' && 'success' in responseData) {
        const envelope = responseData as SuccessResponse<T> | ErrorResponse;
        if (envelope.success) {
          return envelope.data;
        } else {
          throw new ApiError(
            envelope.error || 'Ocorreu um erro no servidor.',
            envelope.code || 'SERVER_ERROR',
            response.status
          );
        }
      }

      // Return raw parsed response (for direct/native Better Auth endpoints)
      return responseData as T;

    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      console.error(`Request failed [${options.method || 'GET'} ${path}]:`, error);
      throw new ApiError(
        error instanceof Error ? error.message : 'Falha na conexão com o servidor.',
        'CONNECTION_ERROR',
        500
      );
    }
  },

  async get<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(path, { ...options, method: 'GET' });
  },

  async post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(path, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  async put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(path, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  async delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(path, { ...options, method: 'DELETE' });
  }
};
