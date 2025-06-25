# Development Guide
# DataOrch-Platform

## 1. Introduction

This guide is intended for developers who want to contribute to the DataOrch-Platform project. It covers the development environment setup, coding standards, testing procedures, and contribution workflow.

## 2. Development Environment Setup

### 2.1 Prerequisites

- Git
- JDK 17
- Maven or Gradle
- Docker and Docker Compose
- Kubernetes (Minikube)
- IDE (IntelliJ IDEA, Eclipse, or VS Code recommended)
- Scala SDK (for Spark components)
- Python 3.8+ (for scripts and utilities)

### 2.2 Clone the Repository

```bash
git clone https://github.com/yourusername/DataOrch-Platform.git
cd DataOrch-Platform
```

### 2.3 Local Development Environment

1. **Start Local Services**:
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

2. **Configure IDE**:
   - Import the project as a Maven/Gradle project
   - Set up code formatting rules from `.editorconfig`
   - Configure Java and Scala compilers to use the correct versions

3. **Build the Project**:
   ```bash
   # For Maven
   mvn clean install -DskipTests
   
   # For Gradle
   ./gradlew build -x test
   ```

## 3. Project Structure

```
DataOrch-Platform/
├── ingestion/              # Kafka producer components
│   ├── src/                # Source code
│   ├── pom.xml             # Maven build file
│   └── README.md           # Component documentation
├── processing/             # Spark streaming jobs
│   ├── src/                # Source code
│   ├── pom.xml             # Maven build file
│   └── README.md           # Component documentation
├── api-server/             # Spring Boot REST API
│   ├── src/                # Source code
│   ├── pom.xml             # Maven build file
│   └── README.md           # Component documentation
├── dashboards/             # Grafana dashboard definitions
│   ├── system/             # System dashboards
│   ├── analytics/          # Analytics dashboards
│   └── README.md           # Dashboard documentation
├── monitoring/             # Prometheus and monitoring configs
│   ├── prometheus/         # Prometheus configuration
│   ├── grafana/            # Grafana configuration
│   └── README.md           # Monitoring documentation
├── k8s/                    # Kubernetes manifests
│   ├── ingestion/          # Ingestion component manifests
│   ├── processing/         # Processing component manifests
│   ├── api-server/         # API server manifests
│   ├── monitoring/         # Monitoring manifests
│   └── README.md           # Kubernetes documentation
├── jenkins/                # Jenkins pipeline configurations
│   ├── Jenkinsfile         # Main pipeline definition
│   └── scripts/            # Jenkins pipeline scripts
├── scripts/                # Utility scripts
│   ├── setup.sh            # Setup script
│   ├── test.sh             # Test script
│   └── deploy.sh           # Deployment script
├── docs/                   # Documentation
│   ├── idea.md             # Project idea and overview
│   ├── srs.md              # Software Requirements Specification
│   ├── technical-spec.md   # Technical Specification
│   ├── user-guide.md       # User Guide
│   └── development-guide.md # Development Guide
├── docker-compose.yml      # Production Docker Compose
├── docker-compose.dev.yml  # Development Docker Compose
└── README.md               # Project README
```

## 4. Development Workflow

### 4.1 Branching Strategy

We follow the GitFlow branching model:

- `main`: Production-ready code
- `develop`: Integration branch for features
- `feature/*`: Feature branches
- `bugfix/*`: Bug fix branches
- `release/*`: Release preparation branches
- `hotfix/*`: Urgent fixes for production

### 4.2 Development Process

1. **Create a Feature Branch**:
   ```bash
   git checkout develop
   git pull
   git checkout -b feature/your-feature-name
   ```

2. **Implement Your Changes**:
   - Follow the coding standards
   - Write tests for your code
   - Update documentation as needed

3. **Run Tests Locally**:
   ```bash
   # For Maven
   mvn test
   
   # For Gradle
   ./gradlew test
   ```

4. **Commit Your Changes**:
   ```bash
   git add .
   git commit -m "feat: Add your feature description"
   ```

