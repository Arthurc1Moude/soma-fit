#!/bin/bash
set -eu
src=$(cd "$(dirname "$0")" && pwd)
cd "$TOOLS"
export PATH="$PWD/android-15:$PATH"
mkdir -p res/drawable classes dex
cp "$src/../desktop/icon.png" res/drawable/icon.png
aapt2 compile --dir res -o res.zip
aapt2 link -I android-35/android.jar --manifest "$src/AndroidManifest.xml" -A "$src/../../client" -o base.apk res.zip
java -jar ecj.jar -1.8 -proc:none -nowarn -bootclasspath android-35/android.jar:android-15/core-lambda-stubs.jar -d classes "$src/MainActivity.java"
d8 --min-api 26 --lib android-35/android.jar --output dex classes/fit/soma/daily/*.class
zip -qj base.apk dex/classes.dex
zipalign -f 4 base.apk aligned.apk
if [ ! -f test.jks ];then keytool -genkeypair -keystore test.jks -alias soma -keyalg RSA -keysize 2048 -validity 3650 -dname CN=SomaTest -storepass "$PASS" >/dev/null; fi
apksigner sign --ks test.jks --ks-pass env:PASS --out "$OUT" aligned.apk
apksigner verify --verbose "$OUT"
