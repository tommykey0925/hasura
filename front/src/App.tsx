import React from 'react';
import { ApolloProvider } from '@apollo/client/react';
import { TaskProvider } from './context/TaskContext';
import { TaskDashboard } from './components/TaskDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import apolloClient from './apollo/client';

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <div className="app-container">
        <ApolloProvider client={apolloClient}>
          <TaskProvider projectId={1} enableSubscriptions={false}>
            <TaskDashboard />
          </TaskProvider>
        </ApolloProvider>
      </div>
    </ErrorBoundary>
  );
};

export default App;
