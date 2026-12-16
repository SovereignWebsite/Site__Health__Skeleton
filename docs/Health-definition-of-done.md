# Sovereign Health release checklist

16 December 2026. For the Claude Health Conductor and each site keeper.

Use this alongside the presentation **Sovereign Health, guided tour and definition of done**. The linked commits define the design references. They do not establish deployment status. Start from the latest reviewed code, preserve keeper fixes and capture the actual release separately.

## How to run the review

1. Open each site directly with a fresh browser profile. Use fictional examples. Where persistence needs testing, use a dedicated authorised test account with fictional data.
2. Compare the homepage with its reference in both Field Guide and Motion Lab at 1360 × 900 and 390 × 844 CSS pixels. Attach four captures per site. Also exercise a real touch device and keyboard navigation.
3. Complete each site test and both cross-site journeys. Record observed behaviour, a reviewer and links to evidence. An unavailable dependency is Blocked. A mismatch is Fail. Record Pass only after a successful public retest.
4. Keep this checklist independent of sign-in, Drive and vault credentials. Exclude personal records, keys and tokens from screenshots, logs, URLs and public evidence.

## Family design

- Use the pulse symbol for Sovereign Health and the correct site icon with the orange point. Retain the full family menu, consistent order and active site indicator on every site. The local navigation gives the site name, its own destinations and a visible For clinics route to the Platform clinician section.
- Use the warm paper, dark green text and italic accent of Field Guide or the navy background, pale type and bright controls of Motion Lab. Follow the device preference until the visitor chooses. Provide one accessible appearance control where interactive controls are allowed. Script-free pages must honour the device theme. Document any exception to manual theme switching.
- At desktop width, show the task on the left and the working model or example on the right. Keep the figure on an open stage. The first action and main subject should fit without a large empty gap. Place useful Field notes below and a source or credits link in the footer.
- At phone width, stack the content. Avoid page-wide sideways scroll, overlapping menus, obscured controls or cropped labels. Confirm focus visibility, readable contrast, descriptive text, named views and reduced motion. Preserve access when a model fails to load.
- Use the reference hero and task flow as the target. The acceptance text governs where a screenshot shows a transitional link, sample or local build version. Record deliberate differences and their approval.

## Ten site tests

### 1. Health hub

