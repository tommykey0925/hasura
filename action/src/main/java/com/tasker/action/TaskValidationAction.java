package com.tasker.action;

import com.tasker.dto.TaskValidationInput;
import com.tasker.dto.ValidationContext;
import com.tasker.dto.ValidationResponse;
import com.tasker.service.ValidationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/validation")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*") // For Hasura integration
public class TaskValidationAction {

    private final ValidationService validationService;

    @PostMapping("/task")
    public ResponseEntity<ValidationResponse> validateTask(
            @Valid @RequestBody TaskValidationInput input,
            @RequestHeader(value = "X-Hasura-User-Id", required = false) String userId,
            @RequestHeader(value = "X-Hasura-Role", required = false) String userRole) {

        log.info("Validating task with title: {}", input.getTitle());

        try {
            // Build validation context from request headers and input
            ValidationContext context = ValidationContext.builder()
                    .userKeycloakId(userId)
                    .userRoles(userRole != null ? java.util.List.of(userRole.split(",")) : java.util.List.of())
                    .projectId(input.getProjectId())
                    .validationMode("create")
                    .build();

            ValidationResponse response = validationService.validateTask(input, context);

            log.info("Task validation completed. Valid: {}, Errors: {}",
                    response.isValid(), response.getErrors().size());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error validating task", e);

            ValidationResponse errorResponse = ValidationResponse.builder()
                    .isValid(false)
                    .errors(java.util.List.of(
                            ValidationResponse.ValidationError.builder()
                                    .field("general")
                                    .message("Internal validation error occurred")
                                    .code("INTERNAL_ERROR")
                                    .severity("error")
                                    .build()
                    ))
                    .warnings(java.util.List.of())
                    .suggestions(java.util.List.of())
                    .build();

            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    @PostMapping("/task/{taskId}")
    public ResponseEntity<ValidationResponse> validateTaskUpdate(
            @PathVariable Integer taskId,
            @Valid @RequestBody TaskValidationInput input,
            @RequestHeader(value = "X-Hasura-User-Id", required = false) String userId,
            @RequestHeader(value = "X-Hasura-Role", required = false) String userRole) {

        log.info("Validating task update for task ID: {}", taskId);

        try {
            ValidationContext context = ValidationContext.builder()
                    .userKeycloakId(userId)
                    .userRoles(userRole != null ? java.util.List.of(userRole.split(",")) : java.util.List.of())
                    .projectId(input.getProjectId())
                    .validationMode("update")
                    .requestContext(java.util.Map.of("taskId", taskId))
                    .build();

            ValidationResponse response = validationService.validateTask(input, context);

            log.info("Task update validation completed. Valid: {}, Errors: {}",
                    response.isValid(), response.getErrors().size());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error validating task update", e);

            ValidationResponse errorResponse = ValidationResponse.builder()
                    .isValid(false)
                    .errors(java.util.List.of(
                            ValidationResponse.ValidationError.builder()
                                    .field("general")
                                    .message("Internal validation error occurred")
                                    .code("INTERNAL_ERROR")
                                    .severity("error")
                                    .build()
                    ))
                    .warnings(java.util.List.of())
                    .suggestions(java.util.List.of())
                    .build();

            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    @GetMapping("/validation-rules")
    public ResponseEntity<Object> getValidationRules(
            @RequestParam(value = "project_id", required = false) Integer projectId) {

        log.info("Getting validation rules for project: {}", projectId);

        // Return basic validation rules structure
        var rules = java.util.Map.of(
            "title", java.util.Map.of(
                "required", true,
                "maxLength", 255,
                "pattern", ".*"
            ),
            "priority", java.util.Map.of(
                "required", true,
                "enum", java.util.List.of("low", "medium", "high", "urgent")
            ),
            "estimatedHours", java.util.Map.of(
                "min", 0,
                "max", 1000
            ),
            "projectId", java.util.Map.of(
                "required", true,
                "min", 1
            )
        );

        return ResponseEntity.ok(rules);
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Task Validation Action is healthy");
    }
}