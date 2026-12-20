# Most Wanted beta

Branch beta/most-wanted. Isolated checkout. No production deployment.

The editor has a Game version selector for UG2/MW. Download directly uses the selected target and restricts the manifest to that game, without asking again. Shared runtime normalises nitrous by car-info.nitrousMax, including two-bottle designs. Missing car-info defaults to one tank for MW. Existing SVG designs stay intact.

MW Best Lap currently shows the latest valid sector delta supplied by the official sector feed. It is a discrete sector comparison, not continuous lap delta. Invalid sectors, countdown and leaving a race clear it. A separate MW label is required before release.

Pending work includes MW-specific design additions (Speedbreaker, pursuit, tollbooth, speedtrap), all-design browser tests, timing edge cases and actual MW import/gameplay tests. This branch is not release-ready.

Four optional palette-bound MW elements registered for every set: speedbreaker, pursuit, tollbooth, speedtrap. UI and telemetry edge cases still require full verification.
