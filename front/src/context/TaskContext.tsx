import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { useMutation, useQuery, useSubscription } from '@apollo/client/react';
import {
  TASKS_QUERY,
  CREATE_TASK_MUTATION,
  UPDATE_TASK_MUTATION,
  DELETE_TASK_MUTATION,
  VALIDATE_TASK_MUTATION,
  TASKS_SUBSCRIPTION,
  Task,
  TaskInput,
  TaskValidationInput,
  ValidationContext,
  ValidationResponse,
  TasksQueryVariables,
} from '../graphql/tasks.graphql';

// State interface
interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: Error | null;
  selectedTask: Task | null;
}

// Action types
type TaskAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: Error | null }
  | { type: 'SET_TASKS'; payload: Task[] }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: number }
  | { type: 'SELECT_TASK'; payload: Task | null };

// Context interface
interface TaskContextType extends TaskState {
  createTask: (input: TaskInput) => Promise<Task>;
  updateTask: (id: number, updates: Partial<TaskInput>) => Promise<Task>;
  deleteTask: (id: number) => Promise<void>;
  validateTask: (input: TaskValidationInput, context: ValidationContext) => Promise<ValidationResponse>;
  selectTask: (task: Task | null) => void;
  refetchTasks: () => Promise<void>;
  recoverFromError: () => Promise<void>;
}

// Initial state
const initialState: TaskState = {
  tasks: [],
  loading: false,
  error: null,
  selectedTask: null,
};

// Reducer
function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_TASKS':
      return { ...state, tasks: action.payload, loading: false, error: null };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id ? action.payload : task
        ),
        selectedTask: state.selectedTask?.id === action.payload.id ? action.payload : state.selectedTask,
      };
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload),
        selectedTask: state.selectedTask?.id === action.payload ? null : state.selectedTask,
      };
    case 'SELECT_TASK':
      return { ...state, selectedTask: action.payload };
    default:
      return state;
  }
}

// Create context
const TaskContext = createContext<TaskContextType | undefined>(undefined);

// Provider component
interface TaskProviderProps {
  children: ReactNode;
  projectId?: number;
  enableSubscriptions?: boolean;
}

export const TaskProvider: React.FC<TaskProviderProps> = ({
  children,
  projectId = 1,
  enableSubscriptions = true,
}) => {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  // Default query variables
  const defaultQueryVariables: TasksQueryVariables = {
    filter: projectId ? { project_id: { _eq: projectId } } : {},
    orderBy: [{ created_at: 'desc' }],
  };

  // Query for tasks
  const { data, loading, error, refetch } = useQuery(TASKS_QUERY, {
    variables: defaultQueryVariables,
    errorPolicy: 'all',
  });

  // Handle query results
  React.useEffect(() => {
    if (data?.tasks) {
      dispatch({ type: 'SET_TASKS', payload: data.tasks });
    }
  }, [data?.tasks]);

  React.useEffect(() => {
    if (error) {
      dispatch({ type: 'SET_ERROR', payload: error });
    }
  }, [error?.message]);

  // Subscription for real-time updates
  useSubscription(TASKS_SUBSCRIPTION, {
    variables: { filter: defaultQueryVariables.filter },
    skip: !enableSubscriptions || loading, // Skip if initial query is loading
    onData: ({ data: subscriptionData }) => {
      if (subscriptionData?.data?.tasks && !loading) {
        // Only update if not currently loading initial data
        dispatch({ type: 'SET_TASKS', payload: subscriptionData.data.tasks });
      }
    },
    onError: (error) => {
      console.error('Subscription error:', error);
      dispatch({ type: 'SET_ERROR', payload: error });
    },
  });

  // Mutations
  const [createTaskMutation] = useMutation(CREATE_TASK_MUTATION);
  const [updateTaskMutation] = useMutation(UPDATE_TASK_MUTATION);
  const [deleteTaskMutation] = useMutation(DELETE_TASK_MUTATION);
  const [validateTaskMutation] = useMutation(VALIDATE_TASK_MUTATION);

  // Action handlers
  const createTask = useCallback(async (input: TaskInput): Promise<Task> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      const { data } = await createTaskMutation({
        variables: {
          input: {
            ...input,
            project_id: projectId,
            reporter_keycloak_id: 'current-user', // Replace with actual user ID
            status: 'todo' as const,
          },
        },
      });

      const newTask = data?.insert_tasks_one;
      if (!newTask) {
        throw new Error('Failed to create task');
      }
      dispatch({ type: 'ADD_TASK', payload: newTask });
      return newTask;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error as Error });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [createTaskMutation, projectId]);

  const updateTask = useCallback(async (id: number, updates: Partial<TaskInput>): Promise<Task> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      const { data } = await updateTaskMutation({
        variables: {
          id,
          updates: {
            ...updates,
            updated_at: new Date().toISOString(),
          },
        },
      });

      const updatedTask = data?.update_tasks_by_pk;
      if (!updatedTask) {
        throw new Error('Failed to update task');
      }
      dispatch({ type: 'UPDATE_TASK', payload: updatedTask });
      return updatedTask;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error as Error });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [updateTaskMutation]);

  const deleteTask = useCallback(async (id: number): Promise<void> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      await deleteTaskMutation({
        variables: { id },
      });

      dispatch({ type: 'DELETE_TASK', payload: id });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error as Error });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [deleteTaskMutation]);

  const validateTask = useCallback(async (
    input: TaskValidationInput,
    context: ValidationContext
  ): Promise<ValidationResponse> => {
    try {
      const { data } = await validateTaskMutation({
        variables: {
          input,
          context: {
            ...context,
            projectId: projectId,
            existingTaskTitles: state.tasks.map(t => t.title),
          },
        },
      });

      const validationResult = data?.validateTask;
      if (!validationResult) {
        throw new Error('Failed to validate task');
      }

      return validationResult;
    } catch (error) {
      console.error('Validation error:', error);
      // Return a default error response
      return {
        isValid: false,
        errors: [{
          field: 'general',
          message: 'Validation service unavailable',
          code: 'SERVICE_ERROR',
          severity: 'error',
        }],
        warnings: [],
        suggestions: [],
      };
    }
  }, [validateTaskMutation, projectId, state.tasks]);

  const selectTask = useCallback((task: Task | null) => {
    dispatch({ type: 'SELECT_TASK', payload: task });
  }, []);

  const refetchTasks = useCallback(async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null }); // Clear previous errors
      await refetch();
    } catch (error) {
      console.error('Failed to refetch tasks:', error);
      dispatch({ type: 'SET_ERROR', payload: error as Error });
    }
  }, [refetch]);

  // Error recovery mechanism
  const recoverFromError = useCallback(async () => {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      dispatch({ type: 'SET_LOADING', payload: true });

      // Try to refetch data
      await refetch();

      // If successful, clear error state
      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (error) {
      console.error('Error recovery failed:', error);
      dispatch({ type: 'SET_ERROR', payload: error as Error });
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [refetch]);

  // Update loading state based on query
  React.useEffect(() => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, [loading]);

  const contextValue: TaskContextType = {
    ...state,
    createTask,
    updateTask,
    deleteTask,
    validateTask,
    selectTask,
    refetchTasks,
    recoverFromError,
  };

  return (
    <TaskContext.Provider value={contextValue}>
      {children}
    </TaskContext.Provider>
  );
};

// Hook to use context
export const useTaskContext = (): TaskContextType => {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
};

// Export context for direct usage
export { TaskContext };