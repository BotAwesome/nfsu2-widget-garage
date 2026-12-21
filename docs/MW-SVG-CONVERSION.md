# Native MW SVG conversion

## Scope

The local output folder is `reports/native-mw/svg/`. It contains individual resources, individual native drawable specimens, group inspection specimens, complete available glyph sets, original metrics, comparison PNGs and a browser gallery.

The conversion preserves each exact visible RGBA region as closed polygon paths on the native bitmap pixel grid. Only collinear contour vertices are removed. Original canvas sizes, antialias pixels, alpha, holes and transparent padding remain intact. There are no embedded images, SVG text objects, font substitutions, filters or masks in the generated artwork. Each drawn path has a named exact-color class and every ID is unique within its SVG.

These are vector conversions of original bitmap artwork. They are not independently invented replacement artwork or recovered original Bezier outlines. Enlargements preserve the authored pixel grid rather than inferring smooth curves that the source no longer contains. Conversion to SVG does not change the source provenance.

## Inventory

- 161 available texture resources, each with a separate SVG.
- 64 original city-map tiles, each with a separate SVG.
- 780 exported glyph records, including intentional empty glyphs, from 971 known native glyph records.
- 2,459 resolved drawable object specimens, each with a separate SVG.
- 894 structural group inspection specimens, each with a separate SVG.
- 138 unresolved native drawable records, explicitly listed rather than replaced.

All 3,491 native objects are accounted for: 2,459 resolved drawables, 894 structural groups and 138 unresolved records. Groups can reference unresolved runtime/platform resources; their inspection SVG contains only the resources the reference renderer can resolve. A generated group specimen is not evidence that all its native dependencies are present.

## Character sets

Each font directory includes `metrics.json` with every original glyph record: codepoint, atlas rectangle, advance, offsets and native metric values. Every exportable character has its own `glyphs/uXXXX.svg`; `complete-charset.svg` collects the available characters into individually identified groups. Empty glyphs, including spaces, remain empty while preserving their advance in the metrics.

Six fonts have complete available source atlases: `tac_numbers`, `font_mw_body`, `font_arial`, `font_mw_title`, `font_arial12` and `font_mw_custom_numbers`.

Two metric tables, `font_conduitmditctt38bi` and `font_impact36`, have no recovered original atlas after the 150-bundle resource search. Their 191 nonempty glyphs remain unresolved. Their two empty glyphs can be represented without inventing artwork. No installed system font or similar-looking replacement is used.

This supplies SVG character collections and the original bitmap-font layout metrics, not a claim that the source fonts were outline fonts or that a replacement TTF has been recovered.

## Individual native objects

`element-index.json` retains the package, GUID, parent, authored size/pivot/position, INIT world matrix, original inherited BGRA/alpha, native flags, script identities and resource/UV interpretation for each specimen. Each object's SVG metadata identifies the same source object. The pixel-to-object matrix describes how the cropped specimen maps back into the original object coordinate space; a tightly cropped text image is not its advance width or original anchor.

Specimens use original resource pixels, reference-renderer color multiplication, UV rectangles, mask handling and original bitmap glyphs. Opacity is forced visible only for isolated inspection; original INIT visibility remains in metadata. Empty native labels remain empty. A missing resource, unsupported movie surface or missing font is listed in the unresolved inventory.

`group-index.json` records group inspection captures at the native 640×480 4:3 viewport, tick zero, with Reveal enabled and Fit/WIDE disabled. Cropping and viewport-edge contact are recorded. These are inspection views, not automatic retail gameplay screens. The documented map/skin bindings and renderer limitations remain applicable.

The authoritative extraction and renderer limits are described in [MW-NATIVE-REFERENCE.md](MW-NATIVE-REFERENCE.md). No runtime sample value, external resource or animation trigger is invented to fill a gap.

## Comparison

The gallery places each SVG beside its decoded original bitmap or reference-renderer specimen. `validation.json` records a Chromium raster comparison at the source dimensions, covering every pixel's alpha, premultiplied RGB and black/white composites. It also checks native object accounting, every original glyph-metric record and font coverage.

The declared tolerance is one premultiplied/composited channel level for browser PNG round trips. Actual maximum errors and failures are recorded in the report; a zero-error result means exact native-grid agreement with the stated bitmap/reference-renderer oracle. It does not establish retail controller, shader or arbitrary-size smoothing parity. Group comparisons use reference-renderer snapshots; texture/glyph comparisons use the decoded original bitmaps.

## Rebuild

```powershell
python tools/build-native-mw-svg.py
node tools/capture-native-mw-elements.cjs
node tools/capture-native-mw-groups.cjs
python tools/build-native-mw-svg.py --elements-only
node tools/check-native-mw-svg.cjs
```

The capture tools use the existing original-asset renderer. The reference data in `reports/native-mw/reference/assets.json` is generated by the documented native-reference extraction pipeline. Generated SVG/PNG/JSON outputs stay in the ignored reports directory and are not automatically published to the public reference, production site or GitHub Pages.
