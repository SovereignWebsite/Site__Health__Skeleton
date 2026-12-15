// The cast registry (docs/cast.md): shape, owners, OpenSim-style joint names, body-map regions, region data never in a repository.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const cast = JSON.parse(readFileSync('site/cast/cast.json', 'utf8'))
// The family's body-map ids: Site__Template__Health-Check site/api/v0/v0.9/data/body-map.json at 181f636.
const REGIONS = new Set(['head', 'brain', 'neck', 'left_shoulder', 'right_shoulder', 'chest', 'heart', 'lungs', 'stomach', 'liver', 'kidneys', 'upper_back', 'lower_back', 'left_arm', 'right_arm', 'left_elbow', 'right_elbow', 'left_wrist_hand', 'right_wrist_hand', 'left_hip', 'right_hip', 'left_knee', 'right_knee', 'left_ankle_foot', 'right_ankle_foot'])
const CAST = ['digital-me', 'skeleton', 'spine', 'ankle', 'elbow', 'shoulder', 'knee']
const STATUS = new Set(['planned', 'draft', 'released'])

test('schema and the seven characters, once each', () => {
  assert.equal(cast.schema, 'cast/1')
  assert.deepEqual(cast.characters.map((c) => c.id), CAST)
})
for (const c of cast.characters) {
  test(`${c.id}: owner, status, regions, joints, region data`, () => {
    assert.ok(c.name && c.owner && c.owner.agent, 'name and owner')
    assert.ok(STATUS.has(c.status), 'status')
    assert.ok(Array.isArray(c.regions) && c.regions.length > 0, 'regions')
    for (const r of c.regions) assert.ok(REGIONS.has(r), `unknown region ${r}`)
    assert.equal(new Set(c.joints).size, c.joints.length, 'joints unique')
    for (const j of c.joints) assert.match(j, /^[A-Za-z0-9]+(_[A-Za-z0-9]+)*$/, `joint name ${j}`)
    assert.match(c.region_data.where, /the person's own Google Drive/)
    if (c.status === 'released') {
      assert.ok(c.release && c.release.version && c.vault, 'a release names its version and vault')
      for (const f of c.release.files) assert.match(f.sha256, /^[0-9a-f]{64}$/)
      assert.ok(c.model.licence, 'a release names its licence')
    }
  })
}
test('every lower-limb and arm joint name has a side', () => {
  for (const c of cast.characters) for (const j of c.joints)
    if (/^(hip|knee|ankle|subtalar|mtp|arm|elbow|pro|wrist)_/.test(j)) assert.match(j, /_[lr]$/, j)
})
