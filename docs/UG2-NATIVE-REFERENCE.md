# Underground 2 HUD reference

This reference inventories the supplied Underground 2 installation's global/in-game UI bundles, stored scripts, bitmap resources and native font data. It includes a package/state inspector, separate source-derived SVGs, original/reference comparisons, character sheets and machine-readable inventories.

**Source provenance matters:** this installation contains modified/HD assets. It is not a certified unmodified retail dump. Every source file has a recorded size and digest. Geometry/metadata from this installation and assumptions about an original retail build are separate questions.

## Views and downloads

- Interactive source inspector: https://botaweso.me/ug2-hud-ref/
- Full package/state catalog: https://botaweso.me/ug2-hud-ref/catalog.html
- SVG gallery and download: https://botaweso.me/ug2-hud-ref/svg/
- AI-readable information: https://botaweso.me/ug2-hud-ref/llms.txt

The inspector selects a package, object, stored script and raw time in ticks. It supports playback, source metadata, text lookup, subtree isolation, diagnostic reveal/fit, explicit custom-skin selection, PNG export and selection-JSON export. Preview playback defaults to 1,200 ticks/second as an inspection setting; a UG2 retail-clock calibration has not been established by an in-game capture.

The source presentation can be sparse in INIT, because the game supplies values, visibility, runtime fonts, materials and animation triggers. Reveal exposes hidden source content; it is not a complete gameplay state. Fit changes apparent scale; its size is not evidence of the final on-screen footprint.

## Source scope

The extraction includes GLOBALA/GLOBALB and the Common, Race, Drag, Drift, Free Roam and Performance-Tuning bundles, including compressed UI packages. Referenced resources are read from their global, frontend, language and custom-HUD texture sources. The seventeen individually named custom-HUD packs and the combined pack are included as supplied.

Current inventory:

- 75 distinct source packages; 6,241 native objects.
- 13,265 stored scripts and 16,679 animation tracks.
- 312 base texture resources plus 77 distinct same-identifier pixel variants.
- Seven available bitmap-font metric tables, 988 glyph records and their source atlases.
- 3,960 English localization strings and a label-name table.
- 129 additional track-map files inventoried with source sizes/digests; this is not a full reconstruction of their game projection/controller behavior. The referenced TRACK4000_MAP bitmap is available as a source texture.

Byte-identical repeated packages are deduplicated while retaining their source list. Different package bytes under the same name retain a source-qualified identity. Texture variants retain their source and original resource identifier; a later pack does not silently replace another source skin.

The package index lists driving HUDs, split-screen/Outrun/Drag/Drift variants, Street X/short-track UI, race and tournament results, rewards/sponsor screens, SMS, pause/options, world-map/status and performance-tuning/dyno screens. This scope does not claim every frontend menu, track, vehicle, movie or gameplay controller in the entire game has been ported.

## Native data retained

The catalogs retain package headers, resource requests, messages, target/type records and unknown chunks. Objects retain GUID/name hash, parent, kind, source resource, original state words, authored position/pivot/size/quaternion, flags, text/localization, other native tags, stored scripts, tracks, chains and events.

Object GUIDs are unique within each package. Recovered identifier names are candidates matched to source hashes; raw hashes and GUIDs remain available. Native messages/events are retained as data. The browser does not execute the game's general message routing, audio callbacks or controllers.

No executable is run, patched or distributed. Passive identifier strings are read from the supplied speed2.exe; asset compression is decoded separately. Source game files remain intact.

## Geometry and state interpretation

The inspector uses a 640×480 authored-coordinate inspection viewport and preserves aspect ratio. This is a source-geometry convention, not a claim that arbitrary widescreen mods or host scaling reproduce identical retail screen coordinates. There is no imported MW WIDE, pursuit, radar, minimap or shift-feedback controller.

The shared FEng transform interpretation is parent × translation(position + pivot) × quaternion rotation × translation(-pivot) × scale(size). An image is a centered unit square. Source quads can include substantial transparent padding. Negative scale mirrors a quad; the drawn footprint can be much smaller than its authored quad. Depth ordering and source order are retained by the reference renderer.

The source's 16,679 tracks use the parsed linear interpolation form. The evaluator preserves base/delta keys, quaternion composition/interpolation, loops and chains. Verification covers stored-key checkpoints and numerical consistency. Actual retail trigger conditions, viewport modifications and animation-clock behavior remain distinct from that verification.

Untextured source primitives are rendered using authored color. The four UG2 kind-9 corner-color records in this extraction are uniform; their color/opacity multiplication is handled explicitly. Nonuniform vertex-color interpretation would require further verification.

## Fonts and HD atlas coordinates

The seven source font sets are conduitmditc_tt21i, font_arial, conduitmditc_tt14i, lcd_let48, font_conduitmditctt38bi, font_arial12 and font_impact36. Each has a separate complete available character sheet and individually identified character SVGs.

Several source atlases are four times the original logical dimensions. Glyph records remain in logical font units. The FNTF UV-normalization values at offset 0x40 identify the logical atlas scale; actual source crop coordinates are glyph coordinates multiplied by the decoded texture size and the UV scale. The renderer samples that physical rectangle while retaining logical destination size, bearings and advance. Cropping an HD atlas directly with unscaled logical coordinates would select the wrong pixels.

Every exported glyph is independently checked against the raw FNTF character record, its UV-header values and the decoded atlas. metrics.json preserves every original glyph record, logical size, physical crop dimensions, original advance/offsets and atlas scale. font-native.fntf preserves the original font block, including undecoded flags/kerning data.

