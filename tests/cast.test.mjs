// The cast registry (docs/cast.md): shape, owners, OpenSim-style joint names, body-map regions, region data never in a repository.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const cast = JSON.parse(readFileSync('site/cast/cast.json', 'utf8'))
// The family's body-map ids: Site__Template__Health-Check site/api/v0/v0.9/data/body-map.json at 181f636.
const REGIONS = new Set(['head', 'brain', 'neck', 'left_shoulder', 'right_shoulder', 'chest', 'heart', 'lungs', 'stomach', 'liver', 'kidneys', 'upper_back', 'lower_back', 'left_arm', 'right_arm', 'left_elbow', 'right_elbow', 'left_wrist_hand', 'right_wrist_hand', 'left_hip', 'right_hip', 'left_knee', 'right_knee', 'left_ankle_foot', 'right_ankle_foot'])
const CAST = ['digital-me', 'skeleton', 'spine', 'ankle', 'elbow', 'shoulder', 'knee']
const STATUS = new Set(['planned', 'draft', 'released'])
// cast/1 entry keys (docs/cast.md): required ones always present (null where unstated), optional ones only those listed.
const REQUIRED = ['id', 'name', 'role', 'owner', 'repository', 'site', 'vault', 'release', 'model', 'joints', 'regions', 'region_data', 'status']
const OPTIONAL = new Set(['live', 'view_of', 'draft', 'bodies', 'joint', 'shared', 'open', 'note'])
const MODEL = new Set(['source', 'licence', 'attribution', 'record', 'rig_names', 'note', 'open'])
const FRAME = { units: 'metres', up: '+Y', anterior: '+Z', left: '+X (anatomical left)', angles: 'degrees' }
// Allowed joint names: the coordinates of Rajagopal2016.osim (cl-1.google.dev CA-2 checked them), plus this cast's declared per-level lumbar set.
const sided = ['hip_flexion', 'hip_adduction', 'hip_rotation', 'knee_angle', 'ankle_angle', 'subtalar_angle', 'mtp_angle', 'arm_flex', 'arm_add', 'arm_rot', 'elbow_flex', 'pro_sup', 'wrist_flex', 'wrist_dev']
const JOINTS = new Set(['pelvis_tilt', 'pelvis_list', 'pelvis_rotation', 'pelvis_tx', 'pelvis_ty', 'pelvis_tz', 'lumbar_extension', 'lumbar_bending', 'lumbar_rotation',
  ...sided.flatMap((j) => [j + '_r', j + '_l']),
  ...['L1_L2', 'L2_L3', 'L3_L4', 'L4_L5', 'L5_S1'].flatMap((l) => ['flexion', 'bending', 'rotation'].map((m) => `${l}_${m}`))])

test('the frame is pinned', () => {
  for (const [k, v] of Object.entries(FRAME)) assert.equal(cast.frame[k], v, `frame.${k}`)
  assert.match(cast.frame.opensim, /cast \(x, y, z\) = OpenSim ground \(-z, y, x\)/)
})
test('schema and the seven characters, once each', () => {
  assert.equal(cast.schema, 'cast/1')
  assert.deepEqual(cast.characters.map((c) => c.id), CAST)
})
for (const c of cast.characters) {
  test(`${c.id}: owner, status, regions, joints, region data`, () => {
    for (const k of REQUIRED) assert.ok(k in c, `missing ${k}`)
    for (const k of Object.keys(c)) assert.ok(REQUIRED.includes(k) || OPTIONAL.has(k), `unknown key ${k}`)
    for (const k of Object.keys(c.model)) assert.ok(MODEL.has(k), `unknown model key ${k}`)
    assert.ok('source' in c.model && 'licence' in c.model, 'model source and licence')
    assert.ok(c.name && c.owner && c.owner.agent, 'name and owner')
    assert.ok(STATUS.has(c.status), 'status')
    assert.ok(Array.isArray(c.regions) && c.regions.length > 0, 'regions')
    for (const r of c.regions) assert.ok(REGIONS.has(r), `unknown region ${r}`)
    assert.equal(new Set(c.joints).size, c.joints.length, 'joints unique')
    for (const j of c.joints) assert.ok(JOINTS.has(j), `joint name not allowed: ${j}`)
    assert.match(c.region_data.where, /the person's own Google Drive/)
    if (c.status === 'released') {
      assert.ok(c.release && c.release.version && c.vault, 'a release names its version and vault')
      for (const f of c.release.files) assert.match(f.sha256, /^[0-9a-f]{64}$/)
      assert.ok(c.model.licence, 'a release names its licence')
    }
  })
}
test('a one-sided character lists one side only (the other is mirrored)', () => {
  for (const c of cast.characters) {
    if (['skeleton', 'spine', 'digital-me'].includes(c.id)) continue
    const sides = new Set(c.joints.map((j) => j.slice(-2)).filter((x) => x === '_l' || x === '_r'))
    assert.ok(sides.size <= 1, `${c.id} lists both sides: publish both as a whole-body character or one side only`)
  }
})
test('every lower-limb and arm joint name has a side', () => {
  for (const c of cast.characters) for (const j of c.joints)
    if (/^(hip|knee|ankle|subtalar|mtp|arm|elbow|pro|wrist)_/.test(j)) assert.match(j, /_[lr]$/, j)
})

test('every shared part served here matches its pinned sha256 and size', () => {
  for (const part of cast.parts) {
    assert.match(part.url, /^https:\/\/skeleton\.health\.sovereignweb\.site\/cast\/parts\//)
    const dir = 'site' + new URL(part.url).pathname
    for (const f of part.files) {
      const b = readFileSync(dir + f.name)
      assert.equal(createHash('sha256').update(b).digest('hex'), f.sha256, f.name)
      assert.equal(b.length, f.bytes, f.name)
    }
    assert.ok(part.licence && part.attribution, 'licence and attribution')
    for (const u of part.used_by) assert.ok(cast.characters.some((c) => c.id === u), u)
  }
})

test('every released character served here matches its pinned sha256 and size', () => {
  for (const c of cast.characters.filter((x) => x.status === 'released')) {
    assert.match(c.release.url, /^https:\/\/skeleton\.health\.sovereignweb\.site\/cast\/characters\//)
    const dir = 'site' + new URL(c.release.url).pathname
    for (const f of c.release.files) {
      const b = readFileSync(dir + f.name)
      assert.equal(createHash('sha256').update(b).digest('hex'), f.sha256, `${c.id} ${f.name}`)
      assert.equal(b.length, f.bytes, `${c.id} ${f.name}`)
    }
    const total = c.release.files.reduce((n, f) => n + f.bytes, 0)
    assert.ok(total < 2 * 1024 * 1024, `${c.id} release is ${total} bytes; the limit in git is 2 MB per character`)
  }
})
test('a released GLB is one embedded buffer with no external URIs', () => {
  for (const c of cast.characters.filter((x) => x.status === 'released')) {
    const f = c.release.files.find((x) => x.name.endsWith('.glb'))
    if (!f) continue
    const b = readFileSync('site' + new URL(c.release.url).pathname + f.name)
    assert.equal(b.readUInt32LE(0), 0x46546c67, 'glTF magic')
    assert.equal(b.readUInt32LE(8), b.length, 'header length')
    const jl = b.readUInt32LE(12)
    const doc = JSON.parse(b.subarray(20, 20 + jl).toString('utf8'))
    assert.equal(doc.buffers.length, 1)
    for (const x of [...doc.buffers, ...(doc.images || [])]) assert.ok(!('uri' in x), 'external URI')
  }
})
