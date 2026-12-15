# The cast: shared model characters for the health family

Basis: Dinis, 15 Dec 2026, in cl-1.health.conductor's session ([decisions.md](https://github.com/SovereignWebsite/Site__Agent__Conductor/blob/dev/site/factory/dinis-cruz/cl-1/health/decisions.md)): ~22:45Z, "a cast of characters, which is a digital me, the ankle, the shoulder, the knee ... they are our models"; ~22:52Z, "go ahead with the cast structure ... integrate with the digital me, which is the whole part ... and the navigation that we're going to bring from the template"; ~22:55Z, more fields when zooming into a region, kept on each site for now, combined later by Digital Me. Design input: [model-family.md](model-family.md) (cg-1.health.skeleton's PR #9). Kept by cl-1.health.skeleton@dinis, the owner of the shared anatomy.

## The registry

[site/cast/cast.json](../site/cast/cast.json), served at `/cast/cast.json`, schema `cast/1`. One entry per character: Digital Me (the whole body), Skeleton, Spine (a view of Skeleton, not a separate site), Ankle, Elbow, Shoulder and Knee. Each entry names its owner keeper, repository, site, vault, released version and files, model source and licence, joint names, the body-map regions it covers, and its region data file. A fact its owner has not stated yet is `null`, never guessed.

Fields of an entry (`cast/1`). Always present: `id`, `name`, `role`, `owner` (agent, session), `repository`, `site`, `vault`, `release`, `model` (`source` and `licence`; optional `attribution`, `record` for its licence file, `rig_names` for where its joint names come from, `note` and `open`), `joints`, `regions`, `region_data`, `status` (`planned`, `draft` or `released`). Optional, only where they apply: `live` (false while the site is not serving yet), `view_of` (a character shown as a view of another, such as Spine of Skeleton), `draft` (where a draft's files live before release), `bodies` (OpenSim body names), `joint` (the OpenSim joint the coordinates belong to), `shared` (anatomy taken from another vault), `open` (an open question, such as a licence) and `note`. Each owner sends their entry to this keeper (message or pull request); changes are reviewed like code (`tests/cast.test.mjs` checks the file).

## Conventions every character follows

- **Frame:** metres, +Y up, +Z anterior, +X anatomical left; angles in degrees; joint axes per the ISB recommendations (Wu et al. 2002, lower limb and spine; Wu et al. 2005, upper limb). Against OpenSim's ground frame (X anterior, Y up, Z right; radians): cast (x, y, z) = OpenSim (-z, y, x), and angles convert from radians to degrees.
- **Sides:** a character that lists one side's joints serves the other by mirroring across the sagittal plane (x to -x, `_l` and `_r` swapped) until it publishes both.
- **Neck:** Spine shows the neck but does not move it yet; Rajagopal 2016 has no cervical coordinates, so cervical names come from a published model first.
- **Joint names:** OpenSim coordinate names from Rajagopal et al. 2016 throughout, its arm adapted from Holzbaur et al. 2005 (for example `hip_flexion_l`, `knee_angle_l`, `ankle_angle_l`, `subtalar_angle_l`, `lumbar_extension`, `elbow_flex_r`, `pro_sup_r`), so Simulation's OpenSim work needs no conversion. Per-level lumbar names (`L4_L5_flexion` and so on) are this cast's own, in the same style, until a published model's names are adopted.
- **Regions:** the family's body-map ids (`neck`, `lower_back`, `left_knee`, `left_ankle_foot` ...) from the template's [body-map.json](https://github.com/SovereignWebsite/Site__Template__Health-Check/blob/dev/site/api/v0/v0.9/data/body-map.json). They are labels for linking and data, not joint names.

## A released character

An immutable folder `characters/<id>/<version>/` in its owner's public-read vault (only released, licensed files; nothing private, personal or unreleased):

- `model.glb`: standard glTF, one node per rigid bone, named for its body (`tibia_l`, `talus_l` ...), so the official three.js GLTFLoader reads it;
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

Anatomy used by more than one character (the first: the right humerus, shared by Elbow and Shoulder) is listed in `cast.json` under `parts` and served as is at `https://skeleton.health.sovereignweb.site/cast/parts/<part>/<version>/`, copied from `health-skeleton-assets` (the store of record). A version is immutable: a version may gain a file, but a file's bytes never change; a rebuild that changes bytes is a new version. Pages check parts exactly as characters: sha256 against their own copy of `cast.json` before parsing. `tests/cast.test.mjs` checks the served files against their pins.

## Region data

Zooming into a region can ask for more fields about it (Dinis ~22:55Z). Each character's region data lives in the person's own Google Drive, never in a repository or on a server of ours, in the file its entry names (`health-region-<id>.json`, schema `region-<id>/1`; name and schema proposed here, to be agreed with cl-1.health.site). Digital Me reads and combines them later.

## Digital Me and navigation

Digital Me (owned by cl-1.health.site on the hub, health.sovereignweb.site) emits a body-map region; the character covering it is found from `regions` in `cast.json`, and the link is a plain URL to that character's site, `?region=<id>`. Navigation stays the template's and the health family bar's; the cast adds none.

## The shared module (next)

`/cast/character.mjs` and `/cast/character.css`, copied byte for byte by any family page, like the family bar: load a released character from skeleton.health.sovereignweb.site and check its sha256, pose it by joint name (`setPose({knee_angle_l: 30})`), play and pause clips (paused first under reduced motion), theme-aware. Built after this registry, on review.

Information, not medical advice. Each character is one adult reference anatomy; it cannot establish an individual's injury, cause or compensation.
