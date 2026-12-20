# Native Most Wanted UI reference

This local reference is the evidence base for Widget Garage's Most Wanted designs. It contains extracted UI data from the supplied game installation, a live-widget comparison view, and an exhaustive package/object/animation inspector. It is not a replacement for the game engine.

## Open it

- Reference scenes: http://localhost:8788/native-mw-reference/
- All native packages and states: http://localhost:8788/native-mw-reference/catalog.html
- This documentation: http://localhost:8788/native-mw-reference/documentation.html
- Machine-readable inventory: package-inventory.json, object-catalog.csv and state-catalog.json in reports/native-mw.

Use the reference scene controls for gauges, races, pursuit and cooldown. Press H to hide the controls without covering the HUD. The catalog gives access to every extracted object and every stored script, including Drag, countdown, arrested/busted and post-race UI.

## What completeness means here

All UI packages in the five listed source bundles are inventoried and parsed. Every extracted object retains its identifier, hierarchy, geometry, resources, flags, native data words, script tracks, chaining and script events. Object/package message records, target tables, resource requests, type sizes, unknown tags and original font-data blocks are retained for inspection. No missing feed is silently substituted with offline sample data in the live widget.

This does NOT establish original-game behavioral or pixel parity. The native game's controllers select UI features, set labels, choose runtime textures, route messages, play movies and provide values which the widget API does not expose. The inspector separates stored assets/scripts from those controllers. It reports unresolved runtime resources and movie surfaces instead of inventing original artwork.

## Source scope and counts

Current installation inventory:

- 47 distinct UI packages from GLOBAL/InGameB.bun, InGameSplitScreen.bun, GLOBALA.BUN, WIDESCREEN_GLOBAL.BUN and THINSCREEN_GLOBAL.BUN.
- 3,491 native objects and 7,959 stored scripts; a package's object GUIDs are unique. Repeated name hashes are allowed, for example text shadows and faces.
- Original referenced HUD/menu textures, including standard and Drag/split-screen packs, photofinish assets, skin 00, global/frontend and language textures.
- Eight bitmap-font metric tables. Gauge digits use the original TAC_NUMBERS pixels decoded from LANGUAGES/LanguageTextures.bin; no substitute font or redrawn digits.
- 64 city-map tiles from TRACKS/L2RA/MINI_MAP.BIN, assembled without resampling. Track 2000 calibration is read from GlobalB.lzc, not guessed.
- 4,520 English UI strings in this installation plus the label-name table.

Generated inventory/summary files contain the authoritative counts and source paths for each rebuild. Other retail versions, localization files and modifications can differ. This is the in-game/HUD reference scope; it is not an inventory or reimplementation of every frontend menu, vehicle, track, FMV or gameplay system in the entire game.

## Source files stay intact

The extractor reads files only. It does not patch speed.exe, save games or source bundles. JDLZ/HUFF/RAWW are decoded as asset compression. The original game pixels and raw extracted data remain local in reports/native-mw and dist/native-mw-reference. They are not included in the published Widget Garage collection or Git history as our own artwork.

Tools and documentation can be committed to beta/most-wanted. The original images/data are local build outputs. Production UG2 sets remain independent.

## The two views

### Reference scenes

These combine relevant original objects into practical comparison screens:

| Scene | Native UI shown | Live source / restriction |
|---|---|---|
| Gauges | face, speed, units, gear, tach needle, redline, NOS, turbo | car + car-info |
| Free roam | gauges, Speedbreaker, preview minimap/heat | map/blips are inspection-only until world projection is validated |
| Circuit / sprint / lap knockout | gauges, race position, timer, progress/laps, original leaderboard geometry | some MW lap fields are explicitly unpopulated; see feed matrix |
| Speedtrap race | race information, accumulated speeds, original detector assets | detector distance and rival speed totals are not documented feed values |
| Speed-camera popup | original photo-package panel and last measurement | distinct from the race leaderboard; final camera sequencing/size remains unverified |
| Pursuit | original Busted/Evade meter, police icons/counters, board, timer, bounty, milestone assets | some counts and milestone selections are unavailable live |
| Cooldown | separate original cooldown meter and native transition tracks | evade progress is available; hiding state is unavailable |
| Tollbooth | original clock icon, timer backing and countdown digits | mw.tollbooth.remaining |
| Minimap / heat | city pixels, native backing, arrow and heat assets | offline map sample coordinates and heading are clearly labeled |

