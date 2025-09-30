import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { RetryLink } from '@apollo/client/link/retry';

// Environment configuration for Docker container networking
const GRAPHQL_ENDPOINT = import.meta.env.VITE_GRAPHQL_ENDPOINT || 'http://hasura:8080/v1/graphql';
const HASURA_ADMIN_SECRET = import.meta.env.VITE_HASURA_ADMIN_SECRET;

// HTTP Link for GraphQL requests
const httpLink = createHttpLink({
  uri: GRAPHQL_ENDPOINT,
});

// Authentication link to add headers
const authLink = setContext((_, { headers }) => {
  // Get the authentication token from local storage if it exists
  const token = localStorage.getItem('authToken');

  const authHeaders: Record<string, string> = {};

  // Add admin secret for development (should be replaced with proper auth in production)
  if (HASURA_ADMIN_SECRET) {
    authHeaders['x-hasura-admin-secret'] = HASURA_ADMIN_SECRET;
  }

  // Add JWT token for authenticated requests
  if (token) {
    authHeaders.authorization = `Bearer ${token}`;
    // Add Hasura user role claims (these would normally come from JWT)
    authHeaders['x-hasura-role'] = 'user';
    authHeaders['x-hasura-user-id'] = 'current-user'; // TODO: Extract from JWT
  }

  return {
    headers: {
      ...headers,
      ...authHeaders,
    }
  };
});

// Error handling link
const errorLink = onError((errorOptions) => {
  const { graphQLErrors, networkError } = errorOptions;
  if (graphQLErrors) {
    graphQLErrors.forEach((error) => {
      const { message, locations, path, extensions } = error;
      console.error(
        `GraphQL error: Message: ${message}, Location: ${locations}, Path: ${path}`,
        extensions
      );

      // Handle specific GraphQL errors
      if (extensions?.code === 'access-denied') {
        // Redirect to login or refresh token
        console.warn('Access denied, redirecting to authentication');
        // TODO: Implement authentication redirect
      }
    });
  }

  if (networkError) {
    console.error(`Network error: ${networkError}`);

    // Handle network errors
    if ('statusCode' in networkError) {
      const statusCode = (networkError as any).statusCode;

      if (statusCode === 401) {
        // Clear invalid token and redirect to login
        localStorage.removeItem('authToken');
        console.warn('Unauthorized, clearing token');
        // TODO: Implement login redirect
      } else if (statusCode >= 500) {
        console.error('Server error, operation may be retried');
      }
    }
  }
});

// Retry link for failed operations
const retryLink = new RetryLink({
  delay: {
    initial: 300,
    max: Infinity,
    jitter: true
  },
  attempts: {
    max: 3,
    retryIf: (error, _operation) => {
      // Retry on network errors and 5xx server errors
      if (error && 'networkError' in error && error.networkError) {
        const networkError = error.networkError as any;
        if ('statusCode' in networkError) {
          return networkError.statusCode >= 500;
        }
        return true; // Retry other network errors
      }
      return false;
    }
  }
});

// Cache configuration
const cache = new InMemoryCache({
  typePolicies: {
    Task: {
      fields: {
        // Configure caching policy for task fields
        assignees: {
          merge: false, // Replace array instead of merging
        },
        dependencies: {
          merge: false,
        },
        tags: {
          merge: false,
        },
      },
    },
    Project: {
      fields: {
        tasks: {
          merge: false,
        },
        members: {
          merge: false,
        },
      },
    },
    Query: {
      fields: {
        tasks: {
          // Configure pagination for tasks
          keyArgs: ['where', 'order_by'],
          merge(existing, incoming) {
            return incoming || existing || [];
          },
        },
        projects: {
          keyArgs: ['where', 'order_by'],
          merge(existing, incoming) {
            return incoming || existing || [];
          },
        },
      },
    },
  },
});

// Create Apollo Client instance
export const apolloClient = new ApolloClient({
  link: from([
    errorLink,
    retryLink,
    authLink,
    httpLink,
  ]),
  cache,
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
      errorPolicy: 'all',
    },
    query: {
      fetchPolicy: 'cache-first',
      errorPolicy: 'all',
    },
    mutate: {
      errorPolicy: 'all',
    },
  },
  devtools: {
    enabled: import.meta.env.MODE === 'development',
  },
});

// Cleanup function for when app unmounts
export const cleanupApolloClient = () => {
  try {
    apolloClient.stop();
    apolloClient.clearStore();
    console.log('Apollo Client cleaned up successfully');
  } catch (error) {
    console.error('Error cleaning up Apollo Client:', error);
  }
};

// Utility functions for Apollo Client operations

/**
 * Clear the Apollo Client cache
 */
export const clearCache = () => {
  apolloClient.cache.reset();
};

/**
 * Refetch all active queries
 */
export const refetchQueries = () => {
  apolloClient.refetchQueries({ include: 'active' });
};

/**
 * Update authentication token
 */
export const updateAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem('authToken', token);
  } else {
    localStorage.removeItem('authToken');
  }

  // Reset cache to clear any cached data with old permissions
  clearCache();
};

/**
 * Check if client is authenticated
 */
export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('authToken');
};

/**
 * Get current authentication headers
 */
export const getAuthHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {};

  if (HASURA_ADMIN_SECRET) {
    headers['x-hasura-admin-secret'] = HASURA_ADMIN_SECRET;
  }

  const token = localStorage.getItem('authToken');
  if (token) {
    headers.authorization = `Bearer ${token}`;
    headers['x-hasura-role'] = 'user';
    headers['x-hasura-user-id'] = 'current-user';
  }

  return headers;
};

// Export the client as default
export default apolloClient;