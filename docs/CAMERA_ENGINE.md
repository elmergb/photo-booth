# Camera lifecycle and capture engine

Phase 2 implementation lives in `src/renderer/features/camera`. The app retains the Phase 1 Theme D shell/catalog. `CameraSource` owns the stream and an unadorned source video; `CameraRuntime` owns one `CaptureEngine`, recording/sound controllers and acknowledged media metadata. React subscribes to immutable view snapshots. React mounts and immersive CSS changes do not start a second controller or capture timer.

## Camera access

Only entering camera setup requests access. Main authorizes video-only media for the trusted top frame and active session; microphone, screen capture and other permissions remain denied. macOS requests camera authorization with usage text and camera entitlement. No physical camera was activated by the implementation agent's tests. Built-in/USB device acceptance is manual and remains pending.

The source requests ideal 1920×1080 with `audio:false`, accepts the negotiated result and enumerates video inputs after permission. A device can be selected explicitly. Advanced camera settings can request up to 3840×2160 within advertised capabilities using applyConstraints; the actual negotiated pixels are displayed. No camera resolution is claimed above the real frame. PNG capture draws the source video at its own videoWidth/videoHeight, never CSS preview dimensions, overlays or the application window. A 24-megapixel processing limit bounds allocations.

Leaving setup stops tracks and invalidates pending open requests. A lifecycle generation guard prevents a delayed permission/session initialization from starting a stream after navigation. Device track end, hidden document, suspend and screen lock pause an active sequence without automatic resume. If no run is active, the camera is released. A stopped camera must be retried; an interrupted run can be stopped while retaining photos, then a fresh run started.

## Capture settings and timing

`config/camera.json` is structurally and semantically validated. Countdown 3–15 seconds, shots 1–8 and rounds 1–3 retain the requested defaults 5/4/2. Preparation defaults to exactly three seconds between rounds, with none after the final round. Settings are frozen for each run. Product-first suggests shots from distinct layout assignments, bounded by eight, but customers can change them.

The summary computes `shots × rounds` and `countdown × shots × rounds + preparation × (rounds − 1)`. The default is eight photos and 43 seconds plus unpredictable encoding/storage time. Countdown begins only after the previous shot has settled, so storage latency never causes overlapping captures.

States: ready → starting → countdown → capturing → saving → countdown/preparation → finalizing → completed. Pause and cancel confirmation are explicit controller flags; error and cancelled are terminal results. Deadlines use performance.now, not React tick increments. Each wait owns one timer. Pause stores remaining milliseconds, including during round preparation; Resume restores the remaining deadline. Pause during a save lets it settle before the next countdown. Duplicate Play returns the same running task. Captures have session/run/shot IDs and database uniqueness. Completed count advances only after persistence acknowledgement.

A timer heartbeat gap above 1.5 seconds pauses the sequence and requires explicit Resume, covering a sleep-like clock jump even when an OS interruption message arrives late. Hidden documents cannot begin/resume capture. Saving/finalization remain critical even when a pause was requested; inactivity cannot clear their media mid-operation.

Cancel pauses scheduling before presenting Continue Session / Stop and Keep Photos. Dismissal stays paused until explicit Resume. Stop cancels timers, drains an in-flight write and finalizes video, then shows the actual gallery when photos exist; otherwise setup stays available. Recoverable errors retain acknowledged photos and offer Retry, gallery or a safe new run. Pending database/filesystem commits are reconciled at startup; interrupted sessions remain sealed, not automatically shown to the next customer.

## Presentation and sound

Mirror preview is CSS-only. Save as shown records `mirrored = mirrorPreview && saveAsShown` on each photo. The source PNG is always natural and immutable; its thumbnail applies the presentation flip once. Gallery large previews flip originals by that metadata, while generated thumbnails are already oriented. Changing settings never rewrites an old photograph. Video currently retains natural camera orientation.

Standard and immersive views use the same DOM preview and controller. Immersive mode enters fullscreen with visible controls; Escape exits presentation without stopping the run. A flash, countdown, guides and recording badges are renderer overlays and never enter the source frame.

Original procedural Web Audio beep/shutter effects work offline and need no audio assets/service. Play resumes the audio context from a customer gesture. Mute stops the current oscillator and prevents further cues. Pause/cancel/finalization stop cues. The recorder receives only source video tracks, never system audio or the Web Audio output. Audio failure does not block photography. Audible output quality is a manual hardware acceptance item.

## Development simulation

Development builds expose an explicit simulated test camera and a developer-only sessionStorage selection used by automation. It draws readable LEFT/RIGHT markers and SIMULATED text into a moving canvas stream. It does not silently replace a failed real camera. Vite production compilation removes the simulator branch/control and customer storage rejects media tagged as simulation in production. Production verification blocks physical getUserMedia explicitly rather than pretending a webcam was tested.

Tests use deterministic timers for timing boundaries and real Chromium MediaRecorder against the synthetic canvas for integration. See [Phase 2 testing](PHASE_2_MANUAL_TESTING.md) and [implementation report](PHASE_2_IMPLEMENTATION.md).


## Phase 3 implementation update

Product-first shots derive from unique logical layout assignments in capture-policy.ts, bound separately from UI state and validated on Play and worker startRun. Rounds/countdown remain independent; Just Take Photos keeps 1–8 adjustable shots. Double strip requires four. See [additional-run rules](PHOTO_ASSIGNMENT.md).
