# Phase 5 — 0.5.0

Embedded QR/mobile delivery is implemented alongside the existing capture, editor, cart and permanent local export. It runs independently of Vite, external Node installations and cloud services. Phase 6 has not started.

## Run and connect

Run `release/phase5/win-unpacked/Pitik.exe`. Development: `npm run dev` using Node 24.15+ (this machine's runtime command is in README). Previous releases are preserved; a new installer is optional and was not generated.

1. Connect the laptop and phone to the same **controlled private Wi-Fi/router**. Internet is unnecessary, but the router must allow communication between devices.
2. In Gallery, My Designs or Cart, choose **Get QR code**, select the actual files and continue. Save everything can also switch to **QR download**. Video starts unselected by default.
3. Select the matching laptop adapter and confirm **This is a private network I control**. The interface name/IP identifies the adapter, not necessarily the Wi-Fi SSID. An optional configured Wi-Fi label is informational.
4. Android: scan using Camera/QR reader and open the browser. iPhone: Camera → open in Safari. Choose individual downloads or Download all/selected. Use the browser's Save/Share option if a file opens first. Extract ZIPs in Downloads/Files.
5. Keep Pitik open, the laptop awake and the network connected. **Done** clears the booth for the next customer while the selected link retains its remaining time. **End sharing** immediately revokes that link and its transfers.

Windows hotspot: the operator manually opens **Settings → Network & internet → Mobile hotspot**, sets the name/password and turns it on if supported. Connect the phone, then select its matching private adapter in Pitik. Stay connected if the phone warns that this network has no internet. Pitik never creates/modifies a hotspot, reads passwords or changes firewall rules.

If prompted by Windows Firewall, allow the intended executable on the appropriate **Private** network only after verifying it is controlled. Do not disable the firewall, allow public-network exposure or configure port forwarding. If connection fails, check both devices' network, private firewall permission, router guest/client isolation and VPN adapters. Reselect a changed address. Phone reachability cannot be inferred from a valid laptop IP. **Save to computer instead** remains available.

## Architecture, authorization and cleanup

Restricted main-frame IPC authorizes the active customer. The existing worker validates selections, freezes completed design revisions and prepares outputs through the Phase 4 original-source Fabric renderer. Internal delivery jobs have `purpose=delivery` in schema version 5 and never count as permanent exports.

Selected outputs live in separate `userData/deliveries/<snapshot-uuid>` directories. Immutable original photos/videos use hard links where supported, otherwise exclusive copies. Ordinary End Session removes the source session, drafts and visible desktop QR without breaking the independent selected snapshot. SQLite, drafts, unselected resources and permanent destinations are never served.

The HTTP server binds only the explicitly approved RFC1918 IPv4 adapter, with five bounded ports starting at 47821. No all-interface/localhost QR or automatic virtual-adapter selection is used. Address loss stops QR advertising immediately; maintenance stops the listener and revokes grants. Switching networks revokes old links. A same-IP network change cannot reliably be detected: keep the controlled network unchanged during delivery.

Real black/white QR codes have quiet margins and unique 32-byte Node random bearer credentials. The default **15 minutes** starts after preparation. The URL fragment is exchanged through a same-origin authorization header for a path-scoped HttpOnly/SameSite cookie. Only a token digest and expiry are persisted privately; raw tokens/URLs are not logged. Repeated scans/downloads and **Replace code** never extend the deadline; replacement invalidates the previous credential.

Every metadata, thumbnail, image, video-range and ZIP request checks authorization, expiry/revocation and membership. Fixed public assets contain no customer data or Electron bridge. Exact Host/Origin checks, no wildcard CORS, no-store/CSP/referrer headers, bounded inputs and connection/download limits apply. ZIP uses lazy streams and backpressure, not whole-video/archive buffering.

Expiry immediately denies new requests. Already-admitted transfers may finish within their existing **120-second** maximum. Explicit revocation/app shutdown aborts transfers. Cleanup waits for leases, retries locks and reconciles owned snapshot UUID folders at startup without resuming old credentials. Symlink/junction roots and escaping paths are rejected. Permanent export directories are never cleanup targets. Deletion is not forensic erasure.

Settings: `config/delivery.json`, or a complete validated `userData/config/delivery.json` override at startup. Defaults: 1 GiB total, 512 MiB/snapshot, 12 snapshots, 200 files, 128 MiB free reserve; eight downloads globally/four per delivery/two per client; 48 sockets/eight per client; 300 requests/minute/client. Capacity failures offer local saving without evicting unexpired customers. Earlier interrupted-session recovery remains private and has no new dashboard.

## Formats and limits

- Photos: unchanged source-resolution PNG bytes; optional high-quality JPEG/presentation mirror through Phase 4. Sources remain unchanged.
- Designs: PNG/JPEG at the selected standard/larger profile, using original photos, local fonts and vector stickers. Mobile previews contain the full tall strip/sheet; no editor handles or draft data.
- Video: unchanged finalized WebM/MP4 with range playback and original download. Mobile codec support varies; unsupported preview offers download. No universal iPhone playback or transcoding is promised.
- ZIP: authorized selected/all outputs under Pitik_Memories/Photos, Designs and Videos. Individual download availability is configurable.

**Local HTTP is unencrypted.** Anyone with the link, or able to observe/intercept network traffic, may access selected files until expiry/revocation. The QR does not verify identity. Use only a controlled private network. Administrators/same-user processes can access local storage. Closing, sleeping or disconnecting the laptop prevents delivery; already-downloaded files/browser caches cannot be erased remotely. HTTPS/cloud delivery remains a separately approved future extension. No cloud upload, public hosting, tunnel or certificate bypass is included.

## Verification and owner checklist

Evidence: `phase5-verification.json`, `phase5-development-smoke.json`, `phase5-packaged-smoke.json`, `phase5-package-check.json`. Integration uses synthetic media and an approved synthetic interface redirected to **loopback only in the test process**; this does not prove physical phone connectivity.

- [ ] Actual Android/iPhone scanning, same-Wi-Fi/hotspot connectivity and firewall/client-isolation behavior.
- [ ] Individual/selected/all ZIP downloads and extraction on each intended phone/browser.
- [ ] Original dimensions/detail, mirror choices, tall designs and PNG/JPEG appearance.
- [ ] Continuous/per-shot video playback, seeking and saved-file compatibility.
- [ ] Customer A downloads during Customer B; expiry, replacement, End sharing, app close and sleep/wake.
- [ ] Physical camera regression and final customer experience/Theme D approval.

The production-only dependency audit reports zero vulnerabilities. The full audit retains eight existing build-tool/transitive findings (seven moderate, one high), in the Electron Builder chain and tar; none is attributed to qrcode/yazl. No forced builder downgrade or broad toolchain replacement was performed. See `phase5-dependency-audit.json`. Physical phone acceptance, macOS, installer/signing and prolonged event operation remain unverified.