5. **Push Your Branch**:
   ```bash
   git push -u origin feature/your-feature-name
   ```

6. **Create a Pull Request**:
   - Create a PR from your feature branch to `develop`
   - Fill in the PR template with details about your changes
   - Request reviews from team members

### 4.3 Commit Message Convention

We follow the Conventional Commits specification:

- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Changes that do not affect the meaning of the code
- `refactor`: A code change that neither fixes a bug nor adds a feature
- `perf`: A code change that improves performance
- `test`: Adding missing tests or correcting existing tests
- `chore`: Changes to the build process or auxiliary tools

Example:
```
feat(ingestion): Add support for custom event types

This commit adds support for custom event types in the Kafka producer.
It includes:
- New event type validator
- Schema registration for custom types
- Documentation updates
```

## 5. Coding Standards

### 5.1 Java Code Style

- Follow Google Java Style Guide
- Use meaningful variable and method names
- Keep methods small and focused
- Document public APIs with Javadoc
- Use proper exception handling

### 5.2 Scala Code Style

- Follow the official Scala Style Guide
- Use functional programming paradigms where appropriate
- Prefer immutable data structures
- Use type inference where it improves readability

### 5.3 YAML/Configuration Style

- Use 2-space indentation
- Use kebab-case for keys
- Group related configuration together
- Comment complex configurations

## 6. Testing

### 6.1 Unit Testing

- Write unit tests for all new code
- Use JUnit 5 for Java code
- Use ScalaTest for Scala code
- Aim for high test coverage (>80%)
- Mock external dependencies

Example Java test:
```java
@Test
void shouldProcessValidEvent() {
    // Given
    Event event = new Event("test-id", "page_view", Instant.now(), "web", Map.of("page", "/home"));
    
    // When
    boolean result = eventProcessor.process(event);
    
    // Then
    assertTrue(result);
    verify(eventRepository).save(any(EventEntity.class));
}
```

### 6.2 Integration Testing

- Test component interactions
- Use test containers for database and Kafka testing
- Set up dedicated test resources

Example integration test:
```java
@SpringBootTest
@Testcontainers
class EventApiIntegrationTest {
    
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:13")
        .withDatabaseName("test-db")
        .withUsername("test")
        .withPassword("test");
    
    @Test
    void shouldStoreEventAndRetrieveIt() {
        // Given
        EventRequest request = new EventRequest("page_view", "web", Map.of("page", "/home"));
        
        // When
        ResponseEntity<EventResponse> response = restTemplate.postForEntity("/api/v1/events", request, EventResponse.class);
        
        // Then
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody().getId());
        
        // Verify retrieval
        ResponseEntity<EventResponse> getResponse = restTemplate.getForEntity("/api/v1/events/" + response.getBody().getId(), EventResponse.class);
        assertEquals(HttpStatus.OK, getResponse.getStatusCode());
    }
}
```

### 6.3 End-to-End Testing

- Test the complete flow from ingestion to API
- Use Docker Compose for the test environment
- Verify data consistency across components

## 7. Building Components

### 7.1 Ingestion Component

```bash
cd ingestion
mvn clean package
```

This produces:
- `target/ingestion-1.0.0.jar`: The Kafka producer application
- Docker image: `dataorch/ingestion:latest`

### 7.2 Processing Component

```bash
cd processing
mvn clean package
```

This produces:
- `target/processing-1.0.0.jar`: The Spark streaming application
- Docker image: `dataorch/processing:latest`

### 7.3 API Server Component

```bash
cd api-server
mvn clean package
```

This produces:
- `target/api-server-1.0.0.jar`: The Spring Boot application
- Docker image: `dataorch/api-server:latest`

## 8. Debugging

### 8.1 Remote Debugging

1. **Java Components**:
   - Add the following to the JVM arguments:
     ```
     -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005
     ```
   - Connect your IDE to port 5005

