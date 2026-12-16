// Skeleton's own menu under the health family bar is its entry's "menu" in site/family/family.json (from Site__Health,
// hub PR #4 at 924e835), built into each page header by tools/build_local.py. cg-1.health.skeleton PR #17, ported.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const family = JSON.parse(readFileSync('site/family/family.json', 'utf8'))
const menu = family.sites.find((s) => s.id === 'skeleton').menu

test('the family file gives Skeleton a menu of same-site links that exist', () => {
  assert.ok(menu && menu.links.length >= 2)
  for (const [title, url] of menu.links) {
    assert.match(url, /^\/[a-z0-9/-]*$/, title)
    assert.ok(existsSync(join('site', url, 'index.html')), url)
  }
})

const pages = []
const walk = (d) => { for (const x of readdirSync(d, { withFileTypes: true })) { const p = join(d, x.name); if (x.isDirectory()) { if (x.name !== 'vendor') walk(p) } else if (x.name.endsWith('.html')) pages.push(p) } }
walk('site')
for (const p of pages) {
  const s = readFileSync(p, 'utf8')
  if (!s.includes('data-health-family')) continue
  const header = s.match(/<header class="top(?: guide-head)?">[\s\S]*?<\/header>/)
  if (!header) {
    test(`${p}: the strip under the family bar is family.json's menu, in order`, () => {
      const strip = s.match(/data-health-family><\/nav>\n<nav class="local-strip" aria-label="This site"><a class="name" href="\/">Skeleton<\/a>([\s\S]*?)<\/nav>/)
      assert.ok(strip, 'no local strip right after the family bar')
      const links = [...strip[1].matchAll(/<a href="([^"]+)"(?: aria-current="page")?>([^<]+)<\/a>/g)].map((m) => [m[2], m[1]])
      assert.deepEqual(links, menu.links)
      assert.ok(s.includes('<link rel="stylesheet" href="/assets/local-nav.css">'))
    })
    continue
  }
  test(`${p}: the header menu is family.json's, in order, with the stylesheet`, () => {
    const nav = header[0].match(/<nav class="own local-links" aria-label="This site">([\s\S]*?)<\/nav>/)
    assert.ok(nav, 'no local menu')
    const links = [...nav[1].matchAll(/<a href="([^"]+)"(?: aria-current="page")?>([^<]+)<\/a>/g)].map((m) => [m[2], m[1]])
    assert.deepEqual(links, menu.links)
    assert.ok(s.includes('<link rel="stylesheet" href="/assets/local-nav.css">'))
  })
}