[Public site](https://health.sovereignweb.site/) · [Design reference](https://github.com/SovereignWebsite/Site__Health/tree/17a604f16cc93195ce8818fb465f1941944dc05b/site) · [Review PR](https://github.com/SovereignWebsite/Site__Health/pull/2)

- [ ] **Design.** The figure sits in an open ring. The headline and check-in action share the first desktop screen.
- [ ] **Exercise.** Rotate the figure. Select the left ankle on the model, then choose Ankle from the body region buttons.
- [ ] **Pass condition.** Both routes identify the same area and open Ankle. Reset restores the starting pose. The public figure shows no personal data.
- **Presenter note.** Ask the audience to find the ankle without signing in. Then use the keyboard to repeat the selection. Show how the family menu returns to Health.

### 2. Wellness

[Public site](https://wellness.health.sovereignweb.site/) · [Design reference](https://github.com/SovereignWebsite/Site__Health__Wellness/tree/5c12f03caab7ce6534d3e335937409b4b9da674a/site) · [Review PR](https://github.com/SovereignWebsite/Site__Health__Wellness/pull/2)

- [ ] **Design.** Keep the sleep example beside the check-up invitation and distinguish fictional visits from personal ones.
- [ ] **Exercise.** Try a fictional check-up. Record sleep and activity, then open a second visit to compare the answers.
- [ ] **Pass condition.** Each answer stays with its date. The history labels examples clearly. The full journey works on Wellness and preserves earlier records.
- **Presenter note.** The sleep bars illustrate the design. A link to the Hub can support the transition. Accept the completed move only after checking the full questionnaire and history on the Wellness domain.

### 3. Metrics

[Public site](https://metrics.health.sovereignweb.site/) · [Design reference](https://github.com/SovereignWebsite/Site__Health__Metrics/tree/467ad775829ceecfffbbc1d8b52e5c7158c3194a/site) · [Review PR](https://github.com/SovereignWebsite/Site__Health__Metrics/pull/2)

- [ ] **Design.** Keep the demo and Google sign-in choices distinct. The figure must never suggest it displays clinical findings.
- [ ] **Exercise.** Open the demo. Find a dated reading and a document, then switch from the list to the timeline.
- [ ] **Pass condition.** Both views show the same entries and dates. Opening the document finds the right file. The demo works without Google sign-in.
- **Presenter note.** Use a fictional reading and scan. For a separate authorised test account, confirm that saving, reopening and deleting a test item affect only that account.

### 4. Supplements

[Public site](https://supplements.health.sovereignweb.site/) · [Design reference](https://github.com/SovereignWebsite/Site__Health__Supplements/tree/b48a38bd4f088d45628a61a350062371de8bbed4/site) · [Review PR](https://github.com/SovereignWebsite/Site__Health__Supplements/pull/2)

- [ ] **Design.** Show the product catalogue and daily log as separate destinations. Keep example data clearly labelled.
- [ ] **Exercise.** Open an example product, check its ingredients and mark it as taken. Change the date and return to the original day.
- [ ] **Pass condition.** The entry appears on the intended day. Undoing it updates the log and totals. Product details stay separate from personal entries.
- **Presenter note.** Use a fictional product. Ask the audience to distinguish what the label says from what a person actually logged. Avoid dose recommendations.

### 5. Skeleton

[Public site](https://skeleton.health.sovereignweb.site/) · [Design reference](https://github.com/SovereignWebsite/Site__Health__Skeleton/tree/373eea197842fab5fad9a9513a10771d561d335b/site) · [Review PR](https://github.com/SovereignWebsite/Site__Health__Skeleton/pull/14)

- [ ] **Design.** The viewer loads inside the page without an opaque box. Name the model and credit the motion and geometry.
- [ ] **Exercise.** Play Reveal. Pause as the surface fades, select Spine and highlight L4. Scrub the stride, then switch to Ankle.
- [ ] **Pass condition.** The viewer highlights the selected vertebra and keeps it visible while scrubbing. The ankle view follows the foot. Pause and reset work.
- **Presenter note.** Explain that a captured walk drives a reference skeleton. The model shares rotation across the lumbar levels by assumption. These are not measured movements of a particular spine.

### 6. Ankle

[Public site](https://ankle.health.sovereignweb.site/) · [Design reference](https://github.com/SovereignWebsite/Site__Health__Ankle/tree/7d38d0685db4e8c5136d088d26efb3c16704cb57/site) · [Review PR](https://github.com/SovereignWebsite/Site__Health__Ankle/pull/2)

- [ ] **Design.** Use the open model stage, two labelled angle controls and an explanation of the reference pose.
- [ ] **Exercise.** Choose Side and bend the foot. Reset, then tilt the sole with the second slider. Pick the blue talus.
- [ ] **Pass condition.** The sliders move different groups of bones. Reset restores both values, and the picked bone has a text label. The squat link opens Simulation.
- **Presenter note.** Keep the shin in view. Ask which bones move with the talus and which move below it. The pivot is an estimate fitted to reference geometry.

### 7. Simulation

[Public site](https://simulation.health.sovereignweb.site/) · [Design reference](https://github.com/SovereignWebsite/Site__Health__Simulation/tree/9fcaa4b0a9bfb9f694a416cce5f4ab456aeb6668/site) · [Review PR](https://github.com/SovereignWebsite/Site__Health__Simulation/pull/3)

- [ ] **Design.** Keep diagrams aligned and both captions readable. Expose the assumptions and source run.
- [ ] **Exercise.** Keep squat depth fixed and reduce the ankle limit. Compare the right pose with the reference on the left.
- [ ] **Pass condition.** The reference stays fixed. The other pose and its values follow the published calculation. Visitors can inspect the assumptions and open the study.
- **Presenter note.** Ask what changed in the model. The comparison does not establish the cause of pain or predict the way a person will compensate while walking.

### 8. Shoulder

[Public site](https://shoulder.health.sovereignweb.site/) · [Design reference](https://github.com/SovereignWebsite/Site__Health__Shoulder/tree/934e1af78953e46b172f63ff54d0aaa6c904ca14/site) · [Review PR](https://github.com/SovereignWebsite/Site__Health__Shoulder/pull/2)

- [ ] **Design.** Keep the shoulder blade and arm legible in both themes. State that the shoulder blade remains fixed.
- [ ] **Exercise.** Find the socket on the shoulder blade. Open the viewer, move the upper arm in one direction and reset it.
- [ ] **Pass condition.** The viewer checks the shared humerus before loading it. Reset returns to the stated zero pose. A failed check leaves a readable explanation.
- **Presenter note.** Show the difference between the local bones and the shared upper arm. Require the keeper to document the zero pose and verify the pivot before making any model alignment claim.

### 9. Elbow

[Public site](https://elbow.health.sovereignweb.site/) · [Design reference](https://github.com/SovereignWebsite/Site__Health__Elbow/tree/2497d7797b7a5f9692bcbb98f0dcaff85f7e74db/site) · [Review PR](https://github.com/SovereignWebsite/Site__Health__Elbow/pull/2)

- [ ] **Design.** Keep the model against the page background. Make muscle toggles and movement controls easy to find.
- [ ] **Exercise.** Choose Side. Turn the forearm, bend the wrist and show the lateral muscle group. Play the padel stroke.
- [ ] **Pass condition.** The bones follow the controls, and the muscle layer can be hidden again. The replay identifies the stroke as synthetic. Reset restores the starting view.
- **Presenter note.** Point to the radius and ulna, then switch muscle groups. Distinguish the designed stroke from a measured movement. The display cannot explain an injury.

### 10. Platform

[Public site](https://platform.health.sovereignweb.site/) · [Design reference](https://github.com/SovereignWebsite/Site__Health__Platform/tree/a0017c2208e10e2272ee1a40b98aefa4dc355e84/site) · [Review PR](https://github.com/SovereignWebsite/Site__Health__Platform/pull/2)

- [ ] **Design.** Keep the MVP notice visible. Distinguish the example site from the commercial offer.
- [ ] **Exercise.** Follow For clinics from Ankle. Open the template, explore My Knee Score and find the option to contact the team.
- [ ] **Pass condition.** A clinician can identify the template, who maintains it and how to enquire by email. The site explains what an Agile Cell does and what the clinic approves.
- **Presenter note.** An Agile Cell is a team of people and AI agents that adapts and maintains a site under agreed rules. Keep My Knee Score on Platform as an independent example.

## Journeys across sites

- [ ] Start with Digital Me. Select Ankle and follow the destination. Adjust a joint, open the H1 squat study and compare the two poses. Return to Ankle and use For clinics. Confirm Platform explains the template and the Agile Cell offer and provides the email route. A direct link to any site must work independently.
- [ ] Open Skeleton, play Reveal and scrub from Digital Me to the skeleton to the left ankle. Verify continuous motion, accessible pause and restart, L4 selection and the ability to return to a whole-body view. Record the sources, licence notices and model assumptions. Distinguish captured, retargeted and synthetic movements. Make no diagnostic claims.
- [ ] Confirm the Hub check-up entry reaches Wellness and history survives migration. Redirecting back to the Hub alone is an interim handoff. Test a fictional record before and after migration and verify the same IDs, dates and answers. Keep the public model separate from a signed-in record.

## Clinical template and data boundaries

- [ ] Demonstrate a sample practice changing a logo and a sleep question in English and Portuguese through JSON configuration. Preserve question IDs and historical records. Record the versioned configuration, Agile Cell responsibilities, agent permissions, clinical approver and rollback procedure. A working demonstration of configuration can be separate from the public email-only site.
- [ ] Confirm demos require no Google sign-in or personal files. Use authorised test data to verify save, reopen, correction and deletion on the intended Drive record. Check that another account cannot see it.
- [ ] Where Claude or ChatGPT access is offered through Drive or a vault, verify explicit user selection, a permitted read, denial outside the grant and denial of a fresh read after revocation. Document what happens to copies already shared. If unavailable, state the limitation and do not advertise the integration as live.

## Release decision

Check the repository tests, build, accessibility, HTML, links, shared family version, CSP, asset provenance, review and scan evidence. Match the signer to the declared agent. Confirm successful deployment, then check the public version.json, release commit and manifest against the served assets. Repeat the tour on the public pages. A merged change alone is insufficient.

| Site | Decision | Signed commit and public version | Deploy run and screenshot evidence | Reviewer and date | Gap, owner and retest |
|---|---|---|---|---|---|
| Hub | Unassessed | | | | |
| Wellness | Unassessed | | | | |
| Metrics | Unassessed | | | | |
| Supplements | Unassessed | | | | |
| Skeleton | Unassessed | | | | |
| Ankle | Unassessed | | | | |
| Simulation | Unassessed | | | | |
| Shoulder | Unassessed | | | | |
| Elbow | Unassessed | | | | |
| Platform | Unassessed | | | | |

**Conductor decision**  
Record Pass, Fail or Blocked, the reviewer, the date and evidence for the cross-site journeys. Only declare family completion after all ten sites and the shared journeys pass.

[Build brief](https://github.com/SovereignWebsite/Site__Agent__Conductor/blob/dev/site/factory/dinis-cruz/cl-1/health/memos/2026-12-15-chatgpt-build-brief.md)

