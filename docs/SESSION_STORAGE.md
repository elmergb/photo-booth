# Session storage and privacy

All customer files are private under Electron's platform-appropriate userData/sessions root. Normal Windows location is `%APPDATA%\Pitik\sessions`; use the running app's app.getPath('userData') for the authoritative location when an explicit user-data-dir override is used. Nothing is written to source assets, installation resources or a publicly served project directory. Tests use fresh OS temporary roots, not customer folders.

```text
userData/sessions/<session-uuid>/
  session.sqlite             # WAL metadata; schema created for this private session
  originals/<photo-uuid>.png
  thumbnails/<asset-uuid>.jpg
  videos/<video-uuid>.webm    # Or MP4 when actually supported
  temporary/<photo-uuid>.partial
```

## Worker and schema

Main's MediaClient talks to one serialized Node worker queue. SQLite and Sharp work stay outside the renderer and Electron main event loop. Main validates sender/frame and the discriminated IPC request schema. The worker validates requests again and authorizes the active session before any operation.

Tables: sessions(id/status/createdAt), runs(id/sessionId/settings/status), assets(id/relative/mime/status), photos(id/runId/shotIndex/captureOrder/originalId/thumbnailId/width/height/mirrored/source/createdAt/ready), videos(id/runId/intendedPhotoId/mode/mime/status/assetId/bytes/nextChunk/duration). The actual photo association column is named photoId; it holds the allocated intended photo ID, which may precede successful photo persistence. Runs reference sessions, photos reference runs/assets, and videos reference runs/assets. Videos retain an intended photo ID even if that still failed; gallery lookup handles a missing associated still explicitly. No product/cart owns a photo. Future products reference these immutable originals independently.

The database enables foreign keys and WAL. `(runId,shotIndex)` and per-session captureOrder are unique. Original images are PNG files, not SQLite blobs. The persistent order spans all capture runs and never resets when more photos are taken.

## Writes, recovery and storage budget

A photo allocates pending metadata before writing a generated-name partial. The file is closed/flushed, atomically renamed and marked ready after its original exists. JPEG thumbnail generation applies only presentation mirroring; a thumbnail failure retains the original and returns a warning. Full-resolution frames are not permanently held in UI stores. A duplicate acknowledged shot returns the same photo rather than another file. The application never rewrites an acknowledged original.

Filesystem and SQLite are not one transaction. On startup, pending photo records are reconciled against complete valid originals or complete PNG partials. Invalid partials are removed; successfully recovered originals become ready metadata inside the sealed interrupted session. Unfinished run/video statuses become interrupted. They are not displayed to a new customer. Thumbnail absence can fall back to an original preview; it is not reported as an original-image failure.

Before a run, statfs available bytes are compared with a conservative uncompressed-still estimate, configured video bitrate/duration and a configurable reserve (default 64MiB). The default estimate is based on negotiated pixels/settings, not an arbitrary multi-gigabyte requirement. Write/append errors are handled even after preflight. Video chunks recheck the reserve. Only app-owned temporary session roots are eligible for cleanup; unrelated files and future explicit export destinations are never searched or deleted.

## Isolation, cleanup and inactivity

Renderer media URLs are opaque `pitik://media/<session>/<asset>` identifiers; they never reveal arbitrary filesystem paths. Every request is checked against the active session and stored asset allowlist, with realpath containment and no-store response caching. Previous sessions cannot be queried by guessing IDs. Ending a session stops/finalizes work, releases the camera and sounds, revokes access, clears customer state/favorites and seals/deletes that session's private directory. Locked-file failures leave a sealed session and retry cleanup at startup.

Initial configurable inactivity values are ten minutes plus a 60-second warning. Pointer/keyboard activity resets the timer; animations do not. Active countdown/capture/recording finalization/pending persistence and recovery suppress cleanup. A safely paused run can time out after warning; stopping drains its pending work first. Warning actions allow continuing or explicitly ending. UI always warns that temporary media has not been exported; Phase 4 export does not exist yet.

Unexpected renderer exit/close fallback seals the session. On startup interrupted sessions are retained privately up to the configured 24-hour default; ended/sealed cleanup retries immediately. A normal application close asks before ending a media session and gives renderer finalization an opportunity, with a bounded fallback to interruption sealing. OS suspend/lock sends a pause signal and never resumes capture automatically.

Operator recovery access remains unresolved: there is no admin dashboard or customer-facing recovery browser. Retention does not imply that recovery can be performed through a finished operator UI. Corrupt/unknown database directories are conservatively sealed rather than exposed or blindly deleted; an operator policy for such cases remains a release-hardening task. Normal deletion is not forensic erasure. No application-level encryption-at-rest, administrator isolation, upload or external delivery is claimed.

The provisional interrupted-retention age is measured from session creation, not the last captured photo or time of interruption. Review that policy before prolonged event operation; it is not a guaranteed recovery window after a crash. Active in-flight persistence and recording finalization never trigger inactivity deletion, including after a pause request.
