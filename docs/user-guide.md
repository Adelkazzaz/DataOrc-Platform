# User Guide

# DataOrch-Platform

## 1. Introduction

Welcome to the DataOrch-Platform User Guide. This document provides instructions on how to use the DataOrch-Platform for data ingestion, processing, and analytics.

DataOrch-Platform is a real-time data orchestration and analytics platform that allows you to capture events, process them, store metrics, and visualize insights through APIs and dashboards.

## 2. Getting Started

### 2.1 System Requirements

- Docker and Docker Compose
- Kubernetes (Minikube for local development)
- Java 17 or higher
- 8GB+ RAM recommended
- 20GB+ free disk space

### 2.2 Installation

#### Local Development Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/DataOrch-Platform.git
   cd DataOrch-Platform
   ```

2. Start the platform using Docker Compose:

   ```bash
   docker-compose up -d
   ```

3. Verify all services are running:

   ```bash
   docker-compose ps
   ```

#### Kubernetes Deployment

1. Start Minikube:

   ```bash
   minikube start --memory=8192 --cpus=4
   ```

2. Deploy the platform:

   ```bash
   kubectl apply -f k8s/
   ```

3. Verify all pods are running:

   ```bash
   kubectl get pods
   ```

### 2.3 Accessing Components

- **Kafka**: Not directly accessible (internal service)
- **API**: <http://localhost:8080/api/v1/>
- **Grafana**: <http://localhost:3000> (default credentials: admin/admin)
- **Prometheus**: <http://localhost:9090>

## 3. Data Ingestion

### 3.1 Event Structure

Events sent to DataOrch-Platform should follow this structure:

```json
{
  "event_id": "550e8400-e29b-41d4-a716-446655440000",
  "event_type": "page_view",
  "timestamp": "2023-04-25T10:15:30.00Z",
  "source": "web_app",
  "payload": {
    "page": "/products",
    "user_id": "user_123",
    "session_id": "session_456",
    "referrer": "https://google.com",
    "browser": "Chrome",
    "device": "desktop"
  }
}
```

### 3.2 Sending Events

#### Using the REST API

```bash
curl -X POST http://localhost:8080/api/v1/events \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": "550e8400-e29b-41d4-a716-446655440000",
    "event_type": "page_view",
    "timestamp": "2023-04-25T10:15:30.00Z",
    "source": "web_app",
    "payload": {
      "page": "/products",
      "user_id": "user_123",
      "session_id": "session_456",
      "referrer": "https://google.com",
      "browser": "Chrome",
      "device": "desktop"
    }
  }'
```

#### Using the Kafka Producer

For high-volume data ingestion, use the Kafka producer directly:

```java
// Sample Java code
Properties props = new Properties();
props.put("bootstrap.servers", "localhost:9092");
props.put("key.serializer", "org.apache.kafka.common.serialization.StringSerializer");
props.put("value.serializer", "org.apache.kafka.common.serialization.StringSerializer");

Producer<String, String> producer = new KafkaProducer<>(props);
ProducerRecord<String, String> record = new ProducerRecord<>("raw-events", eventJson);
producer.send(record);
```

### 3.3 Supported Event Types

- `page_view`: Web page views
- `click`: User clicks on elements
- `form_submit`: Form submissions
- `api_call`: API requests
- `error`: Error events
- `custom`: Custom events with user-defined structure

## 4. Accessing Analytics

### 4.1 REST API

#### Events API

- **List Events**:

  ```
  GET /api/v1/events?type=page_view&source=web_app&from=2023-04-25T00:00:00Z&to=2023-04-25T23:59:59Z
  ```

- **Get Event Summary**:

  ```
  GET /api/v1/events/summary?type=page_view&group_by=source&from=2023-04-25T00:00:00Z&to=2023-04-25T23:59:59Z
  ```

- **Get Event Details**:

  ```
  GET /api/v1/events/550e8400-e29b-41d4-a716-446655440000
  ```

#### Metrics API

- **Get System Metrics**:

  ```
  GET /api/v1/metrics?name=event_count&from=2023-04-25T00:00:00Z&to=2023-04-25T23:59:59Z
  ```

- **Get Metric Trends**:

  ```
  GET /api/v1/metrics/trends?name=event_count&interval=hour&from=2023-04-25T00:00:00Z&to=2023-04-25T23:59:59Z
  ```

### 4.2 Grafana Dashboards

1. **Log in to Grafana** at <http://localhost:3000> (default credentials: admin/admin)

2. **Navigate to Dashboards** from the left sidebar

3. **Available Dashboards**:
   - System Overview
   - Event Analytics
   - User Behavior
   - Performance Metrics

4. **Dashboard Features**:
   - Time range selection
   - Filtering by event type, source, etc.
   - Drill-down capabilities
   - Export options (CSV, PNG)

## 5. Configuration

### 5.1 Kafka Configuration

Edit `kafka/config/server.properties`:

```properties
# Number of partitions for automatically created topics
num.partitions=3

