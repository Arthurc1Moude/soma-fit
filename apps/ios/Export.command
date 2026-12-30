#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if ! xcrun --find xcodebuild >/dev/null; then echo "请先在 Xcode 设置中选择 Command Line Tools。"; exit 1; fi
TEAM=${TEAM_ID:-}
if [ -z "$TEAM" ];then
 TEAM=$(security find-identity -v -p codesigning |sed -nE 's/.*Apple Development: .*\(([A-Z0-9]{10})\).*/\1/p'|sort -u)
 if ! [[ "$TEAM" =~ ^[A-Z0-9]{10}$ ]];then read -rp 'Apple Developer Team ID: ' TEAM; fi
fi
[[ "$TEAM" =~ ^[A-Z0-9]{10}$ ]] || exit 1
BUNDLE=${BUNDLE_ID:-fit.soma.daily.$TEAM}
[ -d web ] || cp -R ../../client web
mkdir -p build
xcodebuild -project Soma.xcodeproj -scheme Soma -configuration Release -destination 'generic/platform=iOS' -archivePath "$PWD/build/Soma.xcarchive" -allowProvisioningUpdates DEVELOPMENT_TEAM="$TEAM" PRODUCT_BUNDLE_IDENTIFIER="$BUNDLE" archive
cat > build/ExportOptions.plist <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict><key>method</key><string>debugging</string><key>signingStyle</key><string>automatic</string><key>teamID</key><string>$TEAM</string></dict></plist>
PLIST
xcodebuild -exportArchive -archivePath "$PWD/build/Soma.xcarchive" -exportOptionsPlist build/ExportOptions.plist -exportPath "$PWD/build/IPA" -allowProvisioningUpdates
open "$PWD/build/IPA"
