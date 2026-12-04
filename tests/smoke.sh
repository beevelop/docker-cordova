#!/usr/bin/env bash
set -euo pipefail

workdir=$(mktemp -d)
trap 'rm -rf "$workdir"' EXIT

node --version
npm --version
yarn --version
java -version
ant -version
mvn --version
gradle --version
test "$(cordova --version)" = "$CORDOVA_VERSION"

cordova create "$workdir/app" com.beevelop.smoke Smoke --template cordova-app-hello-world@7.0.0
cd "$workdir/app"
cordova platform add android@15.1.0
cordova plugin add cordova-plugin-camera@8.0.0
cordova requirements android
build_log="$workdir/cordova-build.log"
if cordova build android --debug > "$build_log" 2>&1; then
    cat "$build_log"
else
    cat "$build_log"
    if ! grep -Eq 'https://repo\.maven\.apache\.org/maven2/.*Received status code 429' "$build_log"; then
        exit 1
    fi

    printf '%s\n' 'Maven Central rate limited the build. Retrying once through its Google Cloud mirror.'
    sleep 10
    # Cordova loads these generated files in both project and applied-script classpaths.
    sed -i 's|mavenCentral()|mavenCentral { url = "https://maven-central.storage-download.googleapis.com/maven2/" }|' \
        platforms/android/{,app/,CordovaLib/}repositories.gradle
    cordova build android --debug
fi

test -s platforms/android/app/build/outputs/apk/debug/app-debug.apk
