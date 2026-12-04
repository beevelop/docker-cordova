# syntax=docker/dockerfile:1
ARG BASE_IMAGE=parent
FROM beevelop/android-nodejs:latest@sha256:0e13b0d9ccd9b4ef840228fdd4b92202638d61ba66d3675d6286567d2c533f1b AS parent
FROM ${BASE_IMAGE}

LABEL org.opencontainers.image.title="Beevelop Cordova" \
      org.opencontainers.image.description="Cordova CLI with the Android SDK, JDK and Node.js" \
      org.opencontainers.image.source="https://github.com/beevelop/docker-cordova" \
      org.opencontainers.image.licenses="MIT"

ARG CORDOVA_VERSION=13.0.0
ENV CORDOVA_VERSION=${CORDOVA_VERSION} \
    CORDOVA_BUILD_TOOLS_VERSION=36.0.0 \
    ANDROID_PLATFORM_VERSION=android-36

WORKDIR /tmp

# Keep the licenses for Gradle and build-tools 34 for existing projects.
RUN yes | sdkmanager --licenses >/dev/null && \
    sdkmanager --install "build-tools;34.0.0" "build-tools;${CORDOVA_BUILD_TOOLS_VERSION}" "platforms;${ANDROID_PLATFORM_VERSION}"

RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    npm install --global --no-audit --no-fund "cordova@${CORDOVA_VERSION}" && \
    test "$(cordova --version)" = "${CORDOVA_VERSION}"
