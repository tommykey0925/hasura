import type { TaskValidationInput, ValidationContext, ValidationResponse } from '../graphql/tasks.graphql';

// IMPORTANT: Frontend should ONLY use GraphQL via Apollo Client
// Direct API calls to Spring Boot are FORBIDDEN in this architecture
// All validation should go through Hasura Actions

// Legacy API configuration - DEPRECATED
// Use Apollo Client GraphQL mutations instead of direct API calls
const DEPRECATED_API_CONFIG = {
  note: 'DEPRECATED: Use Apollo Client GraphQL mutations via Hasura Actions',
  baseUrl: import.meta.env.VITE_GRAPHQL_ENDPOINT || 'http://hasura:8080/v1/graphql',
  timeout: 5000,
  retries: 3,
};

// Error types
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class NetworkError extends Error {
  constructor(message: string, public originalError?: Error) {
    super(message);
    this.name = 'NetworkError';
  }
}

export class ValidationApiError extends ApiError {
  constructor(
    message: string,
    public validationErrors: ValidationResponse['errors'] = [],
    status?: number
  ) {
    super(message, status, 'VALIDATION_ERROR');
    this.name = 'ValidationApiError';
  }
}

// HTTP Client with retry logic
class HttpClient {
  private async fetchWithRetry(
    url: string,
    options: RequestInit,
    retries: number = API_CONFIG.retries
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new ApiError(
          `HTTP ${response.status}: ${response.statusText}`,
          response.status
        );
      }

      return response;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof ApiError) {
        throw error;
      }

      if (error instanceof Error && error.name === 'AbortError') {
        throw new NetworkError('Request timeout');
      }

      if (retries > 0 && this.isRetryableError(error)) {
        await this.delay(1000); // Wait 1 second before retry
        return this.fetchWithRetry(url, options, retries - 1);
      }

      throw new NetworkError(
        `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      );
    }
  }

  private isRetryableError(error: unknown): boolean {
    if (error instanceof ApiError) {
      // Retry on server errors, not client errors
      return error.status ? error.status >= 500 : false;
    }
    return true; // Retry network errors
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async get<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(endpoint, API_CONFIG.baseUrl);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value);
      });
    }

    const response = await this.fetchWithRetry(url.toString(), {
      method: 'GET',
    });

    return response.json();
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const url = new URL(endpoint, API_CONFIG.baseUrl);

    const response = await this.fetchWithRetry(url.toString(), {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });

    return response.json();
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    const url = new URL(endpoint, API_CONFIG.baseUrl);

    const response = await this.fetchWithRetry(url.toString(), {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });

    return response.json();
  }

  async delete<T>(endpoint: string): Promise<T> {
    const url = new URL(endpoint, API_CONFIG.baseUrl);

    const response = await this.fetchWithRetry(url.toString(), {
      method: 'DELETE',
    });

    return response.json();
  }
}

// Create HTTP client instance
const httpClient = new HttpClient();

// DEPRECATED: Task Validation API - DO NOT USE
// Use GraphQL mutations via Apollo Client instead
export class TaskValidationApi {
  static validateTask(): never {
    throw new Error(
      'DEPRECATED: Use GraphQL mutation via Apollo Client. ' +
      'Frontend should not call Spring Boot directly. ' +
      'Use Hasura Actions for validation.'
    );
  }

  static validateTaskUpdate(): never {
    throw new Error(
      'DEPRECATED: Use GraphQL mutation via Apollo Client. ' +
      'Frontend should not call Spring Boot directly. ' +
      'Use Hasura Actions for validation.'
    );
  }

  static getValidationRules(): never {
    throw new Error(
      'DEPRECATED: Use GraphQL query via Apollo Client. ' +
      'Frontend should not call Spring Boot directly. ' +
      'Use Hasura Actions for validation.'
    );
  }

  static healthCheck(): never {
    throw new Error(
      'DEPRECATED: Use GraphQL query via Apollo Client. ' +
      'Frontend should not call Spring Boot directly. ' +
      'Use Hasura Actions for validation.'
    );
  }
}

// GraphQL API helper (for when Apollo Client is not available)
export class GraphQLApi {
  private static readonly ENDPOINT = '/v1/graphql';

  static async query<T = any>(
    query: string,
    variables?: Record<string, any>,
    headers?: Record<string, string>
  ): Promise<{ data: T; errors?: any[] }> {
    try {
      const response = await httpClient.post<{ data: T; errors?: any[] }>(
        this.ENDPOINT,
        {
          query,
          variables,
        }
      );

      if (response.errors && response.errors.length > 0) {
        throw new ApiError(
          `GraphQL errors: ${response.errors.map(e => e.message).join(', ')}`,
          400,
          'GRAPHQL_ERROR',
          response.errors
        );
      }

      return response;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new NetworkError(
        `GraphQL request failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error : undefined
      );
    }
  }

  static async mutation<T = any>(
    mutation: string,
    variables?: Record<string, any>,
    headers?: Record<string, string>
  ): Promise<{ data: T; errors?: any[] }> {
    return this.query<T>(mutation, variables, headers);
  }
}

// Authentication API (placeholder for Keycloak integration)
export class AuthApi {
  private static token: string | null = null;

  static setToken(token: string | null) {
    this.token = token;
    // Update HTTP client headers if needed
  }

  static getToken(): string | null {
    return this.token;
  }

  static isAuthenticated(): boolean {
    return !!this.token;
  }

  // Placeholder methods for Keycloak integration
  static async login(credentials: { username: string; password: string }): Promise<string> {
    // TODO: Implement Keycloak login
    throw new Error('Authentication not implemented yet');
  }

  static async logout(): Promise<void> {
    // TODO: Implement Keycloak logout
    this.token = null;
  }

  static async refreshToken(): Promise<string> {
    // TODO: Implement token refresh
    throw new Error('Token refresh not implemented yet');
  }
}

// Utilities
export const apiUtils = {
  /**
   * Check if error is retryable
   */
  isRetryableError(error: unknown): boolean {
    if (error instanceof NetworkError) return true;
    if (error instanceof ApiError) {
      return error.status ? error.status >= 500 : false;
    }
    return false;
  },

  /**
   * Extract error message from API error
   */
  getErrorMessage(error: unknown): string {
    if (error instanceof ValidationApiError) {
      return error.validationErrors.length > 0
        ? error.validationErrors[0].message
        : error.message;
    }
    if (error instanceof ApiError) {
      return error.message;
    }
    if (error instanceof NetworkError) {
      return error.message;
    }
    if (error instanceof Error) {
      return error.message;
    }
    return 'An unknown error occurred';
  },

  /**
   * Create validation context for current user
   */
  createValidationContext(
    mode: 'create' | 'update' | 'delete',
    projectId?: number,
    additionalContext?: Partial<ValidationContext>
  ): ValidationContext {
    return {
      userKeycloakId: AuthApi.getToken() ? 'current-user' : undefined, // TODO: Extract from JWT
      userRoles: ['user'], // TODO: Extract from JWT
      projectId,
      validationMode: mode,
      requestContext: {},
      businessRules: {},
      ...additionalContext,
    };
  },
};

// Export default API instance
export default {
  task: TaskValidationApi,
  graphql: GraphQLApi,
  auth: AuthApi,
  utils: apiUtils,
};