# Phase 2 manual acceptance

Automated screenshots contain synthetic test frames only. Physical webcam, USB hot-unplug, audible sound quality, actual sleep/wake, physical high-DPI displays and macOS/M5 testing remain manual. Do not treat synthetic MediaRecorder tests as proof of hardware compatibility.

## Run

Windows executable: `release\phase2\win-unpacked\Pitik.exe`. Installer: `release\phase2\Pitik Setup 0.2.0.exe` (unsigned; installation/uninstallation not tested). The Phase 1 executable/installer under release remain available for rollback.

```bat
cd /d C:\Users\edwar\source\repos\Pitik-Photobooth
set PATH=C:\Users\edwar\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;%PATH%
node C:\nvm4w\nodejs\node_modules\npm\bin\npm-cli.js run dev
```

Use a Node 24 LTS runtime >=24.15 if invoking ordinary npm commands in another terminal. No global tooling changes are needed.

## Customer and hardware checklist

1. On Welcome, verify the camera is off and no permission prompt appears. Choose Just Take Photos; grant camera access knowingly. Deny it once and check the error/retry instructions. On Windows check Settings → Privacy & security → Camera; on macOS check Privacy & Security → Camera. Test the actual packaged app, not only dev.
2. Check the active camera name/pixels. Select another built-in/USB camera if available. Request higher resolution under Advanced; verify the displayed negotiated resolution changes only when supported. Close a camera-consuming app and retry a busy device.
3. Try all Mirror preview / Save as shown combinations with readable LEFT/RIGHT text in the scene. Natural originals must remain unchanged. Gallery presentation should match the chosen saved orientation without double flips. Video remains natural orientation.
4. Verify countdown bounds 3–15, shots 1–8 and rounds 1–3. Default 4×2 displays eight photos and 43 seconds plus saving. Play once: no clicks between photos; exactly three preparation seconds between rounds and no extra final preparation.
5. Pause midway through countdown, leave it paused, then Resume: only remaining time should run. Repeat during preparation and saving. Cancel → Continue Session stays paused until Resume. Cancel → Stop and Keep Photos shows completed media; stopping before any shot keeps setup available.
6. Test offline beep/shutter, then mute/unmute. Check no stale cue after stop. Audible output and system speakers are for manual verification; do not change system volume for an automated test.
7. Enter immersive mode during a countdown and exit via its button/Escape. Verify camera/progress/recording survive; image is contained without stretching or surprise face cropping. Check controls on dark/light scenes.
8. Enable continuous video and explicitly consent. Pause/resume the sequence. Check the recording badge, final playable silent video and no microphone permission/track. Stop Video should let stills continue. Repeat with no recording consent: Play must not start a video-enabled run.
9. Take more photos; video must start off again. Enable Per shot, consent, run a short sequence and inspect one clip per successfully captured photo. Check final three-second lead-in, associations and playback. Unsupported formats/errors should warn while preserving successful stills.
10. Open gallery thumbnails/larger preview; navigate previous/next and use arrow keys in the lightbox. Preview each video. Numbering must remain stable when a second run appends captures. Product-first selections should survive camera/gallery navigation.
11. In a disposable test session, test unplug/disconnection, busy camera, app hiding and laptop sleep. No new automatic captures may occur while paused/hidden. Resuming after interruption must be explicit; a stopped stream may require stopping the run and Retry. Completed photos remain accessible.
12. Test storage errors only in controlled test storage; do not fill/delete unrelated disk data. A refused run/failed write must show an error, never claim missing photos are saved. Inspect original resolution and generated thumbnails without editing originals.
13. Shorten inactivity values in a disposable user config copy. Check the warning/countdown, Continue Session and End Session. Ensure no reset during active saving/finalization. A paused run should safely end only after warning.
14. End Session, read the unexported-media warning and confirm. Camera/video/sounds must stop; Welcome has a new isolated state/favorites. A second customer must not see previous media. **There is no export yet: ending removes temporary media.**
15. Close the window during capture and test both Keep session and End session. Simulate an abnormal exit only with disposable data; restart must seal old media from the next customer. Operator recovery UI is not implemented.
16. Review Welcome/catalog/template screens plus camera/gallery at 1366×768, 1440×900, 1920×1080 and the minimum resized window. Galleries/options may scroll independently; Play/Pause/Cancel stay reachable. Check focus, Tab/Enter/Space, dialog Escape, reduced motion and real display scaling.

## Repeatable automated checks

```bat
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
npm run native:smoke
npm run package:win
node scripts\package-smoke.cjs
node scripts\phase2-packaged-e2e.mjs
npm run test:docs
```

test:e2e uses an explicitly labeled development canvas camera, real Chromium recording, SQLite/files and a fresh OS temporary user-data directory. It exercises both recording modes, pause, immersive presentation, mirror metadata, playback, append runs, photo gallery and end-session cleanup. A packaged test mode blocks getUserMedia to test permission errors/startup/privacy without activating hardware. Logs/artifacts distinguish these from physical acceptance.
