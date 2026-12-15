# Atlas 01 review handover

Run site/experiments/atlas/index.html directly in a recent WebGL browser with DecompressionStream. The plan alongside it captures the follow-up brief without private details. This experiment adds no tracking or remote dependency. Each model segment is a gzip GLB wrapped as text for offline use. Only the fixed indexed format emitted by the builder is supported. All five segments currently load at start.

## Rebuild

Use Python 3.12, trimesh 5.2.5, fast-simplification 0.2.0 and NumPy. Download the archive and mapping named in site/assets/models/LICENCES.json into a scratch directory. Verify the archive SHA-256. Run tools/atlas/build.py from there. Prefix parts.json with the literal JavaScript declaration `const packs=[], catalogue=` to create catalogue.js. Copy that file and the five pack scripts into the experiment. Preserve attribution. Geometry is Y up, +Z anterior and +X anatomical left, in metres. Mesh IDs are FJ element IDs. FMA codes can cover more than one element.

Export JSON from the viewer, then from the repository root run

    blender -b --factory-startup -P tools/atlas/blender_pose.py -- site/experiments/atlas pose.json atlas.blend

Choose a new output path. This creates a static scene from the visible meshes, converting to Z up. Materials, ghost overlays and the timeline are viewer-only.

## Findings and tests

Knee VR uses atlas VTK surfaces, component filtering, simplification, metre conversion, ambient occlusion and named GLB nodes. Its scene, model, anatomy and slice modules separate picking, layer state, flexion and clipping. Reviewed Health Check PRs 21, 23, 25, 26 and 27 against dev modules twin-mesh, twin-surface, twin-view, me-portrait, desk-figure and me-desk. Retain anatomical sides and separate symptom readings from geometry. No patient data, dashboard write or body scaling here.

Chromium 131 with software WebGL loaded the offline build, 244 meshes, 24 C/T/L labels, 10 lumbar structures, L4 = FJ3165. Checked isolation, left knee versus right, wrist following torso, neutral reset, pinned comparison, dance playback, six screenshots and 390 px viewport width. Exported bend frame 120 to Blender 4.3.2. Physical iPad, performance profiling, independent anatomical review and motion validation remain open. No separate coccyx or meniscus identified in the selected IS-A catalogue. Use the SPL study for meniscus context.

SGit 0.27.0 local template rehearsal pushed plan.html (87,411 bytes, SHA-256 2add6789a126a3d86282c55689db93e4cff802851e70c7c49558daffd70e8473). Independent scoped clone fetched the file and verified the digest. Third clone verified the receipt. Local server stopped. No cross-session server confirmed. Keep the PR as the durable handover until a secure remote is configured.
