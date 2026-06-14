# JavaBrew sandbox image — JDK 21 + JUnit 5 console launcher.
# Each learner submission runs in a throwaway container built from this image
# (network disabled, memory/cpu/pid limited, read-only root, non-root user).
FROM eclipse-temurin:21-jdk

ARG JUNIT_VERSION=1.11.4
ADD https://repo1.maven.org/maven2/org/junit/platform/junit-platform-console-standalone/${JUNIT_VERSION}/junit-platform-console-standalone-${JUNIT_VERSION}.jar /opt/junit/junit.jar
RUN chmod 0644 /opt/junit/junit.jar

# Submissions run as uid 1000 with HOME on the writable work mount.
ENV HOME=/work
