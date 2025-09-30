import { useState, useCallback, useEffect } from 'react';
import { useTaskContext } from '../context/TaskContext';
import type { TaskValidationInput, ValidationContext, ValidationResponse } from '../graphql/tasks.graphql';

interface UseTaskValidationProps {
  debounceMs?: number;
  validateOnMount?: boolean;
}

interface UseTaskValidationReturn {
  validateTask: (input: TaskValidationInput, context?: Partial<ValidationContext>) => Promise<ValidationResponse>;
  isValidating: boolean;
  lastValidation: ValidationResponse | null;
  errors: Record<string, string>;
  warnings: Record<string, string>;
  suggestions: Record<string, string>;
  clearValidation: () => void;
}

export const useTaskValidation = ({
  debounceMs = 300,
  validateOnMount = false,
}: UseTaskValidationProps = {}): UseTaskValidationReturn => {
  const { validateTask: contextValidateTask } = useTaskContext();

  const [isValidating, setIsValidating] = useState(false);
  const [lastValidation, setLastValidation] = useState<ValidationResponse | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [warnings, setWarnings] = useState<Record<string, string>>({});
  const [suggestions, setSuggestions] = useState<Record<string, string>>({});

  // Debounced validation function
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);

  const clearValidation = useCallback(() => {
    setLastValidation(null);
    setErrors({});
    setWarnings({});
    setSuggestions({});
    setIsValidating(false);
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      setDebounceTimer(null);
    }
  }, [debounceTimer]);

  const validateTask = useCallback(async (
    input: TaskValidationInput,
    context: Partial<ValidationContext> = {}
  ): Promise<ValidationResponse> => {
    // Clear existing timer
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    return new Promise((resolve, reject) => {
      const timer = setTimeout(async () => {
        try {
          setIsValidating(true);

          const fullContext: ValidationContext = {
            userKeycloakId: 'current-user', // TODO: Get from auth context
            userRoles: ['user'],
            projectId: input.project_id,
            validationMode: 'create',
            ...context,
          };

          const response = await contextValidateTask(input, fullContext);

          setLastValidation(response);

          // Process errors
          const newErrors: Record<string, string> = {};
          response.errors.forEach(error => {
            newErrors[error.field] = error.message;
          });
          setErrors(newErrors);

          // Process warnings
          const newWarnings: Record<string, string> = {};
          response.warnings.forEach(warning => {
            newWarnings[warning.field] = warning.message;
          });
          setWarnings(newWarnings);

          // Process suggestions
          const newSuggestions: Record<string, string> = {};
          response.suggestions.forEach(suggestion => {
            newSuggestions[suggestion.field] = suggestion.value;
          });
          setSuggestions(newSuggestions);

          resolve(response);
        } catch (error) {
          const errorResponse: ValidationResponse = {
            isValid: false,
            errors: [{
              field: 'general',
              message: error instanceof Error ? error.message : 'Validation service unavailable',
              code: 'SERVICE_ERROR',
              severity: 'error',
            }],
            warnings: [],
            suggestions: [],
          };

          setLastValidation(errorResponse);
          setErrors({ general: errorResponse.errors[0].message });

          reject(error);
        } finally {
          setIsValidating(false);
          setDebounceTimer(null);
        }
      }, debounceMs);

      setDebounceTimer(timer);
    });
  }, [contextValidateTask, debounceMs, debounceTimer]);

  // Validate on mount if requested
  useEffect(() => {
    if (validateOnMount) {
      // Only validate if we have a basic task structure
      // This would be called with initial form data
    }
  }, [validateOnMount, validateTask]);

  return {
    validateTask,
    isValidating,
    lastValidation,
    errors,
    warnings,
    suggestions,
    clearValidation,
  };
};

// Field-specific validation hook
export const useFieldValidation = (
  fieldName: string,
  value: any,
  taskInput: Partial<TaskValidationInput>,
  options: UseTaskValidationProps = {}
) => {
  const { validateTask, isValidating, errors, warnings, suggestions } = useTaskValidation(options);
  const [hasValidated, setHasValidated] = useState(false);

  const validateField = useCallback(async () => {
    if (!value && !hasValidated) return; // Don't validate empty fields on first render

    const fullTaskInput: TaskValidationInput = {
      title: '',
      priority: 'medium',
      project_id: 1,
      ...taskInput,
      [fieldName]: value,
    };

    try {
      await validateTask(fullTaskInput);
      setHasValidated(true);
    } catch (error) {
      console.error(`Validation error for field ${fieldName}:`, error);
    }
  }, [fieldName, value, taskInput, validateTask, hasValidated]);

  // Auto-validate when value changes
  useEffect(() => {
    validateField();
  }, [validateField]);

  return {
    error: errors[fieldName],
    warning: warnings[fieldName],
    suggestion: suggestions[fieldName],
    isValidating,
    validate: validateField,
    hasValidated,
  };
};

// Form-level validation hook
export const useFormValidation = <T extends Record<string, any>>(
  formData: T,
  mapToTaskInput: (data: T) => TaskValidationInput,
  options: UseTaskValidationProps = {}
) => {
  const { validateTask, isValidating, lastValidation, errors, warnings, suggestions, clearValidation } = useTaskValidation(options);
  const [isFormValid, setIsFormValid] = useState(false);

  const validateForm = useCallback(async () => {
    try {
      const taskInput = mapToTaskInput(formData);
      const response = await validateTask(taskInput);
      setIsFormValid(response.isValid);
      return response;
    } catch (error) {
      setIsFormValid(false);
      throw error;
    }
  }, [formData, mapToTaskInput, validateTask]);

  // Auto-validate when form data changes
  useEffect(() => {
    const timer = setTimeout(validateForm, 500); // Slightly longer debounce for full form
    return () => clearTimeout(timer);
  }, [validateForm]);

  return {
    validateForm,
    isValidating,
    isFormValid,
    lastValidation,
    errors,
    warnings,
    suggestions,
    clearValidation,
  };
};