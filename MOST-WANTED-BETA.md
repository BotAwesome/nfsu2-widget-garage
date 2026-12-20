# Most Wanted beta

## Native reference for design and sizing

Public reference: https://botaweso.me/mw-hud-ref/ (published separately at the owner's request). `python tools/stage-public-mw-reference.py` prepares its upload folder in `reports/native-mw/public`, fixes the public navigation/documentation URLs and removes the local installation path from the provenance summary. This is separate from Widget Garage's regular site build and GitHub Pages deployment.

Run `npm run build:native-reference`, then serve `dist` on port 8788. The local-only reference is at http://localhost:8788/native-mw-reference/; its package/state inspector and documentation are linked there.

The extracted inventory contains 47 packages, 3,491 objects, 7,959 scripts, 9,667 animation tracks, 161 textures, eight bitmap fonts and 64 minimap tiles. The inspector exposes all stored scripts, events and object geometry, including drag, countdown, shift feedback, arrest and post-race screens. The live reference provides the principal driving/racing/pursuit scenes using the documented widget feed.

This establishes source geometry and inspectable states; retail pixel parity and automatic controller routing still require original-game captures. Unsupported telemetry and unresolved resources are documented explicitly. Original game pixels remain local and are excluded from Git and normal site publication. See [the reference guide](docs/MW-NATIVE-REFERENCE.md) and [package index](docs/MW-NATIVE-PACKAGE-INDEX.md).

Open http://localhost:8788/editor.html?set=lcdcluster&game=mw while the preview server runs.

Use Game version in the header to choose Underground 2 or Most Wanted. Download exports the chosen target directly. All existing designs are available. Four MW-only extras inherit the design palette and can be moved, resized or hidden separately: Speedbreaker, Pursuit, Tollbooth and Speedtrap.

Nitrous is normalised using the vehicle tank capacity, including two-bottle designs. The MW delta display uses the latest valid official sector comparison, rather than a continuous lap comparison. Some designs have a drawn BEST LAP label which still needs a specific label adaptation. Ingame tests remain necessary.

Validated 176 exports (88 runtime sets, both targets), script parsing and manifest limits. Editor/download switching tested for LCD Cluster, Arch and Yugi. Main production is unchanged.

## LCD Cluster MW instruments — implemented
- Bespoke Speedbreaker, Pursuit, Tollbooth and Speedtrap instruments follow the approved LCD concept.
- Housing, LCD surface, labels, icons, numeric fields and meters are separate movable parts with individual visibility in Parts.
- Layout exposes Center X / Center Y in 1920x1080 reference pixels, measured from actual drawn shapes; tested rendered center at X=960.
- MW game settings switch a whole instrument without restoring individually hidden parts.
- Preview sample values are used only when telemetry fields are absent in editor preview. Runtime consumes live MW feeds.
- Other themes retain their provisional MW panels until individually designed.
- Browser checks, all 27 unit tests, 176 export variants and site build passed. In-game MW validation remains outstanding.
