// Visit counting (sg-obs): the client is v1.4.1 byte for byte, the config is Skeleton's, every page loads both, and the
// policy page says what is counted. Dinis Cruz, 16 Dec 2026 ~03:12:57Z: "Go live as it is, it is fine since we are not
// capturing identifiable data and we will say it on our policy".
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import vm from 'node:vm'

const CLIENT_SHA256 = '00243a8e32c03a6f9e3c2264c35f39f547a69ee61a736a99fd7fe4a01d454223' // Site__Template__Observability client/v1.4.1/sg-obs.js (f393b7a)

test('the client is sg-obs v1.4.1, byte for byte', () => {
  const b = readFileSync('site/assets/obs/sg-obs.js')
  assert.equal(createHash('sha256').update(b).digest('hex'), CLIENT_SHA256)
})

test('the config is this site\'s, on, with no secret in it', () => {
  const src = readFileSync('site/assets/obs/config.js', 'utf8')
  const box = { window: {} }
  vm.runInNewContext(src, box)
  const c = box.window.SG_OBS_CONFIG
  assert.equal(c.enabled, true)
  assert.equal(c.site, 'skeleton.health.sovereignweb.site')
  assert.deepEqual([...c.hosts], ['skeleton.health.sovereignweb.site'])
  assert.equal(c.endpoint, 'https://dev.send.sgraph.ai')
  assert.equal(c.about_url, '/policy/#counting')
  assert.equal(c.visitor_days, 30)
  assert.match(c.recipient.encrypt, /^-----BEGIN PUBLIC KEY-----/)
  assert.ok(!/PRIVATE KEY|read_key|vault_key/i.test(src), 'a secret-shaped field')
})

const pages = []
const walk = (d) => { for (const x of readdirSync(d, { withFileTypes: true })) { const p = join(d, x.name); if (x.isDirectory()) { if (x.name !== 'vendor') walk(p) } else if (x.name.endsWith('.html')) pages.push(p) } }
walk('site')
for (const p of pages) {
  test(`${p}: loads the config, then the client`, () => {
    const s = readFileSync(p, 'utf8')
    const a = s.indexOf('<script defer src="/assets/obs/config.js"></script>')
    const b = s.indexOf('<script defer src="/assets/obs/sg-obs.js"></script>')
    assert.ok(a > 0 && b > a, 'config.js before sg-obs.js')
  })
}

test('the policy page says what is counted and how to pause it', () => {
  const s = readFileSync('site/policy/index.html', 'utf8')
  assert.match(s, /id="counting"/)
  assert.match(s, /random visitor code/)
  assert.match(s, /no name, email address, answer or rating/)
  assert.match(s, /data-sg-obs-switch/)
  assert.match(s, /Do Not Track or Global Privacy Control/)
})

// From Site__Health__Shoulder tests/obs.test.mjs at 0221e6f (cl-8.programme.dev's SH-R1, passed on by cl-8.health.conductor).
test('the policy names every query key sg-obs reads', () => {
  const js = readFileSync('site/assets/obs/sg-obs.js', 'utf8')
  const keys = [...js.matchAll(/q\.get\('([a-z_]+)'\)/g)].map((m) => m[1])
  assert.ok(keys.length >= 3)
  const p = readFileSync('site/policy/index.html', 'utf8')
  for (const k of keys) assert.ok(p.includes(k === 'via' ? '<code>?via=</code>' : `<code>${k}</code>`), k)
})
