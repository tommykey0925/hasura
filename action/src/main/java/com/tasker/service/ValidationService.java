package com.tasker.service;

import com.tasker.dto.TaskValidationInput;
import com.tasker.dto.ValidationContext;
import com.tasker.dto.ValidationResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
public class ValidationService {

    public ValidationResponse validateTask(TaskValidationInput input, ValidationContext context) {
        log.debug("Validating task: {} for user: {}", input.getTitle(), context.getUserKeycloakId());

        List<ValidationResponse.ValidationError> errors = new ArrayList<>();
        List<ValidationResponse.ValidationWarning> warnings = new ArrayList<>();
        List<ValidationResponse.ValidationSuggestion> suggestions = new ArrayList<>();

        // Basic field validations
        validateRequiredFields(input, errors);
        validateFieldLengths(input, errors);
        validateEnums(input, errors);
        validateDateConstraints(input, errors, warnings);
        validateBusinessRules(input, context, errors, warnings);

        // Generate suggestions
        generateSuggestions(input, context, suggestions);

        boolean isValid = errors.isEmpty();

        return ValidationResponse.builder()
                .isValid(isValid)
                .errors(errors)
                .warnings(warnings)
                .suggestions(suggestions)
                .build();
    }

    private void validateRequiredFields(TaskValidationInput input, List<ValidationResponse.ValidationError> errors) {
        if (input.getTitle() == null || input.getTitle().trim().isEmpty()) {
            errors.add(createError("title", "Title is required", "REQUIRED"));
        }

        if (input.getPriority() == null || input.getPriority().trim().isEmpty()) {
            errors.add(createError("priority", "Priority is required", "REQUIRED"));
        }

        if (input.getProjectId() == null) {
            errors.add(createError("project_id", "Project ID is required", "REQUIRED"));
        }
    }

    private void validateFieldLengths(TaskValidationInput input, List<ValidationResponse.ValidationError> errors) {
        if (input.getTitle() != null && input.getTitle().length() > 255) {
            errors.add(createError("title", "Title must not exceed 255 characters", "MAX_LENGTH"));
        }

        if (input.getDescription() != null && input.getDescription().length() > 2000) {
            errors.add(createError("description", "Description must not exceed 2000 characters", "MAX_LENGTH"));
        }

        if (input.getAssigneeKeycloakId() != null && input.getAssigneeKeycloakId().length() > 100) {
            errors.add(createError("assignee_keycloak_id", "Assignee ID must not exceed 100 characters", "MAX_LENGTH"));
        }

        if (input.getTags() != null && input.getTags().size() > 10) {
            errors.add(createError("tags", "Maximum 10 tags allowed", "MAX_ITEMS"));
        }
    }

    private void validateEnums(TaskValidationInput input, List<ValidationResponse.ValidationError> errors) {
        if (input.getPriority() != null) {
            String priority = input.getPriority().toLowerCase();
            if (!List.of("low", "medium", "high", "urgent").contains(priority)) {
                errors.add(createError("priority", "Priority must be one of: low, medium, high, urgent", "INVALID_ENUM"));
            }
        }
    }

    private void validateDateConstraints(TaskValidationInput input,
                                       List<ValidationResponse.ValidationError> errors,
                                       List<ValidationResponse.ValidationWarning> warnings) {
        if (input.getDueDate() != null) {
            LocalDateTime now = LocalDateTime.now();

            if (input.getDueDate().isBefore(now)) {
                errors.add(createError("due_date", "Due date must be in the future", "INVALID_DATE"));
            } else if (input.getDueDate().isBefore(now.plusDays(1))) {
                warnings.add(createWarning("due_date", "Due date is less than 24 hours away", "SHORT_DEADLINE"));
            }
        }
    }

    private void validateBusinessRules(TaskValidationInput input,
                                     ValidationContext context,
                                     List<ValidationResponse.ValidationError> errors,
                                     List<ValidationResponse.ValidationWarning> warnings) {

        // Validate estimated hours
        if (input.getEstimatedHours() != null) {
            if (input.getEstimatedHours() < 0) {
                errors.add(createError("estimated_hours", "Estimated hours must be non-negative", "INVALID_VALUE"));
            } else if (input.getEstimatedHours() > 1000) {
                errors.add(createError("estimated_hours", "Estimated hours must not exceed 1000", "INVALID_VALUE"));
            } else if (input.getEstimatedHours() > 40) {
                warnings.add(createWarning("estimated_hours", "Task estimates over 40 hours should be broken down", "LARGE_ESTIMATE"));
            }
        }

        // Validate project access (simplified - in real implementation would check database)
        if (input.getProjectId() != null && input.getProjectId() <= 0) {
            errors.add(createError("project_id", "Invalid project ID", "INVALID_VALUE"));
        }

        // Check for duplicate titles (simplified - in real implementation would check database)
        if (context.getExistingTaskTitles() != null &&
            input.getTitle() != null &&
            context.getExistingTaskTitles().contains(input.getTitle().trim())) {
            warnings.add(createWarning("title", "A task with this title already exists", "DUPLICATE_TITLE"));
        }
    }

    private void generateSuggestions(TaskValidationInput input,
                                   ValidationContext context,
                                   List<ValidationResponse.ValidationSuggestion> suggestions) {

        // Suggest title completions
        if (input.getTitle() != null && input.getTitle().length() > 3) {
            String title = input.getTitle().toLowerCase();

            if (title.contains("implement") || title.contains("add")) {
                suggestions.add(createSuggestion("title", "AUTOCOMPLETE",
                    "Implement user authentication", "Similar to recent tasks"));
            }

            if (title.contains("fix") || title.contains("bug")) {
                suggestions.add(createSuggestion("title", "AUTOCOMPLETE",
                    "Fix authentication bug", "Common bug fix pattern"));
            }
        }

        // Suggest priority based on keywords
        if (input.getTitle() != null) {
            String title = input.getTitle().toLowerCase();
            if ((title.contains("critical") || title.contains("urgent") || title.contains("security"))
                && !"urgent".equals(input.getPriority())) {
                suggestions.add(createSuggestion("priority", "VALUE_SUGGESTION",
                    "urgent", "Title suggests high urgency"));
            }
        }

        // Suggest estimated hours based on task type
        if (input.getEstimatedHours() == null && input.getTitle() != null) {
            String title = input.getTitle().toLowerCase();
            if (title.contains("bug") || title.contains("fix")) {
                suggestions.add(createSuggestion("estimated_hours", "VALUE_SUGGESTION",
                    "4", "Bug fixes typically take 2-4 hours"));
            } else if (title.contains("implement") || title.contains("feature")) {
                suggestions.add(createSuggestion("estimated_hours", "VALUE_SUGGESTION",
                    "8", "New features typically take 6-10 hours"));
            }
        }
    }

    private ValidationResponse.ValidationError createError(String field, String message, String code) {
        return ValidationResponse.ValidationError.builder()
                .field(field)
                .message(message)
                .code(code)
                .severity("error")
                .build();
    }

    private ValidationResponse.ValidationWarning createWarning(String field, String message, String code) {
        return ValidationResponse.ValidationWarning.builder()
                .field(field)
                .message(message)
                .code(code)
                .build();
    }

    private ValidationResponse.ValidationSuggestion createSuggestion(String field, String type, String value, String reason) {
        return ValidationResponse.ValidationSuggestion.builder()
                .field(field)
                .type(type)
                .value(value)
                .reason(reason)
                .build();
    }
}