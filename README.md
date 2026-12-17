# YT Music Voice Changer (AppImage)

A dedicated YouTube Music browser packaged as an AppImage (`YTMusicVoiceChanger-x86_64.AppImage`) with a built-in real-time Web Audio Voice Changer Studio.

## Features
- **Dedicated YouTube Music Window**: Launches `https://music.youtube.com/` in standalone app mode and locks navigation to YouTube Music (plus Google Sign-In pages).
- **Real-Time Voice Changer DSP (`AudioWorklet` + Web Audio API)**:
  - **10 Built-in Presets**: Normal, Chipmunk, Deep Voice, Demon, Nightcore, Vaporwave, Robot, Alien, Lo-Fi Radio, 8D Concert.
  - **Custom Sliders**: Pitch Shift (-12 to +12 semitones), Playback Speed (0.50x to 1.50x), Robotize (Ring Mod), Reverb, Echo, Grit/Distortion, Bass EQ, Treble EQ, plus Radio Filter and 8D Auto-Pan toggles.
  - **Instant Bypass & Persistence**: Toggle FX ON/BYPASSED anytime; your chosen preset and settings are saved automatically.
  - **Live Spectrum Visualizer**: Real-time frequency bars inside the Voice Changer Studio panel.

## Usage
Run the AppImage directly:
```bash
./YTMusicVoiceChanger-x86_64.AppImage
```
Click the floating **Voice: ...** pill in the bottom-right corner above the player bar to open the **Voice Changer Studio**.

## Rebuild AppImage
```bash
./appimage/build_appimage.sh
```
