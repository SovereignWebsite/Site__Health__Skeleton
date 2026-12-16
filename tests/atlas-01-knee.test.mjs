// Atlas 01: positive knee flexion moves the lower leg posterior (-Z), never anterior (Dinis's bug report, 15 Dec 2026 ~23:25Z).
// Frame: +Y up, +Z anterior, +X anatomical left. Uses atlas.js's own rotate() and pose lines with the official three.js r180.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from '../site/assets/vendor/three/0.180.0/three.module.min.js'

const src = readFileSync('site/experiments/atlas-01/atlas.js', 'utf8')
const rotateSrc = src.match(/function rotate\(point,angle,z=false\)\{[\s\S]*?\n\}/)[0]
const shinSrc = src.match(/const shin=(rotate\([^\n]*\))\n/)[1]
const patellaSrc = src.match(/if\(n==='left patella'\)m\.matrix\.copy\((rotate\([^\n]*\))\)\n/)[1]
const make = (expr) => new Function('T', 'knee', `const M=T.Matrix4, V=T.Vector3\n${rotateSrc}\nreturn ${expr}`)

for (const [name, expr] of [['shin', shinSrc], ['patella', patellaSrc]]) {
  test(`${name}: positive knee flexion sends a point below the knee posterior`, () => {
    const centre = new T.Vector3(0.081, 0.371, 0.079)
    const below = centre.clone().add(new T.Vector3(0, -0.3, 0))
    for (const knee of [10, 45, 90]) {
      const p = below.clone().applyMatrix4(make(expr)(T, knee))
      assert.ok(p.z < centre.z, `${name} at ${knee} degrees moved anterior (z ${p.z.toFixed(3)})`)
      assert.ok(p.y < centre.y, `${name} at ${knee} degrees moved above the knee`)
    }
  })
}
