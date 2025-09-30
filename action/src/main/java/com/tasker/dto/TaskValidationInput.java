package com.tasker.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskValidationInput {

    @JsonProperty("title")
    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;

    @JsonProperty("description")
    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    private String description;

    @JsonProperty("priority")
    @NotNull(message = "Priority is required")
    @Pattern(regexp = "^(low|medium|high|urgent)$", message = "Priority must be one of: low, medium, high, urgent")
    private String priority;

    @JsonProperty("project_id")
    @NotNull(message = "Project ID is required")
    @Positive(message = "Project ID must be positive")
    private Integer projectId;

    @JsonProperty("due_date")
    @Future(message = "Due date must be in the future")
    private LocalDateTime dueDate;

    @JsonProperty("assignee_keycloak_id")
    @Size(max = 100, message = "Assignee ID must not exceed 100 characters")
    private String assigneeKeycloakId;

    @JsonProperty("tags")
    @Size(max = 10, message = "Maximum 10 tags allowed")
    private List<String> tags;

    @JsonProperty("estimated_hours")
    @Min(value = 0, message = "Estimated hours must be non-negative")
    @Max(value = 1000, message = "Estimated hours must not exceed 1000")
    private Integer estimatedHours;

    @JsonProperty("parent_task_id")
    @Positive(message = "Parent task ID must be positive")
    private Integer parentTaskId;
}