# Original-asset MW reference widget

Local viewer: http://localhost:8788/native-mw-reference/
Standalone widget: reference/index.html (Download widget button produces the same self-contained HTML).

## Extraction
- Read-only from the supplied retail install. No game executable or source assets modified.
- 372 objects from HUD_SingleRace.fng plus five speed-camera popup objects from the JDLZ-compressed InGamePhotoMaster.fng, found in GLOBAL/InGameB.bun.
- 65 referenced texture atlases/sprites decoded from original TPKs (DXT1/3/5, BGRA or palette as appropriate). PNG conversion retains original pixel geometry.
- Seven original bitmap-font metric tables; rendered glyphs come from original atlas pixels.
- Local object hierarchy, pivots, quaternions, size, UVs, colors and FEng key tracks extracted. INIT chains and appearance tracks evaluated; 1200 ticks/second. Pursuit/cooldown use original entrance/exit tracks. Speed-camera fade uses original 1800-tick track.
- The view is 480 native units high, preserving aspect ratio. Original WIDE script is applied to side groups when selected; no independent arbitrary widget scale is added.
- Browser tests verify native 128-unit timer width at 720p and 1080p. This proves renderer consistency, not retail screenshot parity.

## Modes
- Speedbreaker: original backing, icon and rotated original mask, driven by charge.
- Pursuit: original signed five-segment meter, police icons/counters, board with timer and bounty, authored milestone layout. Preview uses explicitly synthetic sample values matching the supplied screenshot where possible.
- Cooldown: original separate progress bar and transitions.
- Tollbooth: original timer backing, clock icon and bitmap digits. Remaining time is provided by MW feed.
- Speed-camera popup: original CLOCKED IN AT panel. It is not the accumulated speed total. Last speed is inferred from successive totalSpeed increments when count increases; this may combine readings if feed samples skip cameras. Original 1.5-second fading track follows a detected hit.

## Host API
Only window.nfsu2Widget is used: car, settings and layout. Picture rect from LayoutMessage determines the render space. Remote uses its own viewport. Manifest is MW-only, one car feed and six selectable modes including Auto. No network is needed after loading; original pixels and metadata are embedded. In-game presentation has transparent background and no debug controls. Outside the host controls supply sample data; missing live telemetry defaults to zero rather than sample values.

## Limits: do not claim perfect original behavior yet
- No original-game runtime/screenshot comparison at a verified resolution has been performed. The supplied YouTube thumbnail is useful for visual structure, but may be stretched/cropped.
- The feed gives unsigned bust and evade progress, not the native signed display value. Conversion prioritizes positive bust; negative evade is an adaptation.
- Current engaged cops, backup countdown, hiding flag, actual completed milestone count/selection, and bounty awarded by a single camera hit are not exposed. They are omitted or shown as a dash in game, never replaced with preview values. Preview milestone icons show authored assets, not a reconstruction of actual selected career milestones.
- Original global Speedbreaker time-slow audio/full-screen effects, package event routing, and every retail animation state are not implemented. This is a focused visual reference for the requested instruments, not a port of the whole HUD engine.
- Multi-image mask composition is a Canvas reconstruction using original textures and mask angle. Platform blend/filtering and string kerning may differ from retail.
- Original retail WIDE layout and the nfsu2.xyz implementation may differ. The live game must be compared before using this as an exact coordinate authority.

## Rebuild and validation
python tools/build-native-mw-reference.py
node tools/check-native-mw.cjs

The site build clears dist; rerun the extraction builder afterward to restore its local preview route. Original game pixels are intentionally kept local in reports/dist; do not publish or add them to the main gauge collection as original artwork.

Read-only format/behavior references: https://github.com/47PADO47/nfs-mw/blob/main/docs/formats/frontend.md and docs/specs/feng-runtime.md, hud-viewport.md, hud-pursuit.md. Implementation sources downloaded for research are in reports/native-mw/source; they are not shipped with the widget.
