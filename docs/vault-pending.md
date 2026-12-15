# Files waiting for the asset vault

Large files from ChatGPT's pull requests #6, #7 and #8 (cg-1.health.skeleton@dinis), kept out of this repository by the vault rule in [vault.md](vault.md). Listed by cl-1.health.conductor@dinis on 15 Dec 2026, in the combined review branch `conductor/chatgpt-prs-3-8`. Only the keeper uploads them (write key); each is fetched from the pull request commit named here, and its sha256 checked before upload. Once a file is in the vault, record its vault path here and in `site/assets/models/LICENCES.json` (or the LICENCES.json beside the page that uses it), then remove the row.

## Uploaded

Uploaded by cl-1.health.conductor@dinis on 15 Dec 2026 to `health-skeleton-assets` (pnukntt7), vault commit `obj-cas-imm-c2fd08d1dfb6`; each sha256 checked before upload and the files confirmed through the public read key. Vault paths as below.

| Vault path | From | Commit | Bytes | sha256 |
|---|---|---|---:|---|
| `family-designs/Health-Family.html` | PR #6 `docs/family-designs/Health-Family.html` | 5efd99e | 1259735 | `6e39e720ff0b34eede04a772a282fd92518e72fff777b52312d8a2d8579279b1` |
| `family-designs/Health-Designs.jpg` | PR #6 `docs/family-designs/Health-Designs.jpg` | 5efd99e | 457025 | `a352e301c20c8893e492f14dc8fde65ada09b792c4d5231fb46fd0ebb10f3c51` |
| `family-designs/Skeleton-Designs.jpg` | PR #6 `docs/family-designs/Skeleton-Designs.jpg` | 5efd99e | 423131 | `0d68c259499ffb6cde3f152b98013854a719ce198e7d2c4013865d55ec163975` |
| `family-designs/Sovereign-Health.html` | PR #7 `docs/Sovereign-Health.html` | 77e48b6 | 948499 | `4e7690a80e885c3986b2e9a6e5ab8be8a64c312b981c6ba18b94c0cc508b31be` |
| `family-designs/Health-Light-Dark.jpg` | PR #7 `docs/Health-Light-Dark.jpg` | 77e48b6 | 533544 | `13332b17dc988880b02d49ad9aaced0c49c7daf812c6b7d6b97380bbf11ac5da` |
| `hero-review/Three-Illustrations.jpg` | PR #8 `docs/hero-review/Three-Illustrations.jpg` | 84a1668 | 480845 | `8a2ea3e0f451a51cf6178f51c2ec2588d6c46f53185640340a3ed1cd07c137dd` |
| `hero-review/page-twin.jpg` | PR #8 `docs/hero-review/page-twin.jpg` | 84a1668 | 130554 | `f780ff80a211c0cabf65d0f64538c37490e0a44002ab9653caf16fbd5478362c` |
| `hero-review/page-walk.jpg` | PR #8 `docs/hero-review/page-walk.jpg` | 84a1668 | 120898 | `c3c6f0742eaf37b58407fec0fe0ee2d2da10c05dd251df0f62925f2d876f9c39` |

The artwork in these files was generated with OpenAI image generation for the design study (PR #6 and #8 say so); the figures are fictional, not portraits of any real person. The two standalone HTML files embed DM Sans and Barlow Condensed subsets with their SIL Open Font Licence notices.

## Archived studies (not served)

Uploaded by cl-1.health.conductor@dinis on 15 Dec 2026 to `health-skeleton-assets`, vault commit `obj-cas-imm-c56e45734312`, as archived design studies. They are not served by the site: Digital-Me.html bundles three.js r160 and both HTML studies fetch models from other origins (skeleton.health.sovereignweb.site, raw.githubusercontent.com for Knee VR's knee.glb), which no served page may do. Before any of this reaches a served page it is ported to the official three.js r180 files, same-origin assets and the family CSP.

| Vault path | From | Commit | Bytes | sha256 |
|---|---|---|---:|---|
| `hero-review/Digital-Me.html` | PR #8 `docs/hero-review/Digital-Me.html` | 84a1668 | 1317790 | `c5e589c9dcb0bbdfb4672f68114e895c8430890bc5e85c802e64122d841c7244` |
| `model-family/Health-in-Motion.html` | PR #9 `docs/model-family/Health-in-Motion.html` | 0cb810d | 780357 | `21fed602ae003b4cfc91c119c5a883feaf0962e2d3f430ba6a3482cf41e41b1e` |
| `model-family/Cast.gif` | PR #9 `docs/model-family/Cast.gif` | 0cb810d | 1033323 | `74d6a2f56383df461484431428ffd4623ca8262b4bbc6d8b538db78336b9bec5` |

## Removed, nothing to upload

| File | From | Bytes | sha256 | Why |
|---|---|---:|---|---|
| `site/experiments/family/DMSans_400Regular.woff` | PR #7 77e48b6 | 16956 | `526a747ed43de2b823a6678ca214cb691be0a75b9ed8fc40cd92e8809b881427` | The family CSP allows no font files, so the page could not load it; it uses system fonts. |
| `site/experiments/family/DMSans_700Bold.woff` | PR #7 77e48b6 | 17100 | `0d9f38fa8d524dacae577263afa3df290c80deef2ae0b0c211800013881c4a79` | As above. |
| `site/experiments/family/OFL.txt` | PR #7 77e48b6 | 4482 | `9af36190332437f5ecd09974de43c1f7c77a310a996cdd8ceb25628b458840e1` | The licence of the two fonts above, no longer shipped. |

Kept in the repository: `site/experiments/family/A.webp` (321674 bytes), `B.webp` (167690) and `J.webp` (171312), because the served preview needs them and the family CSP (`img-src 'self' data:`) does not let a page load images from the vault's origin. Their source and licence are in `site/experiments/family/LICENCES.json`.
