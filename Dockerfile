# syntax=docker/dockerfile:1
ARG BASE_IMAGE=parent
FROM beevelop/android-nodejs:latest@sha256:095a1847c85a5bd47a34655f4fb61e7c1d7af48da535b4b7073cd0b86de01a10 AS parent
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

# Keep the CLI dependency override in its own npm project.
RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    --mount=type=bind,source=compat/pacote-tar.cjs,target=/tmp/pacote-tar.cjs,readonly \
    mkdir -p /opt/cordova-cli && \
    cd /opt/cordova-cli && \
    printf '{"private":true}\n' > package.json && \
    npm pkg set "dependencies.cordova=${CORDOVA_VERSION}" "overrides.cordova.tar=8.1.2" "overrides.cordova.pacote=21.5.3" && \
    npm install --omit=dev --no-audit --no-fund && \
    node /tmp/pacote-tar.cjs && \
    cd node_modules/cordova && \
    npm link --offline --no-audit --no-fund && \
    test "$(cordova --version)" = "${CORDOVA_VERSION}"
