package com.tasker.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ValidationContext {

    @JsonProperty("user_keycloak_id")
    private String userKeycloakId;

    @JsonProperty("user_roles")
    private List<String> userRoles;

    @JsonProperty("project_id")
    private Integer projectId;

    @JsonProperty("project_permissions")
    private List<String> projectPermissions;

    @JsonProperty("existing_task_titles")
    private List<String> existingTaskTitles;

    @JsonProperty("validation_mode")
    private String validationMode; // "create", "update", "delete"

    @JsonProperty("request_context")
    private Map<String, Object> requestContext;

    @JsonProperty("business_rules")
    private Map<String, Object> businessRules;
}