import { gql } from '@apollo/client';
import type {
  Task,
  TaskStatus,
  TaskPriority,
  SubscriptionTaskUpdatedArgs,
  SubscriptionTaskCreatedArgs,
  SubscriptionTaskDeletedArgs
} from '../graphql/tasks.graphql';

// Task subscription fragments
const TASK_FRAGMENT = gql`
  fragment TaskFragment on tasks {
    id
    title
    description
    status
    priority
    due_date
    created_at
    updated_at
    project_id
    assignee_keycloak_id
    estimated_hours
    actual_hours
    completion_percentage
    tags
    dependencies
    project {
      id
      name
    }
  }
`;

// Real-time subscription for task updates
export const TASK_UPDATED_SUBSCRIPTION = gql`
  ${TASK_FRAGMENT}
  subscription TaskUpdated($taskId: Int, $projectId: Int, $assigneeId: String) {
    tasks(
      where: {
        _and: [
          { id: { _eq: $taskId } }
          { project_id: { _eq: $projectId } }
          { assignee_keycloak_id: { _eq: $assigneeId } }
        ]
      }
    ) {
      ...TaskFragment
    }
  }
`;

// Real-time subscription for new tasks
export const TASK_CREATED_SUBSCRIPTION = gql`
  ${TASK_FRAGMENT}
  subscription TaskCreated($projectId: Int, $assigneeId: String) {
    tasks(
      where: {
        _and: [
          { project_id: { _eq: $projectId } }
          { assignee_keycloak_id: { _eq: $assigneeId } }
        ]
      }
      order_by: { created_at: desc }
      limit: 1
    ) {
      ...TaskFragment
    }
  }
`;

// Real-time subscription for task deletions
export const TASK_DELETED_SUBSCRIPTION = gql`
  subscription TaskDeleted($projectId: Int) {
    tasks(
      where: { project_id: { _eq: $projectId } }
    ) {
      id
    }
  }
`;

// Real-time subscription for project task changes
export const PROJECT_TASKS_SUBSCRIPTION = gql`
  ${TASK_FRAGMENT}
  subscription ProjectTasksUpdated($projectId: Int!) {
    tasks(
      where: { project_id: { _eq: $projectId } }
      order_by: [
        { priority: desc }
        { due_date: asc_nulls_last }
        { created_at: desc }
      ]
    ) {
      ...TaskFragment
    }
  }
`;

// Real-time subscription for user's assigned tasks
export const USER_TASKS_SUBSCRIPTION = gql`
  ${TASK_FRAGMENT}
  subscription UserTasksUpdated($userId: String!) {
    tasks(
      where: { assignee_keycloak_id: { _eq: $userId } }
      order_by: [
        { status: asc }
        { priority: desc }
        { due_date: asc_nulls_last }
      ]
    ) {
      ...TaskFragment
    }
  }
`;

// Real-time subscription for task status changes
export const TASK_STATUS_SUBSCRIPTION = gql`
  subscription TaskStatusUpdated($taskIds: [Int!]) {
    tasks(
      where: { id: { _in: $taskIds } }
    ) {
      id
      status
      updated_at
      completion_percentage
    }
  }
`;

// Subscription hook types
export interface UseTaskSubscriptionOptions {
  taskId?: number;
  projectId?: number;
  userId?: string;
  onTaskUpdated?: (task: Task) => void;
  onTaskCreated?: (task: Task) => void;
  onTaskDeleted?: (taskId: number) => void;
  onError?: (error: Error) => void;
}

