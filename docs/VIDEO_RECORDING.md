# Video recording

Phase 2 uses MediaRecorder on a MediaStream containing only the camera's video tracks. Microphone access and screen/window capture are never requested. Customer consent and recording default OFF. Every return to setup for another run resets video/consent to off, while other capture preferences may be retained in that session.

## Modes

Continuous recording starts with the run and includes preparation/countdown/capture moments. Pause uses MediaRecorder.pause; Resume uses resume. If pause is rejected, the current segment is finalized and a later Resume may start another labeled continuous segment. No seamless concatenation is promised. The run ends only after recorder stop, final dataavailable, all chunk writes and playback verification settle. Stop Video disables further recording for that run while stills continue.

Per-shot recording begins at the configured final `min(countdown, perShotSeconds)` seconds (default three). Capture IDs are allocated before that countdown; each clip stores its intended photo ID. Recording stops when that source photo has been captured, while photo persistence can proceed. Finalization is awaited before the next countdown, preventing neighboring clip overlap. A failed/cancelled photograph can leave an unassociated clip; it is not mislabeled as a successfully saved photo.

## Formats and integrity

Runtime MIME preference: WebM VP9, WebM VP8, WebM, then MP4 if isTypeSupported reports support. Constructor/start/error failures are still handled. Extension follows actual MIME; no renaming/transcoding substitutes for conversion. FFmpeg is not needed and was not added. The synthetic Chromium integration exercised the locally supported WebM recording path; physical-camera codec compatibility and mobile playback remain manual/later-phase checks. MP4 is not guaranteed.

Dataavailable uses a 500ms timeslice, which is a delivery hint, not a timer guarantee. Chunks are split into at most 1MiB IPC writes in strict index order. A 16MiB queued-payload ceiling stops unsafe recording instead of retaining unlimited footage. Duplicate chunk indices are acknowledged once; out-of-order writes fail. Storage maintains a reserve and handles real append errors. Recorder frames are not kept in Zustand.

Files remain `.partial` until stop and all writes complete. Main validates container signatures, flushes and renames into the recorded container. Status becomes unverified; a detached Chromium video element must decode a frame before confirmVideo marks the recording ready. Playback verification is bounded at 12 seconds, recorder-stop waiting at eight seconds. WebM can report indefinite duration; successful frame decoding is required, while unknown duration is represented by zero instead of inventing one. Ready videos alone appear in the gallery.

Video errors become warnings and do not discard successful photographs. Failed/unverified media remains private, never reported as a playable success. A disk failure can also prevent later stills; that stops the run safely rather than claiming completion. A crash-truncated recording is not promised recoverable; interrupted partial video is cleaned at startup, and valid original stills are reconciled separately.

The gallery provides a real native video player and labels continuous/per-photo clips. Recordings are natural camera orientation, independent from photo presentation mirroring. Videos have not been delivered/exported: export is Phase 4 and LAN/mobile delivery is Phase 5.

API references: [MediaRecorder lifecycle](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder), [dataavailable timing caveats](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/dataavailable_event), [Electron media permissions](https://www.electronjs.org/docs/latest/api/session).
