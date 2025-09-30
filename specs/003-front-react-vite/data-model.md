# Data Model: Task Management Frontend Interface

## Entity Overview

This feature leverages the existing task management entities from the database schema via Hasura GraphQL, with additional frontend-specific entities for UI state management and validation.

## Core Entities (Database/GraphQL)

### Task
**Source**: Existing PostgreSQL table via Hasura
**Purpose**: Represents work items with validation and tracking
**Key Attributes**:
- `id` (UUID): Primary identifier
- `title` (String): Task name/summary
- `description` (Text): Detailed task information
- `status` (Enum): todo, in_progress, review, done
- `priority` (Enum): low, medium, high, urgent
- `due_date` (DateTime): Task deadline
- `assigned_to` (UUID): Keycloak user ID of assignee
- `created_by` (UUID): Keycloak user ID of creator
- `project_id` (UUID): Associated project reference
- `tags` (Array[String]): Task categorization labels
- `estimated_hours` (Float): Time estimation
- `actual_hours` (Float): Time tracking
- `created_at` (DateTime): Creation timestamp
- `updated_at` (DateTime): Last modification timestamp

**Validation Rules**:
- Title: Required, 1-200 characters
- Description: Optional, max 2000 characters
- Due date: Cannot be in the past for new tasks
- Priority: Must be valid enum value
- Assigned user: Must exist in Keycloak
- Estimated hours: Must be positive number

**Relationships**:
- Belongs to Project (many-to-one)
- Assigned to User (many-to-one, via Keycloak)
- Has many Comments (one-to-many)
- Has many Attachments (one-to-many)

### Project
**Source**: Existing PostgreSQL table via Hasura
**Purpose**: Task container with member management
**Key Attributes**:
- `id` (UUID): Primary identifier
- `name` (String): Project title
- `description` (Text): Project overview
- `owner_id` (UUID): Keycloak user ID of owner
- `start_date` (Date): Project start
- `end_date` (Date): Project deadline
- `status` (Enum): active, completed, archived

### User Context
**Source**: Keycloak integration via Hasura
**Purpose**: Authenticated user information for UI
**Key Attributes**:
- `id` (UUID): Keycloak user identifier
- `email` (String): User email address
- `name` (String): Display name
- `roles` (Array[String]): User permissions

## Frontend-Specific Entities

### TaskFormState
**Purpose**: UI state for task creation/editing forms
**Attributes**:
- `id` (String): Form instance identifier
- `task` (Task): Current task data
- `validationErrors` (ValidationErrorMap): Field-level errors
- `isSubmitting` (Boolean): Form submission state
- `isDirty` (Boolean): Has unsaved changes
- `lastSaved` (DateTime): Last successful save

**State Transitions**:
- Initialize → Editing → Validating → Submitting → Saved/Error

### ValidationErrorMap
**Purpose**: Field-level validation error tracking
**Structure**:
```typescript
{
  fieldName: {
    message: string;
    code: string;
    severity: 'error' | 'warning' | 'info';
  }[]
}
```

### TaskFilter
**Purpose**: Dashboard filtering and search state
**Attributes**:
- `status` (TaskStatus[]): Status filter options
- `priority` (Priority[]): Priority filter options
- `assignee` (UUID[]): Assignee filter options
- `project` (UUID[]): Project filter options
- `searchQuery` (String): Text search
- `dateRange` (DateRange): Due date filtering
- `tags` (String[]): Tag-based filtering

### TaskListView
**Purpose**: Task list display configuration
**Attributes**:
- `viewMode` (Enum): list, kanban, calendar
- `sortBy` (String): Sort field name
- `sortDirection` (Enum): asc, desc
- `groupBy` (String): Grouping field
- `pageSize` (Number): Pagination size
- `currentPage` (Number): Current page number

### UISession
**Purpose**: User session and preference management
**Attributes**:
- `userId` (UUID): Current user identifier
- `preferences` (UserPreferences): UI settings
- `activeProject` (UUID): Currently selected project
- `recentTasks` (UUID[]): Recently viewed tasks
- `notifications` (Notification[]): User notifications

### UserPreferences
**Purpose**: Persistent user UI preferences
**Attributes**:
- `theme` (Enum): light, dark, system
- `language` (String): Locale identifier
- `timezone` (String): User timezone
- `defaultView` (String): Preferred task view
- `notificationSettings` (NotificationConfig): Alert preferences

## Validation Entity

### ValidationRequest
**Purpose**: Validation API request payload
**Attributes**:
- `entityType` (String): Type being validated (task, project)
- `entityData` (Object): Data to validate
- `operation` (Enum): create, update, delete
- `context` (Object): Additional validation context

### ValidationResponse
**Purpose**: Validation API response payload
**Attributes**:
- `isValid` (Boolean): Overall validation result
- `errors` (ValidationError[]): List of validation errors
- `warnings` (ValidationWarning[]): Non-blocking warnings
- `suggestions` (ValidationSuggestion[]): Improvement recommendations

### ValidationError
**Purpose**: Individual validation failure
**Attributes**:
- `field` (String): Field name with error
- `code` (String): Error code for i18n
- `message` (String): Human-readable error message
- `severity` (Enum): error, warning, info
- `context` (Object): Additional error context

## Entity Relationships

```
User (Keycloak)
├── owns Projects (one-to-many)
├── assigned Tasks (one-to-many)
└── has UISession (one-to-one)

Project
├── contains Tasks (one-to-many)
├── owned by User (many-to-one)
└── has ProjectMembers (one-to-many)

Task
├── belongs to Project (many-to-one)
├── assigned to User (many-to-one)
├── created by User (many-to-one)
├── has TaskFormState (one-to-one, UI only)
└── generates ValidationRequests (one-to-many)

TaskFormState
├── contains Task data (one-to-one)
├── has ValidationErrors (one-to-many)
└── tracks UISession (many-to-one)

ValidationRequest
├── validates Task/Project (many-to-one)
└── produces ValidationResponse (one-to-one)
```

## Data Flow Patterns

### Task Creation Flow
1. User initiates task creation → TaskFormState initialized
2. User inputs data → Real-time ValidationRequest to Action
3. Validation response → Update ValidationErrorMap
4. Form submission → Final validation + GraphQL mutation
5. Success → Update local cache + notification

### Task List Flow
1. User applies filters → Update TaskFilter state
2. TaskFilter changes → Generate GraphQL query
3. Query execution → Update TaskListView data
4. Real-time subscriptions → Live updates to task list

### Validation Flow
1. Form field change → Debounced ValidationRequest
2. Spring Boot Action → Business rule validation
3. ValidationResponse → Update UI error state
4. User feedback → Visual error indicators

## Performance Considerations

### Caching Strategy
- Apollo Client cache for GraphQL data
- Local Storage for user preferences
- Session Storage for temporary UI state
- Memory cache for validation results

### Optimization Patterns
- Lazy loading for large task lists
- Debounced validation requests
- Optimistic updates for better UX
- Virtual scrolling for performance