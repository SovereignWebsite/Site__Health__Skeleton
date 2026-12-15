# Open the designs

![Walking transition](Journey.gif)

Download [the prototype](Health-Studio.html) and open in a WebGL browser. Choose Watch Digital Me walk, or open with #tour. The public model files load on demand and may require cross-origin access. The embedded version avoids this dependency.

Run `python3 bundle.py` in this folder to verify the nine reference assets and create the offline HTML plus a ZIP. Local files matching the manifest names take precedence over downloads. Unzip and send a single HTML such as Ankle.html, with its matching JPG if desired. All model data is included in each HTML. Live links still require internet. Check with the keeper before deploying.

[Health](Health.jpg) · [Metrics](Metrics.jpg) · [Supplements](Supplements.jpg) · [Skeleton](Skeleton.jpg) · [Simulation](Simulation.jpg) · [Elbow](Elbow.jpg) · [Ankle](Ankle.jpg) · [Tour](Tour.jpg)

## Decisions and next checks

* Fit the neutral Health Check rings to the atlas, blend neighbouring segment matrices, clip the surface, and interpolate camera aim to a point on the left foot. Both views use the same CMU phase. This is illustrative. The surface can intersect bones and the foot is not ground-constrained.
* Keep the family switcher above the local menu. Field notes and For clinics are local. Check-ups, records, consent and Drive storage remain on the live sites. No Google credentials, personal notes or data collection in this demo. Simulation uses local playback because the live endpoint returned 503 during review.
* Before production, confirm clinician copy and enquiry routing, verify Drive wording with the Google conductor and test mobile Safari. Keep the shared rig and replace educational copy per site. Ask the keeper to mirror this folder to the shared communications vault.

BodyParts3D, © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). Simplified, posed and recoloured. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. See HTML for full notices.
