#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="/home/rowan/.gemini/antigravity/scratch/yt-music-voice-changer"
APPDIR="$ROOT_DIR/appimage/AppDir"
TOOLS_DIR="$ROOT_DIR/appimage/tools"
APPIMAGETOOL="$TOOLS_DIR/appimagetool-x86_64.AppImage"
OUT_APPIMAGE="$ROOT_DIR/YTMusicVoiceChanger-x86_64.AppImage"

mkdir -p "$TOOLS_DIR"
rm -rf "$APPDIR/usr/share/yt-music-voice-changer/extension"
cp -r "$ROOT_DIR/extension" "$APPDIR/usr/share/yt-music-voice-changer/extension"
chmod +x "$APPDIR/AppRun"

if [ ! -f "$APPIMAGETOOL" ]; then
  echo "Downloading appimagetool..."
  curl -fL "https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-x86_64.AppImage" -o "$APPIMAGETOOL"
  chmod +x "$APPIMAGETOOL"
fi

echo "Building AppImage..."
ARCH=x86_64 "$APPIMAGETOOL" --appimage-extract-and-run "$APPDIR" "$OUT_APPIMAGE"
chmod +x "$OUT_APPIMAGE"
echo "Built: $OUT_APPIMAGE"
ls -lh "$OUT_APPIMAGE"