Preview sliders are explicit sample inputs. In game they are disabled and their values are never used as telemetry fallback. Missing live values use zero, a dash, or an omitted unsupported element as documented below.

### Package / animation catalog

Select a package, search its objects by name/hash/GUID/resource/label, select an object and its native script, then play, pause, restart or scrub its timeline. Metadata includes source package, parent, position, pivot, size, quaternion, flags, label/localized text, message records, tracks, events and chaining.

There are direct presets for Drag, launch colors, early/good/perfect/over-rev shift, overheating, split-screen layouts, 3/2/1/GO, Busted/arrest, race results, pursuit results, milestone rewards, minimap, radar, photo, pause and world map. Script choices come from the extracted package; numeric script hashes remain inspectable where a semantic name was not recovered.

- Native viewport: preserves a 480-unit-high logical UI and fits its selected aspect ratio into the inspector stage. The stage can letterbox; it does not stretch native circles to fill a narrow panel.
- WIDE script: applies authored side-context WIDE tracks. It is not a guessed percentage offset.
- Isolate subtree: draws the selected object and its descendants while retaining ancestor transforms.
- Fit inspection: rescales/recenters the selected geometry for inspection. It is NOT the original presentation scale.
- Reveal hidden: forces alpha and bypasses PC-hidden/depth exclusions for inspection. It is NOT a native game state.
- APPEAR on all: invokes matching scripts on every object to inspect stored appearance tracks. It is diagnostic, not a reconstruction of a particular gameplay controller decision.
- Game-feature filter: suppresses authored placeholder/disconnect groups in the inspection composition. Switch it off for raw source inspection.
- JSON selection export: records package, GUID, script, timeline and inspector options so a view can be reproduced.
- PNG export: saves the rendered canvas, not the controls.

The status area reports unresolved texture/font resources and movie/other surfaces. An object being invisible in INIT is not evidence that it is absent: inspect its scripts, ancestors and flags or explicitly reveal it.

## Native geometry and layering

FEng objects store local geometry in a hierarchy. The transform is parent × translation(position + pivot) × quaternion rotation × translation(-pivot) × scale(size). An image is a centered unit square; negative scale mirrors it. A native size is the quad size and may include transparent padding. Do not equate it with the visible painted footprint.

Larger world Z is drawn first; later source order breaks equal-depth ties. This is essential: Outrun_Backing must draw before BUSTED/EVADE labels. Their authored neutral opacity is 120/255; flashing states can brighten them. We do not make a neutral label artificially opaque to conceal a sorting error.

Bitmap glyphs use original atlas pixels, advances and offsets. Label lookup comes from the original English table. Multiline/caret-delimited text, basic native-flag word wrapping and maximum-width fitting are supported by the inspector. Font kerning, exact native word-wrap edge cases, four-corner image colors and platform-specific blend/filter details still need retail-frame verification.

The timeline clock is 1,200 ticks per second. The engine evaluates step, linear and move-to tracks, quaternion composition/interpolation, loop/ping-pong and script chains. Events and message response records are extracted and displayed. General FEng event/message routing to game/audio/native controllers is NOT executed by the browser inspector. Selecting a script explicitly is different from reproducing all conditions under which retail gameplay would start it.

Known semantic display bindings in the inspector include native countdown text and original localized early/good/perfect/over-rev shift messages. Their geometry and keyframes remain from the package.

## Original gauge behavior used by the comparison view

- Speed: SI m/s to km/h, truncated to an integer, leading digits hidden as spaces.
- Gear: R, N and numbered gears; original TAC_NUMBERS atlas.
- Dial bands: rpmMax below 7,000 → 7,000 face; below 8,000 → 8,000; below 9,000 → 9,000; otherwise 10,000.
- Tach needle: 66 + 228 × clamped rpm/dial maximum degrees.
- Redline mask: original band/threshold table documented in the source-format reference.
- NOS: divide car.nitrous by car-info.nitrousMax when fitted. MW is normally 0..1; UG2 uses a different capacity. Never carry UG2's two-bottle assumption into MW.
- NOS mask: 175 × (1 − normalized charge). Its icon uses original stored animation states; empty, draining and charged are distinct source states.
- Speedbreaker: separate original masked arc and icon, driven by mw.breaker.charge. Global slow-motion/audio/whole-package activation effects are not reproduced here.
- Turbo: original backing, needle and skin resource aliases. Preview uses explicitly labeled boost input; live visibility follows the telemetry.

A native shift-potential controller is not exposed by the widget API. A redline-based preview hint must not be documented as an exact retail perfect-shift judgment.

