# Open questions and decision register

## Approved Phase 2 decisions

Phase 1 is approved and Phase 2 is authorized. Customer-adjustable preview/save mirroring preserves natural immutable originals. Offline procedural beep/shutter with mute is approved. Automatic three-second inter-round preparation is approved. Optional explicitly consented continuous and per-shot silent recording modes are approved. Configurable inactivity and both standard/immersive camera presentations are approved. Initial configurable defaults: ten inactive minutes, 60-second warning, three-second clips, 64MiB reserve and 24-hour interrupted-session retention. The latter retention/resource values are documented recommendations pending operational review, not finalized legal/event policy.

B1/B3 and inactivity behavior are resolved for this phase. B2 hardware budgets, attended recovery access, final retention policy, physical output sizes, export/quantity, LAN privacy, signing and Mac/M5 hardware verification remain open for their phases. Assignment/editor are implemented in Phase 3. Permanent export, cart and QR remain deferred; Phase 4 needs explicit approval.

The Phase 0/1 register below is historical; this section and PHASE_2_IMPLEMENTATION.md govern current status.

Status: A1–A4 and B9 approved by the Phase 1 request. Proposed defaults below are recommendations, not approvals. Answering a later-stage question is not necessary to review the architectural direction. Phase 1 is authorized and implemented. Phase 2 still requires explicit approval. Routine recommended defaults are authorized for review later.

## Approved decisions

A1: approved modular Electron/React/strict TS architecture. A2: Windows 11 x64 primary, macOS Apple Silicon including M5 secondary; Mac availability must not block Windows. A3: dedicated C:/Users/edwar/source/repos/Pitik-Photobooth directory. A4: original or commercially licensed local assets/fonts. B9: session-only favorites. Original ContentProtectionMonitor files are preserved. Recommended Phase 1 choices: Inter OFL, original SVG previews, digital-only capabilities, provisional pixel dimensions; no physical dimensions or privacy/video policy has been finalized.

## Phase 1 decision details

| ID | Decision requested | Recommendation | Why it matters |
| --- | --- | --- | --- |
| A1 | Approve the proposed architecture and authorize Phase 1? | Electron/React/strict TS, one repository, restricted preload, SQLite worker, shared rendering model and phased delivery | This is the required approval gate in the request |
| A2 | Initial supported operating systems/architectures, and availability of a Mac for testing? | Windows 11 x64 and native macOS arm64 first; confirm exact OS floor after dependency checks; Intel Mac secondary | Determines packaging/test targets; no Mac has been tested |
| A3 | Keep this workspace name or relocate/rename it to PITIK? | Use this folder for planning; choose a PITIK project name before scaffolding | Current directory is named ContentProtectionMonitor; nothing was renamed |
| A4 | Locally bundled font and asset source? | Original/licensed stickers/frames and an open-licensed sans with heavy italic; supplied screenshots remain design references | Required for offline operation and commercial asset rights |

If A1 alone is approved, Phase 1 can proceed with the current folder and provisional visual tokens; unresolved support/asset choices remain explicit and cannot be described as tested/licensed final release decisions.

## Decisions before dependent features

| ID | Decision requested | Proposed default | Needed by |
| --- | --- | --- | --- |
| B1 | Save originals mirrored like preview, or natural camera orientation? | Approved: mirror preview on; save-as-shown on; preserve natural immutable original and per-photo presentation metadata | Phase 2 camera UX |
| B2 | Maximum session duration, photo/video counts and storage budget on event laptops? | Preserve requested per-run maximum 24; configure session limits from measured disk/memory capacity, warning before another run | Phase 2 resource policy; no invented hardware budget |
| B3 | Video pause behavior and required mobile formats? | Approved: optional consented silent continuous and per-shot modes; native pause/resume with segmented fallback; no guaranteed MP4 conversion | Phase 2; conversion may justify FFmpeg later |
| B4 | Inactivity, retention and recovery policy? | Warn after 10 inactive minutes outside capture/export, allow 60 seconds to continue; seal ended sessions and promptly delete; sealed interrupted sessions retained up to 24 hours | Phase 2 lifecycle, finalize in Phase 4 |
| B5 | Who may recover interrupted customer sessions without exposing them to the next customer? | Attended local recovery through an explicitly agreed operator control; no previous-customer photos in customer Welcome and no admin dashboard | Phase 2 recovery boundary; needed before commercial deployment |
| B6 | Exact product sizes, safe areas/bleed and initial compatibility matrix? | Agree a dimension table before authoring final templates; 300 DPI only for products with approved physical dimensions | Phase 3 output specifications |
| B7 | Calendar locale/week start, supported year range and holidays? | English labels, Sunday start, accurate configurable month/year; no holiday dataset initially | Phase 3 calendar templates |
| B8 | Default export format/quality, quantity semantics and ZIP priority? | PNG designs, JPEG option, original files copied unchanged, native video; one file per design with quantity in manifest; ZIP optional | Phase 4 |
| B9 | Persist favorites between customers? | Session-only favorites initially | Phase 1 preference behavior; avoid ambiguous cross-customer state |
| B10 | Is LAN delivery on a trusted private network sufficient, and what expiry/access policy is appropriate? | Explicitly selected private LAN, 15-minute proposed grant lifetime, no one-time redemption so multi-file downloads work; disclose HTTP transport limits | Phase 5 network scope; approve before exposure |
| B11 | Are disk encryption or stronger protections against other OS users required? | Rely on OS account access controls and recommend full-disk encryption; no encryption-at-rest claim | Before commercial deployment; changes storage/recovery design if required |
| B12 | Distribution/signing credentials and test hardware availability? | Windows build/test host and real Apple Silicon Mac; plan signing/notarization before public distribution | Phase 6, with native compatibility checks brought forward |

## Architectural recommendations to challenge during review

- Reference artwork cannot establish commercial rights to the people, stickers or fonts pictured. Use it as visual guidance; obtain rights or replace assets before shipping.
- An eight-shot heading/step counter is illustrative. Runs can yield 1–24 photos and sessions can contain multiple runs; counts and navigation must be dynamic.
- QR codes cannot deliver photos to a disconnected phone by themselves. Network accessibility and transport privacy are part of the design, and local export remains the first completed delivery path.
- “Print preview” implies a supported printer workflow. Use “Preview design” until printing is actually implemented.
- Crash recovery and disk-error handling are foundational capture requirements. A final export/cleanup phase must harden them rather than introduce them for the first time.
- Exact dependency versions must be checked as a set in the actual development/packaging environment. Official compatibility documentation alone cannot establish that native modules work on both target platforms.

## Approval record

| Item | State |
| --- | --- |
| Phase 0 documentation | Prepared for review |
| Proposed architecture | Approved by Phase 1 request |
| Phase 1 implementation | Authorized; implemented, see implementation report |
| Dependency installation | Pinned dependencies installed; see package-lock.json |
| Windows application compatibility | Electron app tested on Windows; see verification report |
| macOS / Apple Silicon compatibility | Not tested |

After approval, record the user's decision and any changes here. Keep these documents aligned as implementations resolve open questions; do not mark an unverified assumption as a passed acceptance criterion.


## Phase 3 decisions

Fabric 7.4.0 stable browser distribution avoids server-native dependencies. Five local OFL fonts and 24 original stickers are provided. Calendar uses English labels, Sunday start and years 1900–2200, without holidays. Designs are temporary. Physical output dimensions/bleed/DPI, permanent delivery, recovery UI, signing and macOS/M5 verification remain open.
