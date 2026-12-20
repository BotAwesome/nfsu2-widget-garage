# Most Wanted beta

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