## Pursuit and radar states

Native pursuit uses a signed, five-segment Busted/Evade display and a separate Cooldown meter. It is not two independent filled strips. The comparison view uses documented unsigned bust/evade values to adapt this: positive bust takes priority, otherwise evade is negative. This conversion is documented rather than claimed as the original signed controller value.

The original package contains distinct APPEAR/LEAVE and pursuit/cooldown OUT/ENTER tracks. The reference plays those transitions. Police-time and bounty values come from the shared police object. Unknown engaged-cop count and completed milestone count do not become preview values in game.

The top-center detector warns of police and speed cameras. Its original backing, LEDs, direction arrow and animation tracks are available. The widget API does not document nearest cop/camera position, detector range, distance, direction, or detector type. The offline detector-strength control currently previews asset opacity only; it is not a calibrated distance model. Do not estimate those signals from the unrelated nearby-racer feed.

## Speedtrap: race UI versus camera overlay

These are different components:

1. Race information and leaderboard in HUD_SingleRace.fng display accumulated speed totals.
2. The CLOCKED IN AT panel is in InGamePhotoMaster.fng and reports the last camera reading.

The latter's backing is authored at 547 × 80 units. That is evidence of the stored quad size, not proof that the ordinary race HUD should display a panel at that footprint. Photo/camera context, complete sequencing and final presentation size remain unverified. It must not be used as a final design-size authority yet.

Live last speed is inferred from totalSpeed increments only when speedtrap.count increases. If feed samples skip cameras, the increment may combine readings. The original 1,800-tick fade is 1.5 seconds. Per-camera bounty award is unavailable and is omitted rather than copied from total pursuit bounty.

## Minimap and heat

- City map pixels are the 64 original 128 × 128 tiles, assembled to 1,024 × 1,024 without resampling.
- Track 2000 calibration in this install: origin approximately (-1224.8894, -1591.1449), width 6659.332 m. The extractor reads the actual values from TrackInfos.
- Native map coordinates: u=(x−origin.x)/width; v=(origin.y−y)/width+1. Coordinate-space conversion must be verified before wiring the web game's world positions.
- The comparison view uses explicitly labeled normalized map X/Y and heading samples. Its circle, backing and player arrow use native geometry/assets. Sample scrolling does not imply live GPS correctness.
- Police, roadblock, spike and other map symbols are retained in the object catalog. Their live world positions are not provided by the widget API and are not fabricated.
- The comparison view implements fractional heat with the two original masks: 175−min(fraction,0.5)×350 and 175−max(fraction−0.5,0)×350 degrees. It selects the researched original icon/multiplier scripts around the half-level and 0.75 thresholds. This interpretation is grounded in the documented controller research and local script IDs; original-game capture comparison is still required.
- The provided city map is an open-world visual reference. Per-event and locked-region maps are distinct source files; they are not silently presented as the same route/map.

## Widget API contract and feed matrix

The exported live reference uses only window.nfsu2Widget and embedded assets. It uses car, car-info, settings and layout. It does not read page globals, game memory, WebGPU data, files or network at runtime.

| Native feature | Documented source | Treatment |
|---|---|---|
| Speed, RPM, gears, redline/limit | car | Live |
| NOS capacity, turbo specification | car-info | Live, capacity-normalized |
| Speedbreaker charge/on | car.mw.breaker | Charge live; full global activation effects not simulated |
| Bust / evade progress | car.mw.pursuit | Live unsigned-to-signed adaptation disclosed |
| Pursuit time, bounty, heat | car.police | Live |
| Damaged/destroyed cops | car.mw.pursuit | Live |
| Cost to state, infractions, roadblocks, spikes, breakers, helis | car.mw.pursuit | Available for future per-element bindings; raw UI assets retained |
| Current engaged cop count | Not documented | Dash/omitted in live view |
| Backup countdown / hiding flag | Not documented | Omitted live |
| Completed milestone count / selected milestone conditions | Not documented | Unknown; authored assets inspectable |
| Tollbooth remaining / passed gates | car.mw.tollbooth | Remaining live; no invented progress fraction |
| Speedtrap own total / count | car.mw.speedtrap | Live |
| Speedtrap rival accumulated totals | Not documented as such | Unknown, not inferred from generic standings points |
| Camera proximity / detector direction/type | Not documented | Offline asset preview only |
| Race position, racers, progress, race time | car.race | Live where populated; progress uses the documented 0..laps range |
| Current/last/best lap in MW shared car fields | Explicitly unpopulated in MW | Do not interpret zero as an actual timed lap |
| Track name / best lap / sector delta | standings / sector | Documented alternative; reference does not pretend all original UI fields follow automatically |
| Original perfect-shift judgment / engine temperature | Not documented | Native scripts inspectable, no guessed live result |
| Native menu, countdown, arrest, escape and reward routing | Only limited state/events are exposed | Manual source-state inspection; no unsupported automatic equivalence |
| Original movie/camera capture surfaces | Not a widget feed | Listed as runtime surfaces, not invented screenshots |

