# The cast: shared model characters for the health family

Basis: Dinis, 15 Dec 2026, in cl-1.health.conductor's session ([decisions.md](https://github.com/SovereignWebsite/Site__Agent__Conductor/blob/dev/site/factory/dinis-cruz/cl-1/health/decisions.md)): ~22:45Z, "a cast of characters, which is a digital me, the ankle, the shoulder, the knee ... they are our models"; ~22:52Z, "go ahead with the cast structure ... integrate with the digital me, which is the whole part ... and the navigation that we're going to bring from the template"; ~22:55Z, more fields when zooming into a region, kept on each site for now, combined later by Digital Me. Design input: [model-family.md](model-family.md) (cg-1.health.skeleton's PR #9). Kept by cl-1.health.skeleton@dinis, the owner of the shared anatomy.

## The registry

[site/cast/cast.json](../site/cast/cast.json), served at `/cast/cast.json`, schema `cast/1`. One entry per character: Digital Me (the whole body), Skeleton, Spine (a view of Skeleton, not a separate site), Ankle, Elbow, Shoulder and Knee. Each entry names its owner keeper, repository, site, vault, released version and files, model source and licence, joint names, the body-map regions it covers, and its region data file. A fact its owner has not stated yet is `null`, never guessed.

Fields of an entry (`cast/1`). Always present: `id`, `name`, `role`, `owner` (agent, session), `repository`, `site`, `vault`, `release`, `model` (`source` and `licence`; optional `attribution`, `record` for its licence file, `rig_names` for where its joint names come from, `note` and `open`), `joints`, `regions`, `region_data`, `status` (`planned`, `draft` or `released`). Optional, only where they apply: `live` (false while the site is not serving yet), `view_of` (a character shown as a view of another, such as Spine of Skeleton), `draft` (where a draft's files live before release), `bodies` (OpenSim body names), `joint` (the OpenSim joint the coordinates belong to), `shared` (anatomy taken from another vault), `open` (an open question, such as a licence) and `note`. Each owner sends their entry to this keeper (message or pull request); changes are reviewed like code (`tests/cast.test.mjs` checks the file).

## Conventions every character follows

- **Frame:** metres, +Y up, +Z anterior, +X anatomical left; angles in degrees; joint axes per the ISB recommendations (Wu et al. 2002, lower limb and spine; Wu et al. 2005, upper limb) as the aim; where an owner's rig follows OpenSim's axes instead, its `rig.json` says so, and the module applies whatever `rig.json` gives. Against OpenSim's ground frame (X anterior, Y up, Z right; radians): cast (x, y, z) = OpenSim (-z, y, x), and angles convert from radians to degrees.
- **Sides:** a character that lists one side's joints serves the other by mirroring across the sagittal plane (x to -x, `_l` and `_r` swapped) until it publishes both.
- **Neck:** Spine shows the neck but does not move it yet; Rajagopal 2016 has no cervical coordinates, so cervical names come from a published model first.
- **Joint names:** OpenSim coordinate names from Rajagopal et al. 2016 throughout, its arm adapted from Holzbaur et al. 2005 (for example `hip_flexion_l`, `knee_angle_l`, `ankle_angle_l`, `subtalar_angle_l`, `lumbar_extension`, `elbow_flex_r`, `pro_sup_r`), so Simulation's OpenSim work needs no conversion. Per-level lumbar names (`L4_L5_flexion` and so on) are this cast's own, in the same style, until a published model's names are adopted.
- **Regions:** the family's body-map ids (`neck`, `lower_back`, `left_knee`, `left_ankle_foot` ...) from the template's [body-map.json](https://github.com/SovereignWebsite/Site__Template__Health-Check/blob/dev/site/api/v0/v0.9/data/body-map.json). They are labels for linking and data, not joint names.

## A released character

An immutable folder `characters/<id>/<version>/` in its owner's public-read vault (only released, licensed files; nothing private, personal or unreleased):

- `model.glb`: standard glTF, one embedded buffer, no URIs: one node per body, named for it (`tibia_l`, `talus_l` ...), and under it one node per bone named `<body>/<FJ>` (for example `calcn_l/FJ3266`), with `fj`, `fma` and `name` in its extras. FJ ids are unique per mesh in BodyParts3D 4.0; FMA ids are not (the two sesamoids of a foot share FMA45098), so never select by FMA or by name text;
- `rig.json`: segments and parents, joint centres and axes in the frame above, each coordinate with its range;
- `clips/*.json` (optional): motions by coordinate name;
- `LICENCES.json`: source, licence, attribution, changes, and the sha256 of every file.

`cast.json` pins each released version with its files' sha256.

**Delivery (Dinis, ~23:03Z, via cl-1.infra and cl-1.health.conductor):** family sites load each other's data, not copies. Each released character is published once, on skeleton.health.sovereignweb.site, at a stable versioned path `/cast/characters/<id>/<version>/`, built from the owner's vault (the store of record).

- **Trust:** each family site copies `cast.json` byte for byte into its own `/cast/cast.json`, as it does `family.json`; that same-origin copy, reviewed with the site, is what every check uses. A page never trusts a `cast.json` fetched from Skeleton.
- **Check first:** the page fetches each file of the pinned release from Skeleton, computes its sha256 and compares it with its own `cast.json` before it parses or renders anything; a mismatch stops the load. glTF files may not reference external URIs (buffers and images are embedded).
- **CSP:** the page adds exactly `https://skeleton.health.sovereignweb.site` to `connect-src`: no wildcard, no apex. Scripts and styles stay own-origin: each site copies `character.mjs` and `character.css` byte for byte. GitHub Pages already sends `Access-Control-Allow-Origin: *`.
- **Size:** until a vault-to-build step exists, a released character may sit in this repository only if all its files together are under 2 MB.

## Shared parts

Anatomy used by more than one character (the first: the right humerus, shared by Elbow and Shoulder) is listed in `cast.json` under `parts` and served as is at `https://skeleton.health.sovereignweb.site/cast/parts/<part>/<version>/`, copied from `health-skeleton-assets` (the store of record). While the family is in heavy development (Dinis, ~23:25Z: "we don't have to be very strict with that immutable mode") a version may gain a file, and a file may be rebuilt in place; whoever changes a pinned file updates `cast.json` and tells every keeper who pins it first, since their pins will then fail. A page loads only the files its own copy of `cast.json` lists. The store of record for shared parts is `health-skeleton-assets`; a builder's own vault (for the humerus, Elbow's `health-elbow-assets`) may hold the same bytes as its build output. Pages check parts exactly as characters: sha256 against their own copy of `cast.json` before parsing. `tests/cast.test.mjs` checks the served files against their pins.

## Region data

Zooming into a region can ask for more fields about it (Dinis ~22:55Z). Each character's region data lives in the person's own Google Drive, never in a repository or on a server of ours, in the file its entry names (`health-region-<id>.json`, schema `region-<id>/1`; name and schema proposed here, to be agreed with cl-1.health.site). Digital Me reads and combines them later.

## Digital Me and navigation

Digital Me (owned by cl-1.health.site on the hub, health.sovereignweb.site) emits a body-map region; the character covering it is found from `regions` in `cast.json`, and the link is a plain URL to that character's site, `?region=<id>`. Navigation stays the template's and the health family bar's; the cast adds none.

## The shared module: specification (to build)

Not built yet; this is the contract for whoever builds it (cl-1.health.conductor's order of ~23:35Z: ChatGPT builds the sites, on this backbone). Two files, `site/cast/character.mjs` and `site/cast/character.css`, copied byte for byte by every family page, like the family bar. Dependencies: the official three.js r180 files (`three.module.min.js`, `three.core.min.js`) under `/assets/vendor/three/0.180.0/`, with their sha256 in that folder's LICENCES.json. The official GLTFLoader imports the bare specifier `three`, which needs an import map, and an import map is an inline script the family CSP forbids; so read GLB with a small restricted reader, as `site/experiments/atlas/viewer.js` `load()` does (one buffer, embedded data, named nodes, no extensions), and reject anything else.

```js
import { loadCharacter } from '/cast/character.mjs'
const c = await loadCharacter(element, 'skeleton', { version: '0.1.0' })   // element: an empty <div> the module fills with a <canvas>
c.setPose({ knee_angle_l: 30, hip_flexion_l: 20 })   // degrees, cast joint names; unknown names throw; values outside rig.json ranges clamp and are reported by c.clamped
c.play('walk'); c.pause(); c.reset()                  // clips from clips/<name>.json; paused at first under prefers-reduced-motion
c.view('left_knee')                                   // frame a body-map region listed in the character's regions; any other region throws
c.on('select', (body) => {})                          // a click or tap on a bone: its body name (tibia_l) and region
c.dispose()
```

Rules it must meet, each with a test (cl-1.google.dev SPEC-1 to SPEC-6, Site__Agent__Dev 13411a2):

1. **Trust:** reads the page's own `/cast/cast.json` (same origin) and only the files it lists for that character and version; fetches each from the published URL (`https://skeleton.health.sovereignweb.site/cast/...`) with `credentials: 'omit'` and `redirect: 'error'`, computes sha256 with `crypto.subtle` and rejects any mismatch **before** parsing; then parses from the verified bytes only. A test with a fake fetch covers good bytes, tampered bytes, a network error and a 404, and asserts the parser is never called on failure (the lesson from Shoulder's viewer).
2. **No external references:** a glTF whose buffers or images use a URI (other than none, with everything embedded in the GLB) is rejected (test with a crafted GLB; cl-1.google.dev's CK-5 and its note on 148da3e).
3. **Rig:** `rig.json` gives, per body, its parent and joint centre (metres, cast frame), and per joint its coordinates in order, each with its axis (a unit vector in the parent's frame, already in the cast frame), range and sign (Rajagopal names). **The axes in `rig.json` are authoritative and applied exactly as given:** the module does no ISB or OpenSim conversion (Ankle's rig uses OpenSim's axes, Elbow's wrist Rajagopal's universal joint; each owner converts once, when building `rig.json`). Within a joint, coordinates apply in the order listed, each about the axis as moved by the ones before (hip: flexion, adduction, rotation; wrist: flexion, then deviation about the moved axis). Bodies compose in parent order. A rest pose captured from scanned bones is undone by orientation, not per axis: local rotation = q(values) · q(rest)⁻¹, never q(values − rest) (Elbow's EV-1 was exactly that bug). A test poses `knee_angle_l` positive and asserts the ankle goes posterior (−Z), as `tests/atlas-01-knee.test.mjs` does for Atlas 01.
4. **Mirroring:** for a character that lists one side only, the other side is its reflection in the sagittal plane: positions map (x, y, z) to (−x, y, z), and because a rotation axis is an axial vector, a rotation by θ about (aₓ, a_y, a_z) maps to a rotation by θ about (aₓ, −a_y, −a_z) (not (−aₓ, a_y, a_z)). `setPose` on the other side's names (swap `_l` and `_r`) applies that mapped rotation. A test poses `knee_angle_r` positive on a left-only character and asserts the right ankle goes posterior.
5. **Reader:** the restricted GLB reader checks the header, both chunk lengths and every accessor's bounds against the buffer, and fails closed on anything unexpected; each release is run through the Khronos glTF validator before it is pinned.
6. **Page rules:** no `innerHTML`, no `eval` or `new Function`, no storage, no cookies, no network except the verified fetches; works under the family CSP with `connect-src 'self' https://skeleton.health.sovereignweb.site`; theme from `prefers-color-scheme` and `data-theme` through CSS custom properties in `character.css`; keyboard focusable canvas with a text label naming the character and its pose.
7. **Region data:** the module reads or writes none; a site's own Drive code handles `health-region-<id>.json`.

Reference behaviour: cg-1.health.skeleton's Health Studio walking reveal (docs on dev from PR #10): one motion phase shared by surface and skeleton, the camera following a point on the left foot; with its known limits (the surface can intersect bones; the foot is not held to the ground).

Information, not medical advice. Each character is one adult reference anatomy; it cannot establish an individual's injury, cause or compensation.
