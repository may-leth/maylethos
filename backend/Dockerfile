FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /workspace
COPY api/openapi.yaml api/openapi.yaml
COPY backend/.mvn backend/.mvn
COPY backend/mvnw backend/pom.xml backend/
WORKDIR /workspace/backend
RUN chmod +x mvnw && ./mvnw -B dependency:go-offline
COPY backend/src src
RUN ./mvnw -B package -DskipTests

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -S app && adduser -S app -G app
WORKDIR /app
COPY --from=build /workspace/backend/target/maylethos-api-*.jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-XX:TieredStopAtLevel=1", "-jar", "app.jar"]