2. **Spark Jobs**:
   - Add the following to `spark-submit`:
     ```
     --conf spark.driver.extraJavaOptions="-agentlib:jdwp=transport=dt_socket,server=y,suspend=y,address=*:5005"
     ```
   - Connect your IDE to port 5005 before the job starts

### 8.2 Logging

- Use SLF4J for logging
- Configure log levels in `application.properties` or `logback.xml`
- Use structured logging format (JSON) in production
- Include correlation IDs for request tracing

Example logging configuration:
```xml
<configuration>
  <appender name="CONSOLE" class="ch.qos.logback.core.ConsoleAppender">
    <encoder class="net.logstash.logback.encoder.LogstashEncoder"/>
  </appender>
  
  <root level="INFO">
    <appender-ref ref="CONSOLE" />
  </root>
  
  <logger name="com.dataorch" level="DEBUG" />
</configuration>
```

## 9. Deployment

### 9.1 Local Deployment

```bash
# Start all components
docker-compose up -d

# Start specific component
docker-compose up -d api-server
```

### 9.2 Kubernetes Deployment

```bash
# Deploy all components
kubectl apply -f k8s/

# Deploy specific component
kubectl apply -f k8s/api-server/
```

### 9.3 CI/CD Pipeline

The Jenkins pipeline automatically:
1. Builds all components
2. Runs tests
3. Creates Docker images
4. Deploys to Kubernetes

To trigger the pipeline:
- Push to `develop` branch (triggers development deployment)
- Push to `main` branch (triggers production deployment)
- Create a tag (triggers release deployment)

## 10. Contributing

### 10.1 Submitting Changes

1. Ensure your code passes all tests
2. Update documentation as needed
3. Create a pull request to the `develop` branch
4. Wait for code review and address any feedback
5. Once approved, your changes will be merged

### 10.2 Code Review Process

All changes must be reviewed before merging:
- Code quality and style
- Test coverage
- Documentation updates
- Performance considerations
- Security implications

### 10.3 Documentation

When adding new features, update:
1. Code comments and Javadoc
2. README files in affected components
3. User Guide (if user-facing changes)
4. Technical documentation (if architecture changes)

## 11. Troubleshooting Development Issues

### 11.1 Common Issues

#### Kafka Connection Issues
```
Error: Connection to node -1 could not be established
```
**Solution**: Ensure Zookeeper is running before Kafka.

#### Spark Job Submission Failures
```
Error: Failed to submit application
```
**Solution**: Check that the Spark master URL is correct and the master is running.

#### Database Migration Issues
```
Error: Migration checksum mismatch
```
**Solution**: Reset the Flyway schema history table or fix the conflicting migration.

### 11.2 Development Tools

- **Kafka Tool**: Conduktor or Kafka Tool for topic inspection
- **Spark UI**: Access at http://localhost:4040 when a job is running
- **Database**: DBeaver or pgAdmin for PostgreSQL management
- **API Testing**: Postman or Insomnia for API testing

## 12. Performance Optimization

### 12.1 Kafka Optimization

- Tune producer batch size and linger time
- Configure appropriate partition count
- Monitor and adjust consumer fetch size

### 12.2 Spark Optimization

- Tune executor memory and cores
- Optimize shuffle partitions
- Use appropriate join strategies
- Cache frequently used datasets

### 12.3 API Optimization

- Use connection pooling
- Implement caching for frequent queries
- Optimize database queries
- Use pagination for large result sets

## 13. Security Best Practices

- Never commit secrets or credentials
- Use environment variables for sensitive configuration
- Implement proper authentication and authorization
- Validate all user inputs
- Follow the principle of least privilege
- Regularly update dependencies to patch vulnerabilities

## 14. Resources

- [Apache Kafka Documentation](https://kafka.apache.org/documentation/)
- [Apache Spark Documentation](https://spark.apache.org/docs/latest/)
- [Spring Boot Documentation](https://docs.spring.io/spring-boot/docs/current/reference/html/)
- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Prometheus Documentation](https://prometheus.io/docs/introduction/overview/)
- [Grafana Documentation](https://grafana.com/docs/) 