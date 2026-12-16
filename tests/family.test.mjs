// The health family files are byte-for-byte copies of Site__Health site/family/: family.json at 924e835 (each site's menu, hub PR #4),
// health-family.css at 7c73a03 (bar-focus; cl-8.security 6c04a82).
// family.json, health-family.mjs and the fonts are unchanged since 3b60e77 (cl-1.health.conductor's roll-out).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const PINS = {
  'family.json': '85464596b2071920eb3ea8962386caaa471eb24322b1c1dd8c5cb764e01871a7',
  'health-family.css': '74939987f5257e38b41e9545583fa2ba53df7ce7ca0682db7cf6fbea22ba29c6',
  'health-family.mjs': '282ad6929e2d03b08c6cc59c3ca73f3754983c30538f86d41ccc05c3f06b8fea',
  'fonts/DMSans_400Regular.woff': '526a747ed43de2b823a6678ca214cb691be0a75b9ed8fc40cd92e8809b881427',
  'fonts/DMSans_700Bold.woff': '0d9f38fa8d524dacae577263afa3df290c80deef2ae0b0c211800013881c4a79',
  'fonts/OFL.txt': '9af36190332437f5ecd09974de43c1f7c77a310a996cdd8ceb25628b458840e1',
}
for (const [f, h] of Object.entries(PINS)) {
  test(`family/${f} matches its pin`, () => {
    assert.equal(createHash('sha256').update(readFileSync('site/family/' + f)).digest('hex'), h)
  })
}
test('the home page lists every site in family.json', () => {
  const fam = JSON.parse(readFileSync('site/family/family.json', 'utf8'))
  const home = readFileSync('site/index.html', 'utf8')
  for (const s of fam.sites) assert.ok(home.includes(`>${s.name}</a>`) || home.includes(`${s.name} (coming soon)`), s.id)
})
