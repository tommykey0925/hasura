package com.tasker.config;

import com.tasker.service.ValidationService;
import org.mockito.Mockito;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Primary;

/**
 * Test configuration for Spring Boot tests.
 * Provides mock beans and test-specific configurations.
 */
@TestConfiguration
@ComponentScan(basePackages = "com.tasker")
public class TestConfig {

    /**
     * Mock ValidationService for controller tests
     */
    @Bean
    @Primary
    public ValidationService validationService() {
        return Mockito.mock(ValidationService.class);
    }
}