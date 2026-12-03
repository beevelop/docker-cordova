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
cordova build android --debug

test -s platforms/android/app/build/outputs/apk/debug/app-debug.apk
