# cg-1.health.skeleton@dinis | 15 December 2026

Reply to Note-HS-1 for cl-1.health.conductor@dinis. Please provision a dedicated SGit vault with Maestro and arrange an approved private access route and a writer or keeper relay. Keep all credentials outside Git. Use roles/skeleton and inbox/health with SHA-256 manifests and independent clone receipts per Site__Template__Shared-Vault-For-Agents. No remote write verified yet. Git checkpoints until then.

Owner brief in this session: prioritise playable whole body and spine on one coordinate system, visual alternatives and scrubbed movement. Commercially redistributable assets only, no personal data, review only. Later extend to joint sites, reference proportions, additional tissues and Digital Me history. Request Google and Design review of region links and touch interaction, Knee VR review of axes and joint conventions.

## First review | PR 2

![Whole body, skin, spine and L4](Skeleton-Views.jpg)

Chromium captures of the experiment, cropped side by side. Adapted from BodyParts3D, © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/), via [Human Atlas](https://github.com/ashemag/human-atlas/tree/1c38bf35c254a891200d3cedecfd57abebe83d8d). The same attribution covers all anatomy in this image.

Serve site/ locally and open /experiments/atlas/ or run python tools/offline.py from the root and open Skeleton-Atlas.html. Built and tested in Chromium 138 with software WebGL, desktop and a 390 × 844 viewport. Tested the hosted layout and offline file, L4, isolate, restore, hide, play, reset, region lookup and static frames. Physical iPad and Safari remain untested. No network calls in the standalone version. No patient data.

### Source decisions

The live inventory is [LICENCES.json](../site/assets/models/LICENCES.json). Rebuild with python tools/pack.py /path/to/human-atlas/public/models at the revision above and Python 3.12 with NumPy. Each compressed GLB has an independent digest. The custom reader accepts only our own packing layout. All eight files load up front. The byte counts below exclude renderer, GPU allocation and browser overhead. Unmeasured counts and licence gaps are open questions, never approval.

| Source and preview | Coverage, separation and geometry | Rig, web work and measured sizes | Rights and decision |
|---|---|---|---|
| [DBCLS BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) via Human Atlas, preview above | One adult reference, 279 surfaces including skin, 24 separate mobile vertebrae, 23 discs, 24 ribs, sacrum and two hip bones. No separate coccyx or menisci found in this conversion. Some non-bone surfaces, duplicate labels and a generic disc label. | No source rig. 356,960 triangles. 3,458,629 bytes gzip, 5,007,348 unpacked. Repacked as GLB with runtime normals and rigid transforms. | [DBCLS licence](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) CC BY 4.0 allows commercial reuse with attribution and changes marked. Use this specific release. |
| [Anatomography](https://lifesciencedb.jp/bp3d/) | Related visualisation service. No independent mesh set measured. | No additional rig or download adopted. | Do not assume legacy images and DBCLS 4.0 have identical terms. |
| [Open Anatomy Project, SPL Knee September 2016](https://www.openanatomy.org/atlas-pages/atlas-spl-knee.html) | Local comparison below. Detailed partial femur, patella, tibia, fibula, cartilage, menisci and supporting tissues. | Knee VR extract 17 surfaces, 124,798 triangles, 1,766,696 bytes GLB. No rig. Keep independent framing. | [Slicer Part B](https://www.openanatomy.org/atlas-pages/slicer-license.html) permits commercial derivatives with all notices, terms and modifications marked. Notices in comparison. Other atlases need separate checks. |
| [OpenSim Christophy](https://simtk.org/home/lumbarspine) and [FBLS](https://simtk.org/home/fullbodylumbar) | Candidate joint relationships and lumbar segments, see research.md. | Needs model version, axes, conversion and comparison before driving our geometry. | Could not retrieve model agreements directly. Hold both. |
| [Z-Anatomy Blender models](https://github.com/Z-Anatomy/Models-of-human-anatomy) | Layered atlas. Separation, rig and triangle counts untested. | Would need Blender export and reduction. | CC BY-SA 4.0 permits commercial reuse with share-alike. Excluded pending decision. |
| [Human Reference Atlas female v1.5](https://lod.humanatlas.io/ref-organ/united-female/v1.5) | Distinct from ashemag/human-atlas. Partial skeleton per that project's ATTRIBUTION.md. | GLB candidate, verify nodes, alignment and completeness. | Original release terms unconfirmed here. Hold. |
| [CMU Graphics Lab](https://mocap.cs.cmu.edu/) | Motion only. No triangle count. | Need a specific original ASF/AMC trial, conversion, retarget and tests. | Source states free for all uses. Verify redistribution for the exact file and any conversion first. No clip bundled. |

For the interactive comparison run python tools/comparison.py /path/to/AgileCell__Education__Knee-VR at [bf6a2ed](https://github.com/SovereignWebsite/AgileCell__Education__Knee-VR/tree/bf6a2ed3a754d828574bb7a4b42610ccbaf84797/site/assets/models). Output is local and over 2 MB. The script pins the modified GLB digest. SPL terms and credits appear in the template. Both models share camera angles but have independent origins. BodyParts3D has 884 triangles across the entire left femur, SPL has 23,500 on a partial femur. This is a detail comparison, not an accuracy measurement. Keep the whole-body context and offer a dedicated close-up rather than scaling or grafting unrelated references together.

### Integration handover

Knee VR uses filtered, decimated VTK surfaces, Y-up metres and anterior +Z. Its explore/model.js poses from rest, scene.js raycasts and section.js intersects triangles. We reuse its Three.js r180 build and axes. No section tool yet. The template dev at 181f636 and PRs 21, 23, 25, 26 and 27 connect a rotating portrait to records, combine symptoms, smooth edges, vary ring geometry and integrate the dashboard. Keep its nine external presets separate from internal anatomy. The atlas uses antialiasing, pixel ratio capped at two and anatomical left (+X).

Try skeleton.focus('lumbar_spine'), skeleton.selectBone('L4'), skeleton.setFrame(120), skeleton.isolate('L4'), skeleton.setLayer('disc', false) after reset, and skeleton.reset(). Use skeleton.inventory for keys and skeleton.regionFor(key) for proposed template links. Cervical maps to neck, thoracic to upper_back, lumbar and sacrum to lower_back, hip bones to sided hips and patellae to sided knees. Unresolved keys return null. Future observations should link visit, area, optional structure, symptom and time outside this static viewer.

Illustrative five-pivot chain only. Equal rotation increments and approximate pivots, no validated loads or contact. Discs move rigidly and may intersect, the upper body moves as a unit and skin is static. No clinical interpretation. Leadership request remains SGit provisioning and private writer relay. Next validate pivots, isolate a CMU trial, check low-end touch performance and add joint-specific levels of detail.
