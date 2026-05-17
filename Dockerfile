# syntax=docker/dockerfile:1.7
# Multi-stage build with Maven
FROM maven:3.9.5-eclipse-temurin-21 AS build

WORKDIR /app

# Copy Maven configuration
COPY pom.xml ./

# Copy source code (includes new approval workflow layer)
COPY src ./src

# Build with Maven, skipping tests (tests run separately in CI/CD)
RUN --mount=type=cache,target=/root/.m2 mvn -B -DskipTests clean package

# ============================================================
# Runtime stage
# ============================================================
FROM eclipse-temurin:21-jre

WORKDIR /app

# Copy built JAR from build stage
COPY --from=build /app/target/*.jar app.jar

# Install curl so healthchecks using curl succeed
RUN apt-get update \
	&& apt-get install -y --no-install-recommends curl \
	&& rm -rf /var/lib/apt/lists/*

# Expose port for Spring Boot application
EXPOSE 8080

# Run the application
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
