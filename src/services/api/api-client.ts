import { TokenStorage } from '../auth/token-storage';
import { authService } from '../auth/auth.service';

interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: unknown;
}

class ApiClient {
  private baseUrl: string = 'http://localhost:3000/api'; // ElysiaJS default/configured base endpoint

  /**
   * Executa uma requisição HTTP aplicando interceptors de request/response.
   * Pronto para integrar com o backend em ElysiaJS.
   */
  private async request<T>(path: string, config: RequestConfig = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers = {
      'Content-Type': 'application/json',
      ...config.headers,
    } as Record<string, string>;

    // Interceptor de Requisição: Injetar token JWT se disponível
    const token = TokenStorage.getAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        method: config.method || 'GET',
        headers,
        body: config.body ? JSON.stringify(config.body) : undefined,
      });

      // Interceptor de Resposta: Tratar códigos de erro e realizar refresh silencioso
      if (!response.ok) {
        if (response.status === 401) {
          // Se receber 401 Unauthorized, tenta renovar o token usando o refresh_token
          try {
            const newToken = await authService.refreshToken();
            
            // Tenta refazer a chamada original com o novo token de acesso
            headers['Authorization'] = `Bearer ${newToken}`;
            const retryResponse = await fetch(url, {
              method: config.method || 'GET',
              headers,
              body: config.body ? JSON.stringify(config.body) : undefined,
            });
            
            if (!retryResponse.ok) {
              throw new Error(`Erro na API após refresh do token: ${retryResponse.statusText}`);
            }
            
            return await retryResponse.json() as T;
          } catch (refreshError) {
            // Se falhar a renovação do token, limpa o estado e força logout
            await authService.logout();
            window.location.href = '/login';
            throw refreshError;
          }
        }
        
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Erro de API (${response.status}): ${response.statusText}`);
      }

      return await response.json() as T;
    } catch (error) {
      console.error(`API Client Error [${config.method || 'GET'} ${path}]:`, error);
      throw error;
    }
  }

  public get<T>(path: string, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(path, { method: 'GET', headers });
  }

  public post<T>(path: string, body: unknown, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(path, { method: 'POST', body, headers });
  }

  public put<T>(path: string, body: unknown, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(path, { method: 'PUT', body, headers });
  }

  public delete<T>(path: string, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(path, { method: 'DELETE', headers });
  }
}

export const apiClient = new ApiClient();