// Real-time subscription utilities
export const taskSubscriptionUtils = {
  /**
   * Handle subscription data updates
   */
  handleTaskUpdate: (
    data: any,
    options: {
      onTaskUpdated?: (task: Task) => void;
      onTaskCreated?: (task: Task) => void;
      onTaskDeleted?: (taskId: number) => void;
    }
  ) => {
    if (!data?.tasks) return;

    const tasks = data.tasks;

    if (Array.isArray(tasks)) {
      tasks.forEach((task: Task) => {
        // Determine if this is a new task or update based on created_at
        const isNewTask = new Date(task.created_at) > new Date(Date.now() - 5000); // Within last 5 seconds

        if (isNewTask && options.onTaskCreated) {
          options.onTaskCreated(task);
        } else if (options.onTaskUpdated) {
          options.onTaskUpdated(task);
        }
      });
    }
  },

  /**
   * Format subscription variables
   */
  formatSubscriptionVariables: (options: UseTaskSubscriptionOptions) => {
    return {
      taskId: options.taskId,
      projectId: options.projectId,
      assigneeId: options.userId,
      userId: options.userId,
    };
  },

  /**
   * Get subscription query based on type
   */
  getSubscriptionQuery: (type: 'task' | 'project' | 'user' | 'status') => {
    switch (type) {
      case 'task':
        return TASK_UPDATED_SUBSCRIPTION;
      case 'project':
        return PROJECT_TASKS_SUBSCRIPTION;
      case 'user':
        return USER_TASKS_SUBSCRIPTION;
      case 'status':
        return TASK_STATUS_SUBSCRIPTION;
      default:
        return TASK_UPDATED_SUBSCRIPTION;
    }
  },

  /**
   * Merge subscription data with existing cache
   */
  mergeTaskData: (existingTasks: Task[], newTask: Task): Task[] => {
    const existingIndex = existingTasks.findIndex(task => task.id === newTask.id);

    if (existingIndex >= 0) {
      // Update existing task
      const updatedTasks = [...existingTasks];
      updatedTasks[existingIndex] = { ...updatedTasks[existingIndex], ...newTask };
      return updatedTasks;
    } else {
      // Add new task
      return [newTask, ...existingTasks];
    }
  },

  /**
   * Remove task from cache
   */
  removeTaskData: (existingTasks: Task[], taskId: number): Task[] => {
    return existingTasks.filter(task => task.id !== taskId);
  },

  /**
   * Sort tasks by priority and status
   */
  sortTasks: (tasks: Task[]): Task[] => {
    const priorityOrder: Record<TaskPriority, number> = {
      critical: 4,
      high: 3,
      medium: 2,
      low: 1,
    };

    const statusOrder: Record<TaskStatus, number> = {
      pending: 1,
      in_progress: 2,
      completed: 3,
      cancelled: 4,
    };

    return [...tasks].sort((a, b) => {
      // Sort by status first
      const statusDiff = statusOrder[a.status] - statusOrder[b.status];
      if (statusDiff !== 0) return statusDiff;

      // Then by priority
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;

      // Finally by due date
      if (a.due_date && b.due_date) {
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      if (a.due_date) return -1;
      if (b.due_date) return 1;

      // Default to creation date
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  },

  /**
   * Filter tasks by criteria
   */
  filterTasks: (
    tasks: Task[],
    filters: {
      status?: TaskStatus[];
      priority?: TaskPriority[];
      assigneeId?: string;
      projectId?: number;
      searchQuery?: string;
    }
  ): Task[] => {
    return tasks.filter(task => {
      // Status filter
      if (filters.status && !filters.status.includes(task.status)) {
        return false;
      }

      // Priority filter
      if (filters.priority && !filters.priority.includes(task.priority)) {
        return false;
      }

      // Assignee filter
      if (filters.assigneeId && task.assignee_keycloak_id !== filters.assigneeId) {
        return false;
      }

      // Project filter
      if (filters.projectId && task.project_id !== filters.projectId) {
        return false;
      }

      // Search query filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const searchableText = [
          task.title,
          task.description,
          ...(task.tags || []),
        ].join(' ').toLowerCase();

        if (!searchableText.includes(query)) {
          return false;
        }
      }

      return true;
    });
  },
};

// Export subscription queries and utilities
export {
  TASK_FRAGMENT,
  taskSubscriptionUtils as subscriptionUtils,
};