Empty glyphs remain empty with their original advance. These are bitmap-derived SVG character collections, not recovered outline fonts or replacement TTF files. Kerning and exact retail wrapping/filtering behavior are not fully reproduced by the browser renderer.

## Skin and material interpretation

Custom-skin preview is an explicit inspection choice, initially skin 00. Known tachometer/turbo resource slots resolve to matching source identifiers for that skin only when an actual matching texture exists. This does not establish that skin 00 is the original retail default, or emulate all runtime skin-dependent layout/font/controller choices.

One source texture, TACH_NOS, uses blend mode 6. Its native alpha/stencil context is not implemented. The composed inspector reports that material as unresolved rather than drawing an opaque black rectangle as if it were the native result. The raw texture and isolated resource specimen remain available for study. Additive/alpha and other platform-specific material details still need retail-frame verification.

Map pixels and icons are available where the source references are resolved. Live world-to-map projection, moving blips, GPS routing, camera states and gameplay-driven visibility are not implemented. The inspector is not a live nfsu2Widget telemetry adapter.

## SVG conversion and comparisons

The pack contains 7,570 individually checked artwork SVGs: 389 base/variant resources, 988 glyph records, 5,500 drawable specimens and 693 group inspections. All 6,241 source objects are accounted for: 5,500 isolated drawables, 693 structural groups and 48 unresolved records.

Exact visible RGBA regions are traced into closed polygon paths on the source pixel grid. Only collinear contour vertices are removed. Original alpha, holes, antialias pixels and source dimensions are preserved. No raster images, SVG text objects, external fonts, masks or filters are embedded in the SVG artwork. Drawn paths have named exact-color classes; IDs are unique within a file.

These are conversions of the supplied source artwork, not independent redraws or recovered pre-rasterization Bezier curves. Enlargement retains the source pixel grid. Source provenance does not change through conversion.

Each texture/glyph SVG is compared against its decoded source bitmap. Object/group SVGs are compared against source-resource/reference-renderer specimens, and inherit the documented renderer limits. Isolated object visibility is forced only for inspection; original INIT visibility, hierarchy, geometry, material identifiers and pixel-to-object transforms remain in metadata. Group inspection captures use 640×480 at tick zero with Reveal enabled and Fit/WIDE disabled; viewport cropping is recorded.

The verifier compares every pixel's alpha, premultiplied RGB and black/white composites at source dimensions. validation.json records actual maximum errors and failures. The declared browser-round-trip tolerance is one channel level; this is not a guarantee of retail shader/controller parity or inferred smooth outlines at arbitrary enlargement.

Current result: 7,570 SVGs and 140,458,801 pixels checked; maximum alpha, premultiplied-RGB and composite error are all zero. Chromium verifies browser-sized SVGs. Six very large photographic/loading-source SVGs are independently rendered with resvg-py 0.5.0 after a checked, equivalent exact-color styling normalization; their geometry is unchanged. Streaming XML checks cover their structure and source digests. The per-file report records the renderer used. Large high-color files use exact component color classes/CSS variables and have download links instead of automatic gallery thumbnails, to bound browser memory.

## Unresolved records

The 48 unresolved object records are retained in the inventory, without guessed replacements. They include missing legacy/platform textures, four Font_ImpactHud references for which no source font table/atlas was recovered, three marketing texts without a direct punctuation-to-glyph-code match (native encoding translation remains unverified), and one movie surface. A same-family font is not silently substituted. The composed-view blend-mode-6 limitation is reported separately from missing raw pixels.

Missing references, movie surfaces, unsupported material/controller state and diagnostic visibility are separate categories. An invisible INIT object is not automatically a missing asset. A source-renderer specimen passing a pixel conversion check is not an original-game screenshot comparison.

## Verification and reproducibility

- All 75 package render paths and Race/Drag/Drift/map/results selection are browser-checked.
- 13,265 scripts, 16,679 tracks and 37,789 evaluator checkpoints are checked with shared numerical goldens.
- 988 glyph crops/metric records are checked independently against all seven source FNTF blocks and UV headers.
- Every delivered artwork SVG has a native-source-size pixel comparison and structure/ID/class check.
- Source summaries record source filenames, sizes and digests. Native state, object, group, font and unresolved inventories are included.

```powershell
python tools/build-native-ug2-reference.py --game-dir "C:/Games/NFSU 2"
python tools/build-native-ug2-site.py
node tools/capture-native-ug2.cjs elements
node tools/capture-native-ug2.cjs groups
python tools/build-native-ug2-svg.py
python tools/check-native-ug2-glyphs.py
python tools/optimize-native-ug2-svg.py
python tools/check-native-svg-structure.py reports/native-ug2/svg
python -m pip install --target reports/native-ug2/render-deps resvg-py==0.5.0
python tools/check-native-ug2-large-svg.py
node tools/capture-native-ug2.cjs animation
node tools/capture-native-ug2.cjs svg
node tools/check-native-ug2-site.cjs
python tools/package-native-ug2.py
```

Generated outputs are separate from regular Widget Garage releases. The UG2 reference is published separately from the MW reference and existing widget sets. The optional official host/telemetry contracts are separate from these native game assets: https://nfsu2.xyz/widgets.html and https://nfsu2.xyz/feeds.html .

This is an unofficial fan reference. Need for Speed and Underground 2 belong to their respective rights holders.