# Log retention hours
log.retention.hours=168
```

### 5.2 Spark Configuration

Edit `processing/conf/spark-defaults.conf`:

```properties
# Executor memory
spark.executor.memory=2g

# Number of executor cores
spark.executor.cores=2

# Checkpoint directory
spark.streaming.checkpoint.directory=/checkpoints
```

### 5.3 API Configuration

Edit `api-server/src/main/resources/application.properties`:

```properties
# Server port
server.port=8080

# Database connection
spring.datasource.url=jdbc:postgresql://postgres:5432/dataorch
spring.datasource.username=postgres
spring.datasource.password=postgres

# Kafka connection
kafka.bootstrap.servers=kafka:9092
```

## 6. Monitoring

### 6.1 System Health

Access the health endpoints:

```
GET /api/v1/health
GET /api/v1/health/kafka
GET /api/v1/health/spark
GET /api/v1/health/database
```

### 6.2 Prometheus Metrics

Access Prometheus at <http://localhost:9090> to query metrics directly:

- `kafka_topic_partitions`: Number of partitions per topic
- `kafka_consumer_lag`: Consumer lag by consumer group
- `spark_streaming_total_processed_records`: Total records processed by Spark
- `api_http_requests_total`: Total HTTP requests to the API
- `api_http_request_duration_seconds`: HTTP request duration

### 6.3 Alerts

Configure alerts in Prometheus Alert Manager or Grafana:

1. **High Consumer Lag**:
   - Condition: `kafka_consumer_lag > 10000`
   - Severity: Warning

2. **API Error Rate**:
   - Condition: `rate(api_http_requests_total{status=~"5.."}[5m]) / rate(api_http_requests_total[5m]) > 0.01`
   - Severity: Critical

3. **Processing Delay**:
   - Condition: `spark_streaming_processing_delay > 60`
   - Severity: Warning

## 7. Troubleshooting

### 7.1 Common Issues

#### Kafka Connection Issues

```
Error: Connection to node -1 could not be established
```

**Solution**: Check if Kafka is running and accessible:

```bash
docker-compose ps kafka
```

#### Spark Job Failures

```
Error: Failed to get broadcast
```

**Solution**: Check Spark logs and ensure enough memory is allocated:

```bash
docker-compose logs spark-master
```

#### API Errors

```
Error: Could not connect to database
```

**Solution**: Verify PostgreSQL is running and credentials are correct:

```bash
docker-compose logs postgres
```

### 7.2 Logs

Access component logs:

```bash
# Kafka logs
docker-compose logs kafka

# Spark logs
docker-compose logs spark-master
docker-compose logs spark-worker

# API logs
docker-compose logs api-server

# Database logs
docker-compose logs postgres
```

### 7.3 Support

For additional support:

1. Check the project documentation in the `docs/` directory
2. Submit issues on GitHub
3. Contact the project maintainers at <support@dataorch-platform.example.com>

## 8. Advanced Usage

### 8.1 Custom Event Processing

To create custom event processing logic:

1. Create a new Spark job in `processing/src/main/scala/com/dataorch/processing/jobs/`
2. Implement the processing logic using Spark Structured Streaming
3. Configure the job in `processing/src/main/resources/application.conf`
4. Build and deploy the job

### 8.2 Data Retention

Configure data retention policies:

- **Kafka**: Edit `log.retention.hours` in `kafka/config/server.properties`
- **PostgreSQL**: Implement table partitioning and cleanup scripts
- **MinIO**: Set lifecycle policies for buckets

### 8.3 Scaling

To scale the platform:

1. **Kafka**: Add more brokers and increase partitions

   ```bash
   # Update docker-compose.yml to add more Kafka brokers
   # Then run:
   docker-compose up -d --scale kafka=3
   ```

2. **Spark**: Add more workers

   ```bash
   # Update docker-compose.yml to add more Spark workers
   # Then run:
   docker-compose up -d --scale spark-worker=3
   ```

3. **API**: Add more instances

   ```bash
   # Update docker-compose.yml to add more API instances
   # Then run:
   docker-compose up -d --scale api-server=3
   ```

## 9. Glossary

- **Event**: A discrete action or occurrence captured by the system
- **Topic**: A category or feed name to which events are published
- **Partition**: A division of a Kafka topic for parallel processing
- **Consumer Group**: A group of consumers that cooperate to consume data from topics
- **Windowing**: Grouping data into time-based windows for processing
- **Watermarking**: A technique to handle late-arriving data in stream processing
