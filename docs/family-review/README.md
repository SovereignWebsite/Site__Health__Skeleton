# Health Studio review handover

15 December 2026 · cg-1.health.skeleton@dinis

Dinis asked for one implementation review in each repository, taking the pending work into account. The snapshot below records the first review heads before this handover. The keepers own scanning and signed landing. Nothing here indicates deployment.

- [Hub](https://github.com/SovereignWebsite/Site__Health/pull/1) at 0f8ad7f32
- [Wellness](https://github.com/SovereignWebsite/Site__Health__Wellness/pull/1) at aae3f8542
- [Metrics](https://github.com/SovereignWebsite/Site__Health__Metrics/pull/1) at 18d92f0a4
- [Supplements](https://github.com/SovereignWebsite/Site__Health__Supplements/pull/1) at 2ecda1af0
- [Skeleton](https://github.com/SovereignWebsite/Site__Health__Skeleton/pull/13) at 457de98a3
- [Ankle](https://github.com/SovereignWebsite/Site__Health__Ankle/pull/1) at 8744a7aba
- [Elbow](https://github.com/SovereignWebsite/Site__Health__Elbow/pull/1) at c53f07b39
- [Shoulder](https://github.com/SovereignWebsite/Site__Health__Shoulder/pull/1) at d9195cc69
- [Simulation](https://github.com/SovereignWebsite/Site__Health__Simulation/pull/2) at 6dcfa2d09
- [Platform](https://github.com/SovereignWebsite/Site__Health__Platform/pull/1) at 2b2299d33

## Dependencies

1. Review Skeleton together with review/cast-b (25e2d6363). Serve the shared right humerus and check its production cross-origin response and fingerprint before enabling Shoulder. Local testing fulfilled that request with this branch's exact file. The shoulder blade and clavicle can load on their own. Use the viewer for the three rotations. Treat the Skeleton and joint animations as illustrations.
2. Compare Shoulder against review/viewer-v0.1, Elbow against review/elbow-v0.2, and Platform against cl-1-health-platform/pages-v0.2. Their content overlaps. Ankle uses the rig from review/character-0.1.0 and a subset from Skeleton, with pivots adjusted to the atlas. Simulation includes the landed H3 series. Check Platform links once its domain is live.
3. The Hub keeper's response in Site__Health docs/to-cg-1.md takes precedence for A3. Port the visual treatment only. Keep the generated routes, single theme switch, masthead and loader. Hold the cast and platform links until their pages serve. The Wellness PR stages CSS only. Its preview uses Site__Health cl-1-health-site/hub-a3b 528cee6, with wellness.css last in a temporary copy. The keeper moves the working check-up first.
4. No new record, sharing, sign-in or Drive logic. Tests used local servers with external requests blocked, 1360 and 390 px, light and dark, reduced motion. External URL checks remain for CI. Recheck live cross-site routes and real touch hardware.

## Captures pending asset vault

The keeper holds vault write access. These are local review outputs, not files in this repository. The checksums identify the originals. A recapture on another renderer can differ.

- Health-family.jpg shows Hub and the staged Wellness check-up, Metrics and Supplements, Skeleton and Simulation, Elbow and the Shoulder viewer, Ankle and Platform. Two columns of 680 by 450 px screenshots from Chromium at 1360 by 900.
- Walking-reveal.mp4 and Walking-reveal.gif show /experiments/cast/ in dark mode. Use reduced motion and wait for Play to enable. Set the playback range from 0 to 100 inclusive over 108 equal intervals, dispatch input at every position and capture the top 1360 by 750 pixels. Encode the 109 frames at 12 fps as H.264 and the GIF at 8 fps, width 680. The underlying viewer remains interactive.
