import React from 'react';
import Keycloak from 'keycloak-js';

// Keycloak configuration
const keycloakConfig = {
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8180',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'tasker',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'tasker-frontend',
};

// Keycloak initialization options
const keycloakInitOptions = {
  onLoad: 'check-sso' as const,
  silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
  checkLoginIframe: false,
  pkceMethod: 'S256' as const,
};

// Create Keycloak instance
export const keycloak = new Keycloak(keycloakConfig);

// Authentication state management
interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  refreshToken: string | null;
  user: KeycloakUser | null;
  roles: string[];
  loading: boolean;
  error: string | null;
}

interface KeycloakUser {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
}

let authState: AuthState = {
  isAuthenticated: false,
  token: null,
  refreshToken: null,
  user: null,
  roles: [],
  loading: true,
  error: null,
};

// Event listeners for auth state changes
const authListeners: Array<(state: AuthState) => void> = [];

// Notify listeners of auth state changes
const notifyAuthListeners = () => {
  authListeners.forEach(listener => listener(authState));
};

// Add auth state listener
export const addAuthListener = (listener: (state: AuthState) => void) => {
  authListeners.push(listener);
  return () => {
    const index = authListeners.indexOf(listener);
    if (index > -1) {
      authListeners.splice(index, 1);
    }
  };
};

// Get current auth state
export const getAuthState = (): AuthState => ({ ...authState });

// Initialize Keycloak
export const initKeycloak = async (): Promise<AuthState> => {
  try {
    authState.loading = true;
    authState.error = null;
    notifyAuthListeners();

    const authenticated = await keycloak.init(keycloakInitOptions);

    if (authenticated && keycloak.token) {
      await updateAuthState();
    } else {
      authState.isAuthenticated = false;
      authState.token = null;
      authState.refreshToken = null;
      authState.user = null;
      authState.roles = [];
    }

    // Set up token refresh
    setupTokenRefresh();

    authState.loading = false;
    notifyAuthListeners();

    return authState;
  } catch (error) {
    console.error('Keycloak initialization failed:', error);
    authState.loading = false;
    authState.error = error instanceof Error ? error.message : 'Authentication initialization failed';
    notifyAuthListeners();
    throw error;
  }
};

// Update auth state from Keycloak
const updateAuthState = async () => {
  if (!keycloak.authenticated || !keycloak.token) {
    return;
  }

  try {
    // Load user profile
    const userProfile = await keycloak.loadUserProfile();

    // Parse token to get roles
    const tokenParsed = keycloak.tokenParsed as any;
    const realmRoles = tokenParsed?.realm_access?.roles || [];
    const resourceRoles = tokenParsed?.resource_access?.[keycloakConfig.clientId]?.roles || [];
    const allRoles = [...realmRoles, ...resourceRoles];

    authState.isAuthenticated = true;
    authState.token = keycloak.token;
    authState.refreshToken = keycloak.refreshToken || null;
    authState.user = {
      id: userProfile.id || '',
      username: userProfile.username || '',
      email: userProfile.email || '',
      firstName: userProfile.firstName,
      lastName: userProfile.lastName,
      roles: allRoles,
    };
    authState.roles = allRoles;
    authState.error = null;

  } catch (error) {
    console.error('Failed to load user profile:', error);
    authState.error = 'Failed to load user profile';
  }
};

// Set up automatic token refresh
const setupTokenRefresh = () => {
  if (!keycloak.authenticated) {
    return;
  }

  // Refresh token before it expires
  setInterval(async () => {
    try {
      const refreshed = await keycloak.updateToken(30); // Refresh if expires in 30 seconds
      if (refreshed) {
        console.log('Token refreshed');
        await updateAuthState();
        notifyAuthListeners();
      }
    } catch (error) {
      console.error('Failed to refresh token:', error);
      authState.error = 'Session expired';
      notifyAuthListeners();
    }
  }, 10000); // Check every 10 seconds
};

// Login
export const login = async (redirectUri?: string): Promise<void> => {
  try {
    await keycloak.login({
      redirectUri: redirectUri || window.location.origin,
    });
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};

// Logout
export const logout = async (redirectUri?: string): Promise<void> => {
  try {
    await keycloak.logout({
      redirectUri: redirectUri || window.location.origin,
    });

    // Clear auth state
    authState.isAuthenticated = false;
    authState.token = null;
    authState.refreshToken = null;
    authState.user = null;
    authState.roles = [];
    authState.error = null;

    notifyAuthListeners();
  } catch (error) {
    console.error('Logout failed:', error);
    throw error;
  }
};

// Check if user has specific role
export const hasRole = (role: string): boolean => {
  return authState.roles.includes(role);
};

// Check if user has any of the specified roles
export const hasAnyRole = (roles: string[]): boolean => {
  return roles.some(role => authState.roles.includes(role));
};

// Check if user has all of the specified roles
export const hasAllRoles = (roles: string[]): boolean => {
  return roles.every(role => authState.roles.includes(role));
};

// Get current user ID for Hasura
export const getUserId = (): string | null => {
  return authState.user?.id || null;
};

// Get current token
export const getToken = (): string | null => {
  return authState.token;
};

// Get refresh token
export const getRefreshToken = (): string | null => {
  return authState.refreshToken;
};

// Force token refresh
export const refreshToken = async (): Promise<boolean> => {
  try {
    const refreshed = await keycloak.updateToken(-1); // Force refresh
    if (refreshed) {
      await updateAuthState();
      notifyAuthListeners();
    }
    return refreshed;
  } catch (error) {
    console.error('Token refresh failed:', error);
    authState.error = 'Token refresh failed';
    notifyAuthListeners();
    return false;
  }
};

// Get authentication headers for API requests
export const getAuthHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {};

  if (authState.token) {
    headers.authorization = `Bearer ${authState.token}`;
  }

  if (authState.user?.id) {
    headers['x-hasura-user-id'] = authState.user.id;
  }

  if (authState.roles.length > 0) {
    // Use the most privileged role for Hasura
    const role = authState.roles.includes('admin') ? 'admin' : 'user';
    headers['x-hasura-role'] = role;
  }

  return headers;
};

// React hook for auth state
export const useAuth = () => {
  const [state, setState] = React.useState<AuthState>(authState);

  React.useEffect(() => {
    const unsubscribe = addAuthListener(setState);
    return unsubscribe;
  }, []);

  return {
    ...state,
    login,
    logout,
    refreshToken,
    hasRole,
    hasAnyRole,
    hasAllRoles,
    getUserId,
    getToken,
    getAuthHeaders,
  };
};

// Export Keycloak instance and utilities
export default keycloak;