The LayoutMessage picture rect determines the live render region. Remote layouts use their own viewport. Host Scale, anchors and offsets are a separate layer. Use host scale 100% and widget scale 100% for comparisons; record resolution, game/mod build, UI mode and camera.

## Screenshot comparisons and validation

The user's pursuit and speedtrap thumbnails help identify composition: cop counters, Busted/Evade, pursuit board, detector, race progress and speed leaderboard. They may be stretched/cropped or edited, so they do not prove an original coordinate transform.

Stored asset geometry, evaluated animation state, visible painted bounds, FEng viewport transform and host overlay layout are different measurements. Preserve that distinction in future design reviews.

Before declaring a widget native-sized or behavior-matched:

1. Select the corresponding state and native script, with fit/reveal/batch disabled.
2. Record resolution, aspect/WIDE state, script/time and live/preview inputs; export selection JSON.
3. Compare a running original-game capture and the web-game widget at the same conditions.
4. Check alpha, layers, mask sweep, text/glyph spacing, anchors and transition timing separately.
5. Record a pass only for what was actually observed. Asset extraction and browser checks alone do not prove retail parity.

Automated checks cover all inventoried package render paths, unique GUIDs/hierarchy, state scripts, original assets, 64 map tiles, browser errors, native reference scaling, text layering, live telemetry isolation, camera trigger/expiry and standalone export.

## Rebuild

Prerequisites: Python 3, Pillow, Node, Chrome and (for the first HUFF-helper build) Cargo/Rust. Existing project browser-test dependency is used; see the test scripts for its path.

```powershell
npm run build:site
python tools/bootstrap-native-mw-codec.py
npm run build:native-reference
python -m http.server 8788 --bind 127.0.0.1 --directory dist
npm run test:native-reference
```

To use another install:

```powershell
python tools/prepare-native-mw-reference.py --game-dir "C:/path/to/Most Wanted"
```

The extractor also accepts NFSMW_GAME_DIR. The HUFF helper is pinned to 47PADO47/nfs-mw commit 12c0a2c198c81719bccdcac7b7e58bde1a93f842, libs/ea-compress, retaining its MIT/Apache license files. Only a small CLI wrapper and a standalone dependency manifest are local. It is an asset decompressor, not a game patch.

The ordinary site build clears dist. Run the native-reference build afterward. Native reference outputs are deliberately not part of the production site build/deploy pipeline.

## Files

- tools/inspect-native-mw.py — read-only core HUD inventory.
- tools/build-native-mw-reference.py — packages, textures, fonts, language, map and standalone outputs.
- tools/prepare-native-mw-reference.py — complete rebuild orchestration and cache validation.
- tools/find-native-mw-resources.py — read-only search of unresolved resource keys in remaining UI/NIS bundles.
- tools/bootstrap-native-mw-codec.py — reproducible HUFF helper.
- tools/native-mw-reference.js/html — comparison scene bindings and controls.
- tools/native-mw-engine.js — shared native keyframe/math renderer for inspection.
- tools/native-mw-catalog.js/html — package/object/state inspector and selection exports.
- tools/check-native-mw-animation.cjs — all native tracks/keyframes plus step/move-to/quaternion correctness cases.
- tools/check-native-mw.cjs — reference/host behavior checks.
- tools/check-native-mw-catalog.cjs — exhaustive package rendering/asset checks.
- reports/native-mw — local original assets, generated catalogs, validation results and screenshots.

## References

- Official widget contract: https://nfsu2.xyz/widgets.html
- Official feed contract: https://nfsu2.xyz/feeds.html
- FEng package format: https://github.com/47PADO47/nfs-mw/blob/main/docs/formats/frontend.md
- Native track evaluation and viewport: https://github.com/47PADO47/nfs-mw/blob/main/docs/specs/feng-runtime.md and docs/specs/hud-viewport.md
- Minimap layout/calibration: https://github.com/47PADO47/nfs-mw/blob/main/docs/formats/minimap.md and docs/specs/hud-minimap.md
- Original UI composition/radar: https://www.videogamemanual.com/xbox360/Need%20for%20Speed-%20Most%20Wanted%20%282005%29.pdf
- Original detector explanation: https://www.neoseeker.com/need-for-speed-most-wanted/faqs/117871-need-for-speed-mw-police.html

