# Multi-stage build with Maven
FROM maven:3.9.5-eclipse-temurin-21 AS build

WORKDIR /app

# Copy Maven configuration
COPY pom.xml ./

# Copy source code (includes new approval workflow layer)
COPY src ./src

# Build with Maven, skipping tests (tests run separately in CI/CD)
RUN mvn -B -DskipTests clean package

# ============================================================
# Runtime stage
# ============================================================
FROM eclipse-temurin:21-jre

WORKDIR /app

# Copy built JAR from build stage
COPY --from=build /app/target/*.jar app.jar

# Expose port for Spring Boot application
EXPOSE 8080

# Health check to verify app is running
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD java -cp app.jar org.springframework.boot.loader.JarLauncher || exit 1

# Run the application
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
