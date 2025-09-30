import { gql } from '@apollo/client';

// Task Fragments
export const TASK_FRAGMENT = gql`
  fragment TaskInfo on tasks {
    id
    title
    description
    status
    priority
    due_date
    assignee_keycloak_id
    project_id
    reporter_keycloak_id
    tags
    estimated_hours
    actual_hours
    created_at
    updated_at
  }
`;

// Queries
export const TASKS_QUERY = gql`
  ${TASK_FRAGMENT}
  query GetTasks($filter: tasks_bool_exp, $orderBy: [tasks_order_by!], $limit: Int, $offset: Int) {
    tasks(where: $filter, order_by: $orderBy, limit: $limit, offset: $offset) {
      ...TaskInfo
    }
  }
`;

export const TASK_BY_ID_QUERY = gql`
  ${TASK_FRAGMENT}
  query GetTaskById($id: Int!) {
    tasks_by_pk(id: $id) {
      ...TaskInfo
    }
  }
`;

export const TASKS_AGGREGATE_QUERY = gql`
  query GetTasksAggregate($filter: tasks_bool_exp) {
    tasks_aggregate(where: $filter) {
      aggregate {
        count
      }
    }
  }
`;

// Mutations
export const CREATE_TASK_MUTATION = gql`
  ${TASK_FRAGMENT}
  mutation CreateTask($input: tasks_insert_input!) {
    insert_tasks_one(object: $input) {
      ...TaskInfo
    }
  }
`;

export const UPDATE_TASK_MUTATION = gql`
  ${TASK_FRAGMENT}
  mutation UpdateTask($id: Int!, $updates: tasks_set_input!) {
    update_tasks_by_pk(pk_columns: { id: $id }, _set: $updates) {
      ...TaskInfo
    }
  }
`;

export const DELETE_TASK_MUTATION = gql`
  mutation DeleteTask($id: Int!) {
    delete_tasks_by_pk(id: $id) {
      id
    }
  }
`;

export const BULK_UPDATE_TASKS_MUTATION = gql`
  ${TASK_FRAGMENT}
  mutation BulkUpdateTasks($updates: [tasks_updates!]!) {
    update_tasks_many(updates: $updates) {
      returning {
        ...TaskInfo
      }
    }
  }
`;

// Hasura Action Mutations (for validation)
export const VALIDATE_TASK_MUTATION = gql`
  mutation ValidateTask($input: TaskValidationInput!, $context: ValidationContext!) {
    validateTask(input: $input, context: $context) {
      isValid
      errors {
        field
        message
        code
        severity
      }
      warnings {
        field
        message
        code
      }
      suggestions {
        field
        type
        value
        reason
      }
    }
  }
`;

// Subscriptions
export const TASKS_SUBSCRIPTION = gql`
  ${TASK_FRAGMENT}
  subscription TasksSubscription($filter: tasks_bool_exp) {
    tasks(where: $filter) {
      ...TaskInfo
    }
  }
`;

export const TASK_CHANGES_SUBSCRIPTION = gql`
  ${TASK_FRAGMENT}
  subscription TaskChangesSubscription($id: Int!) {
    tasks_by_pk(id: $id) {
      ...TaskInfo
    }
  }
`;

// TypeScript types for better type safety
export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string;
  assignee_keycloak_id?: string;
  project_id: number;
  reporter_keycloak_id?: string;
  tags?: string[];
  estimated_hours?: number;
  actual_hours?: number;
  created_at: string;
  updated_at: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  priority: TaskPriority;
  project_id: number;
  due_date?: string;
  assignee_keycloak_id?: string;
  tags?: string[];
  estimated_hours?: number;
}

export interface TaskValidationInput {
  title: string;
  description?: string;
  priority: TaskPriority;
  project_id: number;
  due_date?: string;
  assignee_keycloak_id?: string;
  tags?: string[];
  estimated_hours?: number;
  parent_task_id?: number;
}

export interface ValidationContext {
  userKeycloakId?: string;
  userRoles?: string[];
  projectId?: number;
  projectPermissions?: string[];
  existingTaskTitles?: string[];
  validationMode?: 'create' | 'update' | 'delete';
  requestContext?: Record<string, any>;
  businessRules?: Record<string, any>;
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
  severity: string;
}

export interface ValidationWarning {
  field: string;
  message: string;
  code: string;
}

export interface ValidationSuggestion {
  field: string;
  type: string;
  value: string;
  reason: string;
}

export interface ValidationResponse {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  suggestions: ValidationSuggestion[];
}

export interface TasksQueryVariables {
  filter?: any;
  orderBy?: any[];
  limit?: number;
  offset?: number;
}

export interface TasksQueryResult {
  tasks: Task[];
}

export interface CreateTaskVariables {
  input: TaskInput;
}

export interface UpdateTaskVariables {
  id: number;
  updates: Partial<TaskInput>;
}

export interface DeleteTaskVariables {
  id: number;
}

export interface ValidateTaskVariables {
  input: TaskValidationInput;
  context: ValidationContext;
}