Community interpretation is a guide. The local bytes establish the extracted data, and actual original-game captures remain the authority for final runtime behavior.


## Additional resource discovery

The complete rebuild searches the remaining UI/NIS bundles when the additional-resource cache is missing or stale. In this installation, 150 bundles were checked and seven further original textures were recovered, including the Drag RPM scale from GLOBAL/DYNTEX.BIN, the photofinish asset, a loading/tip image and the rival portrait layers. The cache is tied to the game directory and original source-file digests; it is not silently reused for different asset bytes.

Force a new search with:

```powershell
python tools/prepare-native-mw-reference.py --rescan
```

Unresolved resource names remain in the catalog's validation report. Some are runtime bindings or platform/input surfaces; others still require investigation. They are not replaced with invented native-looking artwork. Having all stored object/script records does not mean all external runtime resources and game-controller decisions have been emulated.

The all-package diagnostic render currently reports these unresolved names: Square.tga, Circle.tga, Cross.tga, Triangle.tga, Right_Analog.tga, R2.tga, L2.tga, DPad_Right.tga, DPad_Down.tga, DPad_Left.tga, Track2000_map.tga, Minimap_Icon_Spike_Strips.tga, ConduitMdITC_TT14i.ffn, MwSplashBack.tga and U2_loading_Circle.tga. The first ten are controller-input graphics; the split-screen map binding, spike-strip icon, remaining font and loading surfaces still need verification. The main reference uses the recovered original city tiles; it does not invent the unresolved split-screen map resource.

`npm run test:native-reference` checks native track evaluation at 23,264 checkpoints, all 47 package render paths, scene switching, native depth order, 720p/1080p proportional geometry, live-feed transitions and standalone download. Diagnostic render coverage does not establish that every native state looks correct in the retail game. The standalone scene widget is approximately 1.5 MB; the complete catalog is a separate local inspection artifact.

An additional browser pass exercises all 29 preset buttons, verifies the stored shift/countdown scripts and original message labels, tests three fractional heat-mask positions and checks the documentation/export limit. It writes `state-validation.json` beside the local reference.

Post-race, reward and menu packages include controller-populated rows and independently hidden groups. Their initial source presentation can therefore be sparse. Inspect a row's SHOW/HIGHLIGHT/position scripts, or use Reveal hidden for a diagnostic template view. Reveal is deliberately not treated as an authentic finished result screen; exact populated layouts and transitions need a corresponding original-game capture. The Busted camera overlay retains its native frame, but does not manufacture the underlying game-camera footage.

The full native font-data blocks are retained as well as parsed glyph metrics, so kerning/unsupported details can be checked later without losing source information. Original image alpha bounds are retained: transparent padding is not a valid painted-size reference.

## Host additions needed for fuller automatic UI behavior

These are data requirements, not bindings currently provided by the API:

- An aggregate police/camera detector state (type, normalized signal and optional relative direction). Full police world positions are not needed for a detector widget.
- Original drag engine heat, launch/countdown and shift-quality/blown-engine outcomes.
- Current engaged-cop count, backup time and hiding state.
- Current milestone requirements, progress and completed/selected conditions.
- An explicit last camera reading to avoid inferring it from cumulative totals after dropped samples.
- Native race-result, arrest/escape and reward UI states if exact automatic screen routing is required.

Until such fields are documented, these states can be studied in the original-asset catalog and driven by explicit preview inputs. They must not be reverse-filled from unrelated telemetry or direct game-memory/page access.

## Applying this reference to future SVG sets

The reference is a bitmap/FEng evidence tool, not a final SVG design. Final sets must still follow SVG-BENENNUNG: independent semantic groups, named color classes, per-character path IDs, complete required character coverage, numbered meter segments, lamps and suitable shift arrows. Clock and custom-text additions remain independent parts.

For every proposed MW element, record its native source object(s), input signal, visible states, nominal quad versus painted bounds, native anchor, and the intended custom SVG part/group. Keep the housing separate from values so moving/hiding a component does not force the entire cluster to move. Native texture dimensions and an inspector fit-to-view are never sufficient evidence for final widget size.
