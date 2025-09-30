<!--
Sync Impact Report:
- Version change: 2.1.0 → 2.1.1 (PATCH: Template consistency fix)
- Modified sections: None
- Added components: None
- Removed components: None
- Templates requiring updates:
  ✅ Updated plan-template.md constitution version reference from v2.0.0 to v2.1.0
- Follow-up TODOs: None
-->

# Tasker Constitution

## Core Principles

### I. GraphQL-First Design
Every feature starts with GraphQL schema definition in Hasura. Custom business logic implemented via Hasura Actions using Spring Boot. Database schema changes tracked through Hasura migrations with PostgreSQL as the source of truth.

**Rationale**: Ensures type-safe API contracts and leverages Hasura's auto-generated queries/mutations while extending with custom Actions for complex business logic.

### II. Hasura Action Boundaries
Complex business logic implemented as Spring Boot Actions, not database functions. Actions handle authentication, authorization, data validation, and business rules. Simple CRUD operations use auto-generated Hasura resolvers.

**Rationale**: Separates concerns between declarative data access (Hasura) and imperative business logic (Spring Boot Actions) in our task management system.

### III. Test-First Development (NON-NEGOTIABLE)
All features require tests written before implementation. GraphQL operation tests for schema validation. Integration tests for Hasura Actions. End-to-end tests for complete user workflows.

**Rationale**: Ensures code quality and prevents regressions in a system where data relationships and business logic span GraphQL schema and custom Actions.

### IV. Database Schema as Source of Truth
PostgreSQL schema defines the complete data model. Hasura tracks schema automatically via migrations. Foreign keys and constraints enforced at database level. Schema changes require migration files.

**Rationale**: Ensures data integrity and leverages PostgreSQL's relational capabilities while maintaining Hasura's auto-generated GraphQL operations.

### V. Action-Frontend Integration
React frontend communicates with Hasura GraphQL endpoint exclusively. Custom business logic accessed through Hasura Actions. Real-time subscriptions used for live updates. GraphQL client libraries (Apollo/Relay) handle caching and state management. No direct Action endpoints called from frontend.

**Rationale**: Maintains unified GraphQL interface and enables real-time capabilities while leveraging React's component model and GraphQL client ecosystem.

## Development Workflow

### Code Quality Gates
All pull requests must pass GraphQL schema validation, Action tests, and type checking. Code reviews required for all Hasura migrations and Action implementations. Performance testing mandatory for complex Actions and GraphQL operations.

### Testing Strategy
GraphQL operation tests for schema compliance, unit tests for Action business logic, integration tests for Action-Hasura communication. End-to-end tests for complete GraphQL workflows.

## Security Requirements

### Authentication & Authorization
Keycloak handles all user authentication and identity management. Hasura validates Keycloak-issued JWT tokens for GraphQL operations. Actions receive authenticated Keycloak user context from Hasura. Permission rules defined in Hasura based on Keycloak user roles and attributes.

### Data Protection
User identity managed exclusively through Keycloak - no internal user tables. Sensitive data protected through Hasura row-level security using Keycloak user IDs. Action endpoints secured through Hasura admin secret and JWT validation. Real-time subscriptions filtered by Keycloak user permissions. Audit logging for all data modifications.

## Governance

### Amendment Process
Constitution changes require documentation of impact on Hasura schema and Actions. All template updates must account for GraphQL patterns. Hasura migration compatibility verified for schema changes.

### Compliance Verification
All feature implementations must verify GraphQL schema compliance and Action integration patterns. Complexity deviations require explicit justification with Hasura-first alternatives. Development guidelines automatically generated from feature plans.

**Version**: 2.1.1 | **Ratified**: 2025-09-20 | **Last Amended**: 2025-09-20