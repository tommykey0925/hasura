# Quickstart: Task Management Frontend Interface

## Development Environment Setup

### Prerequisites
- Node.js 18+ with pnpm
- Java 17+ with Maven
- Docker and Docker Compose
- VS Code or IntelliJ IDEA

### Initial Setup
```bash
# Clone and navigate to project
cd /workspace/tasker

# Start Hasura and PostgreSQL
docker-compose up -d hasura postgres keycloak

# Setup frontend development environment
cd front/
pnpm install
pnpm dev

# Setup backend development environment (in new terminal)
cd action/
mvn clean install
mvn spring-boot:run
```

## Development Workflow

### 1. Frontend Development (React + Vite + pnpm)
```bash
# Navigate to frontend directory
cd front/

# Install dependencies
pnpm install

# Start development server
pnpm dev

# Run tests
pnpm test

# Build for production
pnpm build
```

### 2. Backend Development (Spring Boot Actions)
```bash
# Navigate to action directory
cd action/

# Run validation API server
mvn spring-boot:run

# Run tests
mvn test

# Build JAR
mvn clean package
```

### 3. GraphQL Integration
```bash
# Access Hasura Console
open http://localhost:8080/console

# Test GraphQL operations
curl -X POST http://localhost:8080/v1/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $KEYCLOAK_TOKEN" \
  -d '{
    "query": "query { tasks { id title status priority } }"
  }'
```

## Feature Validation Scenarios

### Scenario 1: Task Creation with Validation
**Given**: User wants to create a new task
**When**: User fills out task form with invalid data
**Then**: Real-time validation shows errors before submission

```bash
# Test task validation endpoint
curl -X POST http://localhost:3000/validate-task \
  -H "Content-Type: application/json" \
  -d '{
    "title": "",
    "priority": "invalid",
    "project_id": 999
  }'

# Expected response: validation errors for empty title, invalid priority, non-existent project
```

### Scenario 2: Real-time Task Updates
**Given**: User views task dashboard
**When**: Another user updates a task
**Then**: Dashboard shows live updates without refresh

```javascript
// Test GraphQL subscription
subscription {
  tasks(where: {assignee_keycloak_id: {_eq: $userId}}) {
    id
    title
    status
    priority
    updated_at
  }
}
```

### Scenario 3: Task Assignment Validation
**Given**: User attempts to assign task to team member
**When**: User selects assignee not in project
**Then**: Validation prevents assignment with clear error message

```bash
# Test assignment validation
curl -X POST http://localhost:8080/v1/graphql \
  -H "Content-Type: application/json" \
  -H "X-Hasura-Admin-Secret: $HASURA_ADMIN_SECRET" \
  -d '{
    "query": "mutation ValidateTaskAssignment($task_id: Int!, $assignee_id: String!) { validateTaskAssignment(task_id: $task_id, assignee_keycloak_id: $assignee_id, context: {operation: ASSIGN, keycloak_user_id: \"user1\"}) { isValid errors { field message } } }",
    "variables": {
      "task_id": 1,
      "assignee_id": "non-member-user"
    }
  }'
```

### Scenario 4: Responsive Design Testing
**Given**: User accesses task interface on mobile device
**When**: User navigates through task list and forms
**Then**: Interface adapts seamlessly to screen size

```bash
# Test responsive breakpoints
# Desktop: 1920x1080
# Tablet: 768x1024
# Mobile: 375x667

# Use browser dev tools or:
npx playwright test responsive-design.spec.js
```

## Integration Testing

### Frontend-Backend Integration
```javascript
// Test task creation flow
describe('Task Creation Integration', () => {
  test('creates task with validation', async () => {
    // 1. Mock Keycloak authentication
    // 2. Fill task form with valid data
    // 3. Submit form
    // 4. Verify GraphQL mutation called
    // 5. Verify task appears in list
  });
});
```

### GraphQL-Action Integration
```java
// Test validation action
@Test
public void testTaskValidation() {
    // 1. Send invalid task data to validation endpoint
    // 2. Verify validation errors returned
    // 3. Send valid task data
    // 4. Verify validation passes
}
```

## Performance Benchmarks

### Frontend Performance
- **Initial load**: < 2 seconds
- **Task list rendering**: < 100ms for 100 tasks
- **Form validation**: < 50ms response time
- **Real-time updates**: < 200ms latency

```bash
# Run performance tests
cd front/
pnpm run lighthouse-ci
pnpm run benchmark
```

### Backend Performance
- **Validation API**: < 100ms response time
- **Database queries**: < 50ms for complex joins
- **Concurrent users**: Support 100+ simultaneous users

```bash
# Run load tests
cd action/
mvn test -Dtest=LoadTest
```

## Common Development Tasks

### Adding New Task Field
1. Update database schema in `.devcontainer/init.sql`
2. Run Hasura migration
3. Update GraphQL types in `contracts/`
4. Add validation rules in Spring Boot Action
5. Update React form components
6. Add tests for new field

### Implementing New Validation Rule
1. Define business rule in Spring Boot Action
2. Add validation endpoint to GraphQL Actions
3. Update frontend validation logic
4. Add error messages for i18n
5. Write integration tests

### Debugging Common Issues
```bash
# Check Hasura logs
docker logs tasker_hasura_1

# Check backend logs
tail -f action/logs/app.log

# Check frontend console
# Open browser dev tools -> Console

# Test GraphQL queries
# Use Hasura Console -> GraphiQL tab
```

## Environment Configuration

### Development Environment Variables
```bash
# Frontend (.env.development)
VITE_GRAPHQL_ENDPOINT=http://localhost:8080/v1/graphql
VITE_KEYCLOAK_URL=http://localhost:8180
VITE_KEYCLOAK_REALM=tasker
VITE_KEYCLOAK_CLIENT_ID=tasker-frontend

# Backend (application-dev.yml)
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/tasker
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: http://localhost:8180/realms/tasker
```

### Production Environment Variables
```bash
# Frontend (.env.production)
VITE_GRAPHQL_ENDPOINT=https://api.tasker.example.com/v1/graphql
VITE_KEYCLOAK_URL=https://auth.tasker.example.com
VITE_KEYCLOAK_REALM=tasker
VITE_KEYCLOAK_CLIENT_ID=tasker-frontend

# Backend (application-prod.yml)
spring:
  datasource:
    url: ${DATABASE_URL}
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: ${KEYCLOAK_ISSUER_URI}
```

## Troubleshooting

### Common Issues
1. **CORS errors**: Check Hasura CORS settings
2. **Authentication failures**: Verify Keycloak configuration
3. **GraphQL errors**: Check Hasura permissions and schema
4. **Validation not working**: Verify Action endpoint connectivity
5. **Build failures**: Check Node.js/Java versions and dependencies

### Debug Commands
```bash
# Check service status
docker-compose ps

# View logs
docker-compose logs hasura
docker-compose logs postgres
docker-compose logs keycloak

# Reset development environment
docker-compose down -v
docker-compose up -d
```

## Testing Checklist

### Manual Testing
- [ ] Task creation with valid data
- [ ] Task creation with invalid data (validation errors)
- [ ] Task editing and real-time updates
- [ ] Task assignment to project members
- [ ] Task filtering and search
- [ ] Mobile responsiveness
- [ ] Keycloak authentication flow
- [ ] Error handling and user feedback

### Automated Testing
- [ ] Unit tests for React components
- [ ] Integration tests for GraphQL operations
- [ ] End-to-end tests for user workflows
- [ ] API tests for validation endpoints
- [ ] Performance tests for frontend and backend
- [ ] Security tests for authentication and authorization