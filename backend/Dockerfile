FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /workspace/backend
COPY backend/pom.xml .
RUN mvn -B -DskipTests dependency:go-offline
COPY backend/src src
COPY frontend/content/emails /workspace/frontend/content/emails
COPY frontend/content/api /workspace/frontend/content/api
RUN mvn -B package -DskipTests

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S statunox && adduser -S statunox -G statunox
WORKDIR /app
COPY --from=build /workspace/backend/target/statunox-backend-*.jar app.jar
USER statunox
EXPOSE 8080
HEALTHCHECK --interval=20s --timeout=5s --start-period=30s --retries=5 \
  CMD wget -qO- http://localhost:8080/actuator/health/readiness || exit 1
ENTRYPOINT ["java","-XX:MaxRAMPercentage=75","-jar","app.jar"]
