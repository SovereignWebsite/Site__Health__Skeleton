// The page's own styles (assets/guide.css) never restyle the shared health family bar (/family/, family.json):
// cg-1 PR #14 port, and cl-8.programme.dev FR-1 (a focus ring on the bar's links, low contrast on teal; Elbow's fix ed787ad).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync('site/assets/guide.css', 'utf8')
const rules = css.replace(/\/\*[\s\S]*?\*\//g, '')

test('guide.css has no rule on the family bar', () => {
  assert.ok(!/\.health-sites/.test(rules))
})

test('every focus ring in guide.css is scoped to the page header, main or the Sovereign Website menu', () => {
  for (const m of rules.matchAll(/([^{}]*):focus-visible[^{}]*\{/g)) {
    assert.match(m[1], /:is\(header\.guide-head,main,\.family-credit\)\s*$/, m[0].trim())
  }
})
