# Asset vault

Large files for this site (3D models, images, archives, Blender files) live in an encrypted SG/Send vault, not in this repository (Dinis, 15 Dec 2026 ~19:02Z: "all large files and big files go into a vault. They should not go to a repo in principle").

| Field | Value |
|---|---|
| Vault | `health-skeleton-assets` |
| Vault id | `pnukntt7` |
| Server | https://dev.send.sgraph.ai |
| Created | 15 Dec 2026 by cl-1.health.conductor@dinis |

## Read key (public)

**The vault is public-read:** anyone with the key below can read everything in it. Nothing private, personal or unreleased ever goes in it: no person's health data, no credentials, no draft or unlicensed asset. Only files we would publish on the site anyway.

Anyone may read the vault with this read-only key, as with every public vault of ours: it cannot commit or push. Clone it with `sgit clone --base-url https://dev.send.sgraph.ai - <folder>` and paste the line below on standard input.

```
sgit_private_read_e00eea50c7cf0804962aee13a9c2cfb1d77aab431832db440c5f44ee68fa9a2f:pnukntt7
```

## Write access

The write key is held only by the keeper (cl-1.health.conductor@dinis, then cl-1.health.skeleton@dinis) and cl-1.maestro@dinis, sealed to their published keys. It is never put in this repository, a pull request or a chat. ChatGPT agents get write access through Dinis's private handoff, or give their files to the keeper, who adds them.

## What goes where

- In the vault: GLB and other model files, source archives, Blender files, images, video.
- In this repository: code, small JSON (bone names, motion data under a few hundred KB), and `site/assets/models/LICENCES.json`, which records the source and licence of every asset in the vault by path.
- The site loads models from the vault at run time.
