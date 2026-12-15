# Open-source 3D skeleton for animated biomechanics in the browser

Research date: 15 Dec 2026. Every claim has a source URL. "Not found" means I looked and could not confirm it.

Prepared for the health cell (cl-1.health.conductor@dinis, on Dinis's word of 15 Dec ~17:14Z) by a research sub-agent pass; checked and committed by the conductor. Moves to Site__Health__Skeleton once that repository exists.

## 1. Summary recommendation

**Option A (recommended first): BodyParts3D 4.0 bones, rigged by us in Blender, exported as GLB, driven by CMU mocap (BVH) in three.js.**
- BodyParts3D is now **CC BY 4.0** (attribution only), ships **one OBJ per anatomical structure** (so each vertebra is its own file), and is already used by open-source three.js atlases (human-atlas, Somakine). Sources: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html, https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/README_e.html, https://github.com/ashemag/human-atlas
- CMU mocap: "The motion capture data may be copied, modified, or redistributed without permission." (http://mocap.cs.cmu.edu/faqs.php). BVH conversions exist (https://mocap.cs.cmu.edu/resources.php) and three.js has a `BVHLoader` and `SkeletonUtils.retargetClip` (https://threejs.org/docs/pages/BVHLoader.html, https://threejs.org/docs/pages/module-SkeletonUtils.html).
- Why: the most permissive licence pair found, per-bone geometry, fully client-side.

**Option B (for biomechanical credibility of spine and knee): OpenSim Full-Body Lumbar Spine (Raabe and Chaudhari) or Rajagopal model, with bone meshes converted from .vtp to GLB, joint angles exported from OpenSim and replayed in three.js.**
- Rajagopal model: "MIT Use Agreement", 37 DoF (https://simtk.org/home/full_body). Lumbar spine (Christophy) models: "MIT Use Agreement", five separate lumbar vertebrae (https://simtk.org/home/lumbarspine).
- Why: joint axes and couplings are research-validated, so a "bend" or "knee flexion" animation is anatomically defensible. Cost: a conversion pipeline (VTK can export glTF: https://kitware.com/introducing-gltf-2-0-support-in-vtk-and-paraview) and checking the FBLS model's "Custom Use Agreement" (https://simtk.org/home/fullbodylumbar).

A practical blend: use BodyParts3D for the visible meshes and borrow joint centres/axes and the lumbar coupling ratios from the OpenSim models for the rig.

## 2. Comparison table

| Name | URL | Licence (as stated) | Formats | Per-bone | Spine detail | Knee detail | Rigged / animatable | Web-ready effort |
|---|---|---|---|---|---|---|---|---|
| BodyParts3D 4.0 (DBCLS, Japan) | https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html | CC BY 4.0 ([lic](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)); older pages say CC BY-SA 2.1 JP ([old](https://lifesciencedb.jp/bp3d/info/license/index.html)) | OBJ per structure; IS-A zip 136 MB, PART-OF zip 62 MB | Yes (one OBJ per FMA ID) | Individual vertebrae (per-structure files); discs: not confirmed | Femur, tibia, patella as structures: not individually confirmed | No rig: not found | Medium: pick bones, decimate, rig in Blender, export GLB |
| Z-Anatomy | https://github.com/Z-Anatomy/Models-of-human-anatomy | "Creative Commons Attribution-ShareAlike 4.0 International"; skeleton derived from BodyParts3D | .blend (Blender template), FBX ([repo](https://github.com/LluisV/Z-Anatomy)) | Not stated | Not stated | Not stated | Not stated | Medium; share-alike |
| Open3DModel (AnatomyTOOL) | https://anatomytool.org/node/63858 | CC BY-SA ([create page](https://anatomytool.org/node/63903)) | .blend, zip with .glb for some parts | Not confirmed | Not confirmed | Lower-limb model exists ([page](https://anatomytool.org/node/63936)) | Not found | Low to medium; share-alike |
| NIH 3D "Human Skeleton" 3DPX-016838 (also on Sketchfab) | https://3d.nih.gov/entries/3dpx-016838 | CC-BY (Attribution 4.0) | STL ([download](https://3d.nih.gov/entries/download/16838/2)); Sketchfab copy 568.8k triangles | Sketchfab copy: "I separated the bones" ([Sketchfab](https://sketchfab.com/3d-models/human-skeleton-911b9df7e7834175b69b4840ea15e054)) | Segmented from CT; vertebra separation not confirmed | Not confirmed | Not stated | Medium to high: heavy mesh, CT surfaces, no names |
| OpenSim Rajagopal full body | https://simtk.org/home/full_body | "MIT Use Agreement" | .osim + bone geometry (paper: "bony geometry for the full body", [PDF](https://swap.stanford.edu/was/20151211033644mp_/http://nmbl.stanford.edu/wp-content/uploads/Rajagopal2016.pdf)) | Yes, per body segment | Lumbar: 3 DoF single joint, rigid torso ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5989715)) | Knee kinematics are a function of flexion angle (1 DoF driven) ([PDF](https://swap.stanford.edu/was/20151211033644mp_/http://nmbl.stanford.edu/wp-content/uploads/Rajagopal2016.pdf)) | Yes (joint hierarchy) | High: .vtp to GLB, rebuild joint frames |
| OpenSim Lumbar spine (Christophy) | https://simtk.org/home/lumbarspine | "MIT Use Agreement" | .osim (OpenSim 2; breaks in OpenSim 3+ due to periods in names) | Yes | Pelvis/sacrum, L1 to L5 separate, rigid thorax; 3 rotational DoF coupled; no disc stiffness | n/a | Yes | High; unmaintained |
| OpenSim Full-Body Lumbar Spine (Raabe and Chaudhari 2016) | https://simtk.org/home/fullbodylumbar | Data "CC BY 4.0 Use Agreement"; model "Custom Use Agreement" | .osim | Yes | 5 lumbar vertebrae, 6-DoF joints with constraints; 29 DoF total (paper says 30: [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4851590)) | From Arnold/Hamner base; detail not confirmed | Yes | High; read custom agreement first |
| MyoSkeleton (MyoLab) | https://github.com/myolab/myo_model | "Software Copyright License for non-commercial scientific research purposes"; no redistribution ([LICENSE](https://raw.githubusercontent.com/myolab/myo_model/main/LICENSE)) | MuJoCo XML | Yes | Pre-release report: 152 DoF, many vertebral levels, articulated patella ([arXiv](https://arxiv.org/pdf/2402.17192)) | Articulated patella (same source) | Yes | **Not usable** on a public site |
| MyoSuite / myo_sim | https://github.com/MyoHub/myo_sim | Apache 2.0 | MuJoCo XML | Yes | MyoTorso/MyoBack listed at 18 DoF; vertebra detail not found | Not found | Yes | High: MuJoCo to three.js |
| AnyBody AMMR | https://github.com/anybody/ammr | EULA; "An AnyBody license with active maintenance is required" | AnyScript | n/a | AMMR 4 beta mentions "full thoracic model" | Not found | Needs commercial software | **Not suitable** |

## 3. Motion sources

| Source | Licence | Notes |
|---|---|---|
| CMU Graphics Lab | "may be copied, modified, or redistributed without permission" (http://mocap.cs.cmu.edu/faqs.php) | Walk, run, dance available; BVH conversions listed at https://mocap.cs.cmu.edu/resources.php. Some derivatives carry their own licences, e.g. a 2024 FBX conversion under CC BY-NC 4.0 (https://data.4tu.nl/export/cff/datasets/0448aab2-3332-449f-a8e2-d208cb58c7df): use the original BVH, not that one. |
| AMASS | Non-commercial research, education or art only; no redistribution (https://amass.is.tue.mpg.de/license.html) | Avoid for a public health site unless a commercial licence is agreed. |
| Mixamo | Official help page (summarised in search results): royalty free for personal, commercial and non-profit projects. Adobe FAQ thread: "the only thing you can't do is distribute the raw character and animation files" (https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775) | The official page (https://helpx.adobe.com/en/creative-cloud/faq/mixamo-faq.html) returned 403 to me, so I could not quote it. Use with a non-Mixamo skeleton: **not found**. Web use where the browser downloads the animation file: a community expert suggests this "could be considered equivalent to distribution" (same thread). Treat as a risk. |
| OpenSim own motions | Rajagopal "Full Body Model w/Sample Sim" (https://simtk.org/home/full_body) | Gives anatomically consistent gait joint angles for Option B. |

## 4. Browser technology notes

- **Per-bone rigid meshes parented to a bone hierarchy** suit a skeleton: bones do not deform, so each vertebra, femur, tibia and patella can be an `Object3D` child of its joint node. This avoids skin weights entirely and lets us highlight or isolate single bones. (Design judgement, not from a source.)
- **Skinned meshes** (`SkinnedMesh` with `Skeleton`) are what `SkeletonUtils.retargetClip` expects: the target "must have a `skeleton` property" (https://threejs.org/docs/pages/module-SkeletonUtils.html). A workable compromise: export the GLB with an armature where each bone mesh is rigidly weighted 100% to one bone, which satisfies both.
- **Retargeting BVH**: `BVHLoader` "outputs a single Skeleton and AnimationClip" (https://threejs.org/docs/pages/BVHLoader.html); `retargetClip(target, source, clip, { names, hip, scale, localOffsets, ... })` maps target bone names to source bone names (https://threejs.org/docs/pages/module-SkeletonUtils.html).
- **Spine gap**: CMU-style rigs have a few spine joints, so motion must be distributed across L1 to L5 and thoracic levels by us. The Christophy model couples each lumbar vertebra's motion to net lumbar flexion, bending and rotation via constraint functions (https://simtk.org/home/lumbarspine); copying those ratios gives a defensible distribution.
- **Existing three.js anatomy viewers** (none found that animate joints):
  - human-atlas: MIT code, BodyParts3D CC BY 4.0 data, 2,234 meshes, about 33 MB compressed, static site (https://www.noze.it/en/insights/human-atlas-3d-anatomy-browser-two-licences/).
  - Somakine: three.js, BodyParts3D 4.0, layer toggles; licence not named in the announcement (https://discourse.threejs.org/t/somakine-an-interactive-anatomy-viewer-built-with-three-js/93510).
  - Open Anatomy Explorer: https://github.com/biocat-ugent/Open-Anatomy-Explorer (not examined further).
- **OpenSim in the browser**: OpenSim Creator is Apache-2.0 (https://github.com/ComputationalBiomechanicsLab/opensim-creator); a web build or glTF export: **not found**. A dedicated "opensim-viewer" web project: **not found**. VTK provides a glTF exporter for .vtp to GLB conversion (https://kitware.com/introducing-gltf-2-0-support-in-vtk-and-paraview).

## 5. Licence risks

- **Share-alike (flag):** Z-Anatomy (CC BY-SA 4.0) and Open3DModel (CC BY-SA). Any derived model we publish must also be CC BY-SA. Z-Anatomy also credits BodyParts3D under CC BY-SA 2.1 JP in its attribution (https://github.com/Z-Anatomy/Models-of-human-anatomy).
- **Attribution required (flag):** BodyParts3D: credit line "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International" (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html). NIH 3D skeleton: CC-BY. Older BodyParts3D pages and OBJ file headers still say CC BY-SA 2.1 JP; human-atlas states the current CC BY 4.0 licence supersedes it (https://raw.githubusercontent.com/ashemag/human-atlas/master/public/ATTRIBUTION.md). Download from the 4.0 archive and keep a copy of the licence page.
- **Non-commercial (do not use):** MyoSkeleton (non-commercial research, no sharing), AMASS (non-commercial, no redistribution), CC BY-NC CMU derivatives.
- **Proprietary:** AnyBody AMMR (EULA plus paid AnyBody licence).
- **Unclear:** Mixamo on a public website where the animation file is downloadable by the browser; FBLS "Custom Use Agreement" (text not read); MuJoCo/myo_sim meshes beyond the Apache code licence (not confirmed).
- **Medical accuracy:** BodyParts3D represents one adult male reference anatomy (https://raw.githubusercontent.com/ashemag/human-atlas/master/public/ATTRIBUTION.md); say so on the site.

## 6. Proposed first prototype

1. **Load:** from `isa_BP3D_4.0_obj_99.zip`, pick bones by FMA ID using `isa_parts_list_e.txt` (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html): pelvis, sacrum, L1 to L5, T1 to T12, C1 to C7, femur, patella, tibia, fibula, foot bones, rib cage, skull, arm bones.
2. **Build in Blender:** decimate each bone (target a few MB total; human-atlas ships the whole body at about 33 MB compressed, so a skeleton alone should be far smaller), add an armature with bone names matching CMU BVH where possible plus extra bones per vertebra, weight each bone mesh 100% to its armature bone, export one GLB with Draco compression.
3. **Page:** three.js `GLTFLoader`, `OrbitControls`, click to select and label a bone.
4. **Animate first:** a CMU walk BVH via `BVHLoader` and `SkeletonUtils.retargetClip` with a `names` map. Then add a procedural "forward bend" that spreads trunk flexion across L1 to L5 and the thorax (ratios from the OpenSim lumbar model), and a knee flexion slider (0 to 140 degrees, the range the refined Rajagopal model supports: https://pmc.ncbi.nlm.nih.gov/articles/PMC5989715).
5. **Then:** run, then a CMU dance clip; a "spine focus" camera that hides limbs and shows vertebrae; a "knee focus" view.
6. **Later (Option B):** export Rajagopal gait joint angles from OpenSim and replay them as keyframes for a validated knee and hip.

## 7. Open questions

- Does BodyParts3D 4.0 include intervertebral discs and menisci as separate structures? Not confirmed; check `isa_parts_list_e.txt`.
- Exact triangle counts per vertebra in the 99% reduced set: not found.
- Is the site commercial or non-profit? This decides whether Mixamo or any NC source could ever be considered.
- Mixamo: official current terms for web delivery and for non-Mixamo skeletons: not found; ask Adobe or avoid.
- FBLS "Custom Use Agreement" text and whether its geometry may be redistributed: not read.
- Z-Anatomy and Open3DModel: whether bones are separated and named per vertebra: not confirmed.
- Do we need ligament, disc or muscle visuals later? That would push towards Z-Anatomy (share-alike) or BodyParts3D muscles.
- Who on the team does the Blender rigging step, which is the main manual effort?
