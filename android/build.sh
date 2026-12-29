#!/usr/bin/env bash
# Builds the APK on Ubuntu/Debian, without Gradle.
#   sudo apt-get install aapt apksigner zipalign dalvik-exchange libandroid-23-java default-jdk-headless
#   KEYSTORE=/path/release.jks KEYSTORE_PASS=... VERSION=1.0.0 CODE=1 android/build.sh
set -euo pipefail
cd "$(dirname "$0")"
: "${KEYSTORE:?}" "${KEYSTORE_PASS:?}"; export KEYSTORE_PASS
V=${VERSION:-1.0.0}; C=${CODE:-1}; SDK=/usr/lib/android-sdk/platforms/android-${PLATFORM:-23}/android.jar
B=build; rm -rf $B; mkdir -p $B/gen $B/cls $B/assets ../dist; cp -r ../web $B/assets/web
aapt package -f -m -J $B/gen -M AndroidManifest.xml -S res -A $B/assets -I "$SDK" -0 webp -0 mp3 -0 webm \
  --min-sdk-version 24 --target-sdk-version 34 --version-code "$C" --version-name "$V" -F $B/base.apk
javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath "$SDK" -d $B/cls $B/gen/com/aetherfall/game/R.java stubs/android/webkit/*.java src/com/aetherfall/game/*.java
rm -rf $B/cls/android   # compile-only stubs, the phone has the real classes
dalvik-exchange --dex --min-sdk-version=24 --output=$B/classes.dex $B/cls
(cd $B && aapt add base.apk classes.dex >/dev/null)
OUT=../dist/VALORYX-$V.apk
zipalign -f -p 4 $B/base.apk $B/aligned.apk
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYSTORE_PASS --min-sdk-version 24 --out "$OUT" $B/aligned.apk
apksigner verify --verbose "$OUT"; ls -la "$OUT"
