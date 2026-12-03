[![Docker Image workflow](https://img.shields.io/github/actions/workflow/status/beevelop/docker-cordova/docker.yml?branch=latest)](https://github.com/beevelop/docker-cordova/actions/workflows/docker.yml)
[![Docker Hub pulls](https://img.shields.io/docker/pulls/beevelop/cordova)](https://hub.docker.com/r/beevelop/cordova)
[![GitHub release](https://img.shields.io/github/v/release/beevelop/docker-cordova)](https://github.com/beevelop/docker-cordova/releases)

# Docker Apache Cordova

Build Cordova Android apps in a `linux/amd64` container with the Cordova 13.0.0 CLI, Node.js 24, npm, Yarn Classic, OpenJDK 17, and the Android SDK. The image includes Android SDK Platform 36 and Build-Tools 36.0.0 for Cordova Android 15, with Build-Tools 34.0.0 available for older projects. It inherits Maven, Gradle, and Ant from [beevelop/android-nodejs](https://github.com/beevelop/docker-android-nodejs).

An app selects its own `cordova-android` version. CI builds a debug APK with `cordova-android` 15.1.0 and Camera plugin 8.0.0. Cordova CLI 13 also removes the `cordova serve` command. [Cordova Android requirements](https://cordova.apache.org/docs/en/latest/guide/platforms/android/index.html) · [Cordova CLI 13 release notes](https://cordova.apache.org/announcements/2025/11/25/cordova-cli-13.0.0.html)

## Use the image

```sh
docker pull --platform linux/amd64 beevelop/cordova:latest
docker run --rm -it --platform linux/amd64 beevelop/cordova:latest bash
```

Run from an existing Cordova project with an Android platform configured.

```sh
docker run --rm --platform linux/amd64 \
  --user "$(id -u):$(id -g)" \
  --env HOME=/tmp --env GRADLE_USER_HOME=/tmp/.gradle \
  --env npm_config_cache=/tmp/.npm \
  --mount "type=bind,source=$PWD,target=/app" --workdir /app \
  beevelop/cordova:latest cordova build android
```

For repeatable CI builds, use a specific `vYYYY.MM.MICRO` release tag or its digest from [Docker Hub tags](https://hub.docker.com/r/beevelop/cordova/tags).

## Build and verify locally

From this repository, build the image and run the same Android APK check as CI.

```sh
docker buildx build --platform linux/amd64 --load -t cordova:local .
docker run --rm --env CI=true \
  --mount "type=bind,source=$PWD/tests,target=/tests,readonly" \
  cordova:local bash /tests/smoke.sh
```

The Dockerfile pins the upstream image digest. To test against a locally built Android + Node.js image, add `--build-arg BASE_IMAGE=android-nodejs:local` using the default Docker builder. Dependabot proposes updated upstream digests after they appear on Docker Hub.

## Publishing

Pull requests build the image and compile the smoke APK with read-only GitHub permissions. Successful pushes to `latest` publish `beevelop/cordova:latest`. Version tags matching `v*.*.*` publish that tag and `latest`. The daily scheduled run publishes `nightly`. Published images include an SBOM and provenance attestation.

---

# All Docker images

| Badge | Pulls | Build Status | Release Date | Release |
| --- | --- | --- | --- | --- |
| [![base](https://img.shields.io/badge/beevelop%2Fbase-grey?style=flat-square&logo=github)](https://github.com/beevelop/docker-base) | ![Docker Pulls](https://img.shields.io/docker/pulls/beevelop/base.svg?style=flat-square) | ![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/beevelop/docker-base/docker.yml?style=flat-square) | ![GitHub Release Date](https://img.shields.io/github/release-date/beevelop/docker-base?style=flat-square) | ![GitHub release](https://img.shields.io/github/release/beevelop/docker-base.svg?style=flat-square) |
| [![java](https://img.shields.io/badge/beevelop%2Fjava-grey?style=flat-square&logo=github)](https://github.com/beevelop/docker-java) | ![Docker Pulls](https://img.shields.io/docker/pulls/beevelop/java.svg?style=flat-square) | ![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/beevelop/docker-java/docker.yml?style=flat-square) | ![GitHub Release Date](https://img.shields.io/github/release-date/beevelop/docker-java?style=flat-square) | ![GitHub release](https://img.shields.io/github/release/beevelop/docker-java.svg?style=flat-square) |
| [![android](https://img.shields.io/badge/beevelop%2Fandroid-grey?style=flat-square&logo=github)](https://github.com/beevelop/docker-android) | ![Docker Pulls](https://img.shields.io/docker/pulls/beevelop/android.svg?style=flat-square) | ![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/beevelop/docker-android/docker.yml?style=flat-square) | ![GitHub Release Date](https://img.shields.io/github/release-date/beevelop/docker-android?style=flat-square) | ![GitHub release](https://img.shields.io/github/release/beevelop/docker-android.svg?style=flat-square) |
| [![android-nodejs](https://img.shields.io/badge/beevelop%2Fandroid_nodejs-grey?style=flat-square&logo=github)](https://github.com/beevelop/docker-android-nodejs) | ![Docker Pulls](https://img.shields.io/docker/pulls/beevelop/android-nodejs.svg?style=flat-square) | ![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/beevelop/docker-android-nodejs/docker.yml?style=flat-square) | ![GitHub Release Date](https://img.shields.io/github/release-date/beevelop/docker-android-nodejs?style=flat-square) | ![GitHub release](https://img.shields.io/github/release/beevelop/docker-android-nodejs.svg?style=flat-square) |
| [![cordova](https://img.shields.io/badge/beevelop%2Fcordova-grey?style=flat-square&logo=github)](https://github.com/beevelop/docker-cordova) | ![Docker Pulls](https://img.shields.io/docker/pulls/beevelop/cordova.svg?style=flat-square) | ![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/beevelop/docker-cordova/docker.yml?style=flat-square) | ![GitHub Release Date](https://img.shields.io/github/release-date/beevelop/docker-cordova?style=flat-square) | ![GitHub release](https://img.shields.io/github/release/beevelop/docker-cordova.svg?style=flat-square) |
| [![ionic](https://img.shields.io/badge/beevelop%2Fionic-grey?style=flat-square&logo=github)](https://github.com/beevelop/docker-ionic) | ![Docker Pulls](https://img.shields.io/docker/pulls/beevelop/ionic.svg?style=flat-square) | ![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/beevelop/docker-ionic/docker.yml?style=flat-square) | ![GitHub Release Date](https://img.shields.io/github/release-date/beevelop/docker-ionic?style=flat-square) | ![GitHub release](https://img.shields.io/github/release/beevelop/docker-ionic.svg?style=flat-square) |
| [![nginx-basic-auth](https://img.shields.io/badge/beevelop%2Fnginx_basic_auth-grey?style=flat-square&logo=github)](https://github.com/beevelop/docker-nginx-basic-auth) | ![Docker Pulls](https://img.shields.io/docker/pulls/beevelop/nginx-basic-auth.svg?style=flat-square) | ![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/beevelop/docker-nginx-basic-auth/docker.yml?style=flat-square) | ![GitHub Release Date](https://img.shields.io/github/release-date/beevelop/docker-nginx-basic-auth?style=flat-square) | ![GitHub release](https://img.shields.io/github/release/beevelop/docker-nginx-basic-auth.svg?style=flat-square) |

---

![Beevelop's Docker Image Hierarchy](https://gist.githubusercontent.com/beevelop/b0cddab7209a683c77560d06ff00bc8e/raw/15429ee1d02e2c4dc019b760ca8c7ceff5911b82/hierarchy.png)

### Use tags where possible, because

![One does not simply use latest](https://i.imgflip.com/1fgwxr.jpg)
