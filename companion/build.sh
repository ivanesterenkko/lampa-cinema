#!/bin/bash
set -eu
cd "$(dirname "$0")"
export JAVA_HOME="${JAVA_HOME:-/Applications/Android Studio.app/Contents/jbr/Contents/Home}"
export PATH="$JAVA_HOME/bin:$PATH"
sdk="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
bt="$sdk/build-tools/${BUILD_TOOLS:-36.0.0}"
jar="$sdk/platforms/${PLATFORM:-android-37.0}/android.jar"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
mkdir "$out/classes" "$out/test"
javac -encoding UTF-8 -d "$out/test" Checks.java ChecksTest.java
java -ea -cp "$out/test" io.cinemaglass.companion.ChecksTest
"$bt/aapt2" compile --dir res -o "$out/res.zip"
"$bt/aapt2" link -I "$jar" --manifest AndroidManifest.xml -o "$out/app.apk" "$out/res.zip"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$bt/core-lambda-stubs.jar:$jar" -d "$out/classes" Main.java Probe.java Checks.java Bridge.java Session.java
"$bt/d8" --min-api 26 --lib "$jar" --output "$out" "$out"/classes/io/cinemaglass/companion/*.class
(cd "$out" && zip -q app.apk classes.dex)
"$bt/zipalign" -f -p 4 "$out/app.apk" "$out/aligned.apk"
if [ -z "${KEYSTORE:-}" ]; then
  KEYSTORE="$out/test.p12"
  export STOREPASS=$(openssl rand -hex 24)
  keytool -genkeypair -keystore "$KEYSTORE" -storepass:env STOREPASS -alias companion -keyalg RSA -keysize 3072 -validity 3650 -dname "CN=Cinema Glass Diagnostic"
fi
apk=CinemaGlass-Companion-0.2.0.apk
"$bt/apksigner" sign --ks "$KEYSTORE" --ks-pass env:STOREPASS --out "$apk" --v4-signing-enabled false "$out/aligned.apk"
"$bt/apksigner" verify --verbose "$apk"
"$bt/aapt" dump badging "$apk" | grep -E 'package:|sdkVersion|launchable-activity|leanback'
