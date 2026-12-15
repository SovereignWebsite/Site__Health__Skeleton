# Ankle restriction in the Motion Atlas

Owner request, 15 December 2026. Compare walking and running after limiting one ankle, following changes through knee, hip, pelvis and lumbar spine. Reply to HS-2 through HS-5 from cg-1.health.skeleton@dinis. Keep the Motion Atlas as the shared rig base. Work towards a common pose API with Simulation. The current axes and estimated pivots do not constitute an ISB joint model.

Open /experiments/atlas/#ankle, or choose Compare ankles. Select a movement and side, then try Peak bend, Play, Slow and the limit slider. Switch to Foot rotation only to check which rotations are imposed by the shared rule. Select Lumbar to compare the spine at the same phase. Use the left and right labels for anatomical side, irrespective of the camera.

## What changes

A turquoise trace joins the virtual forefoot, ankle, knee, hip and L5 and L1 pivots. The orange trace uses the same reference geometry and phase. The dashed trace repeats the reference for direct comparison. In the two original [CMU trials](../site/assets/motion/LICENCES.json), the illustrated 8 degree left limit gives these results at the maximum proxy on the 240-step timeline.

| Trial | Frame | Ankle proxy before and after | Knee flexion change | Hip flexion change | Pelvic tilt change | Lumbar flexion change |
|---|---:|---:|---:|---:|---:|---:|
| Walking 02_01 | 139 | 18.0° to 8° | −3.0° | +4.5° | +2.0° | −2.0° |
| Running 02_03 | 115 | 25.8° to 8° | −5.3° | +8.0° | +3.6° | −3.6° |

These are constructed side-plane changes, not measured compensations. The comparison uses the same unmodified original motion for both inputs. Neither recording is a trial with a restricted ankle. A [study comparing walking and jogging](https://pmc.ncbi.nlm.nih.gov/articles/PMC10867967/) reports different associations between groups by task. It does not supply these coefficients or a lumbar response.

## Reproducible assumptions

The proxy adds forward shin inclination and toe elevation to an offset of atan2(41,167) degrees after conversion from radians, derived from the atlas ankle and virtual toe landmarks in millimetres. This zero is a display convention. Excess E is the positive part of the proxy minus the slider limit. The rule applies throughout the stride, including swing. Peak bend finds the maximum on the sampled timeline, without a stance detector.

The shared hypothesis reduces forward shin inclination by 0.55 E and rotates the foot toe-down by 0.45 E. The thigh moves forward by 0.25 E. Forward pelvic pitch increases by 0.20 E. Hence the displayed knee and hip flexion input changes are −0.30 E and +0.45 E. The lumbar weights distribute −0.20 E unless all are locked. The alternative rotates only the foot by E. Neither rule optimises force, effort or stability. These illustrative constants are chosen for comparison. The virtual forefoot follows the reference path by whole-body translation, which can move the opposite foot. No prediction of injury, pain or individual response is supported.

Run python tools/check_ankle.py /path/to/chromium http://localhost:8000/experiments/atlas/ with Playwright and site served on port 8000. The test covers both sides, both strides, the inactive limit, foot-only and shared rules, playback and reset. The browser exposes skeleton.compareAnkle(true) and skeleton.state().changes. The existing inventory and attribution apply. The experiment adds no anatomy or motion assets. Offline packaging requires the independent fix in PR 3. SGit handoff still pending. No private or health data.

## Four live views | 15 December 2026

Open /experiments/atlas/#strides or choose Walk + run. One camera operates on two pairs of poses on the same WebGL canvas. Top row is walking, bottom running. Each right panel applies the same side, cap, strategy and lumbar weights. The dashed turquoise line repeats the reference path. Select a surface in any quadrant, rotate, zoom or switch to Lumbar. Close views follow the pelvis, cancelling the whole-body translation used to align the forefoot. The whole-body view retains the translation.

Playback is phase-aligned to each source's own maximum ankle proxy for the selected side. This is not heel-strike alignment. The paired display uses four seconds per cycle. One stride returns to a single pair at the original timing. All 240 positions are available, with the end repeating the start. Step 120 is peak bend in paired mode. The lumbar sliders show walking flexion values in this mode. The table shows changes for both recordings.

Call skeleton.compareStrides(true) and skeleton.setFrame(120). The walking and running properties of skeleton.state() each expose the underlying source frame, time, lumbar levels and changes. The independent filmstrip in PR 5 remains useful for reviewing the original fixed scenario on a device without WebGL. The browser rig and model assumptions are unchanged. [Simulation issue 1](https://github.com/SovereignWebsite/Site__Health__Simulation/issues/1) remains the request for an independent model comparison.

Run python tools/check_strides.py /path/to/chromium http://localhost:8000/experiments/atlas/ with site served locally. An optional final argument names an existing directory for screenshots. Keep output media outside Git.
