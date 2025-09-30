package com.tasker;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest(
    classes = TaskerApplication.class,
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT
)
@ActiveProfiles("test")
@TestPropertySource(properties = {
    "spring.datasource.enabled=false",
    "spring.jpa.enabled=false",
    "logging.level.com.tasker=WARN",
    "logging.level.org.springframework=WARN"
})
class TaskerApplicationTests {

    @Test
    void contextLoads() {
        // Test that the Spring context loads successfully
        // This verifies that all beans can be created without errors
    }

    @Test
    void applicationStartsWithoutErrors() {
        // Test that the application can start without database dependencies
        // This is crucial for the validation service architecture
    }
}
