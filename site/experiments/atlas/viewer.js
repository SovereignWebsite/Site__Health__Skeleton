import * as T from '../../assets/vendor/three/0.180.0/three.module.min.js'
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector('canvas')
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 20)
const meshes = [],
  byKey = new Map(),
  hidden = new Set(),
  layers = {},
  ray = new T.Raycaster()
let renderer,
  view,
  selected,
  only,
  yaw,
  pitch,
  scale,
  target,
  playing = false,
  time = 0
const V = T.Vector3,
  M = T.Matrix4
const centre = (m) => m.geometry.boundingBox.getCenter(new V())
const modes = ['Whole body', 'Spine', 'Lumbar', 'Pelvis']
function button(parent, text, action) {
  const b = document.createElement('button')
  b.textContent = text
  b.onclick = action
  $(parent).append(b)
}
const HIDDEN_PARTS = new Set(['FJ2554', 'FJ2555'])
// Restricted reader for pack.py's single-buffer, tightly packed, untransformed GLB nodes.
async function load(name) {
  const r = await fetch('../../assets/models/' + name + '.glb.gz')
  if (!r.ok) throw Error(name)
  let data = await r.arrayBuffer()
  if (new Uint8Array(data)[0] === 31)
    data = await new Response(
      new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip')),
    ).arrayBuffer()
  const len = new DataView(data).getUint32(12, true)
  const doc = JSON.parse(
    new TextDecoder().decode(new Uint8Array(data, 20, len)),
  )
  function array(id, Type, n) {
    const a = doc.accessors[id]
    return new Type(
      data,
      28 + len + doc.bufferViews[a.bufferView].byteOffset,
      a.count * n,
    )
  }
  for (const node of doc.nodes) {
    // The two major alar cartilages (FJ2554, FJ2555) are the only nose cartilages in this conversion: without the
    // septal and lateral cartilages and the skin they float in front of the upper teeth, so they are not shown
    // (Dinis, 15 Dec 2026 ~23:30Z: "this cartilage on the nose ... doesn't look correct"). Atlas 01 leaves them out too.
    if (HIDDEN_PARTS.has(node.extras.key)) continue
    const p = doc.meshes[node.mesh].primitives[0],
      g = new T.BufferGeometry()
    g.setAttribute(
      'position',
      new T.BufferAttribute(array(p.attributes.POSITION, Float32Array, 3), 3),
    )
    g.setIndex(new T.BufferAttribute(array(p.indices, Uint16Array, 1), 1))
    g.computeVertexNormals()
    g.computeBoundingBox()
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({ roughness: 0.64, side: T.DoubleSide }),
    )
    m.name = node.name
    m.userData = node.extras
    m.matrixAutoUpdate = false
    meshes.push(m)
    scene.add(m)
    byKey.set(node.extras.key, m)
  }
}
const tracks = []
let paired = false
const countRows = () => (paired ? 2 : 1)
const peakCache = new Map()
const offsetFrame = (gait, frame) => (peak(cycles[gait]) + frame + 120) % 240
const slot = (row, reference) => row * 2 + (reference ? 0 : 1)
function drawChain(w, h) {
  const el = $('track')
  el.width = w
  el.height = h
  if (!$('trace').checked || view !== 0) return
  const ctx = el.getContext('2d')
  const cell = h / countRows()
  function line(row, index, points, colour, ghost = false) {
    const half = w / 2
    ctx.save()
    ctx.beginPath()
    ctx.rect(index * half, row * cell, half, cell)
    ctx.clip()
    const coords = points.map((p) => {
      const q = p.clone().project(camera)
      return [
        index * half + ((q.x + 1) * half) / 2,
        row * cell + ((1 - q.y) * cell) / 2,
      ]
    })
    ctx.beginPath()
    for (const point of coords) ctx.lineTo(...point)
    if (ghost) ctx.setLineDash([5, 5])
    ctx.lineWidth = ghost ? 2 : 3
    ctx.strokeStyle = colour
    ctx.shadowColor = '#08141f'
    ctx.shadowBlur = 3
    ctx.stroke()
    ctx.setLineDash([])
    for (const point of coords) {
      ctx.beginPath()
      ctx.arc(...point, ghost ? 3 : w < 640 ? 3.5 : 5, 0, 2 * Math.PI)
      ctx.fillStyle = colour
      ctx.fill()
      ctx.strokeStyle = '#092535'
      ctx.lineWidth = 1.4
      ctx.stroke()
    }
    ctx.restore()
  }
  for (let row = 0; row < countRows(); row++) {
    line(row, 0, tracks[row * 2], '#66f4d7')
    line(row, 1, tracks[row * 2], '#66f4d7', true)
    line(row, 1, tracks[row * 2 + 1], '#ff953c')
  }
}

function draw() {
  const a =
    ((canvas.clientWidth / canvas.clientHeight) * countRows()) /
    (compare ? 2 : 1)
  const h =
    ((canvas.clientWidth < 510 ? 1.16 : 1) * scale * Math.max(1, 0.52 / a)) / 2
  Object.assign(camera, { left: -h * a, right: h * a, top: h, bottom: -h })
  camera.position
    .setFromSphericalCoords(4, Math.PI / 2 - pitch, yaw)
    .add(target)
  camera.lookAt(target)
  camera.updateProjectionMatrix()
  if (!compare) {
    renderer.render(scene, camera)
    return
  }
  const w = canvas.clientWidth,
    height = canvas.clientHeight,
    half = Math.floor(w / 2)
  renderer.setScissorTest(true)
  for (let row = 0; row < countRows(); row++) {
    const cellHeight = Math.floor(height / countRows())
    const bottom = paired && row === 0 ? cellHeight : 0
    const cell = bottom ? height - bottom : cellHeight
    for (let i = 0; i < 2; i++) {
      usePose(i === 0, row)
      renderer.setViewport(i * half, bottom, i ? w - half : half, cell)
      renderer.setScissor(i * half, bottom, i ? w - half : half, cell)
      renderer.render(scene, camera)
    }
  }
  drawChain(w, height)
  renderer.setScissorTest(false)
  renderer.setViewport(0, 0, w, height)
}
function inView(m) {
  const { zone } = m.userData
  return (
    view === 0 ||
    (view === 1 && ['spine', 'pelvis', 'ribs'].includes(zone)) ||
    (view === 2 && zone === 'spine' && centre(m).y < 1.13) ||
    (view === 3 && zone === 'pelvis')
  )
}
function refresh() {
  const style = $('style').selectedIndex
  canvas.parentElement.classList.toggle('paper', style === 1)
  for (const m of meshes) {
    const { zone, layer, key } = m.userData,
      mat = m.material
    const alpha =
      zone === 'ribs'
        ? Number($('opacity').value) / 100
        : layer === 'skin'
          ? 0.12
          : 1
    m.visible =
      (only
        ? m === only
        : inView(m) &&
          layers[zone]?.checked !== false &&
          layers[layer]?.checked !== false) &&
      !hidden.has(m) &&
      alpha > 0
    mat.opacity = alpha
    mat.transparent = alpha < 1
    mat.depthWrite = alpha === 1
    mat.wireframe = style === 3
    const palette = {
      head: 0xf9d492,
      body: 0xc2d8e8,
      ribs: 0xbba5e8,
      pelvis: 0x92caaf,
      spine: 0xffac73,
    }
    mat.color.set(
      m === selected
        ? 0xff813e
        : layer === 'disc'
          ? 0x34c3bd
          : layer === 'cartilage'
            ? 0x80bdce
            : layer === 'skin'
              ? 0x83cffa
              : style === 2
                ? palette[zone]
                : style === 1
                  ? 0xe1ceb0
                  : 0xf1e6d3,
    )
    mat.emissive.set(m === selected ? 0x7a2603 : 0)
  }
  $('part').textContent = selected
    ? selected.name.replace('disk', 'disc')
    : 'Select a surface'
  $('bones').value = selected?.userData.key || ''
  for (const b of $('levels').children)
    b.setAttribute('aria-pressed', b.textContent === selected?.userData.key)
  for (const id of ['solo', 'hide']) $(id).disabled = !selected
  pose()
}
// Local axes follow the reference GLBs. Captured directions are world-space.
const cycles = await (await fetch('../../assets/motion/cycles.json')).json()
const rad = Math.PI / 180
const names = ['bend', 'side', 'turn', 'walking', 'running']
const motionName = () => names[$('motion').selectedIndex]
const clip = () => cycles[motionName()]
const shift = (p) => new M().makeTranslation(p.x, p.y, p.z)
const rotation = (angles) =>
  new M().makeRotationFromEuler(
    new T.Euler(...angles.map((a) => a * rad), 'ZYX'),
  )
const pivot = (p, r) => shift(p).multiply(r).multiply(shift(p.clone().negate()))
let lumbar, snapshot
function prepareRig() {
  const ord = ['first', 'second', 'third', 'fourth', 'fifth']
  lumbar = ord.map((word, i) => {
    const disc = meshes.find(
      (m) => m.name === 'Intervertebral disk of ' + word + ' lumbar vertebra',
    )
    return { pivot: centre(disc), disc, bone: byKey.get('L' + (i + 1)) }
  })
  for (const m of meshes) {
    const n = m.name.toLowerCase()
    m.segment = 'trunk'
    const sign = n.includes('left') ? 'l' : n.includes('right') ? 'r' : ''
    if (m.userData.zone === 'pelvis') m.segment = 'pelvis'
    if (sign && m.userData.zone === 'body') {
      if (/femur|patella/.test(n)) m.segment = sign + 'thigh'
      else if (/tibia|fibula/.test(n)) m.segment = sign + 'shin'
      else if (/toe|foot|tarsal|talus|calcaneus|cuboid|cuneiform/.test(n))
        m.segment = sign + 'foot'
      else if (/humerus/.test(n)) m.segment = sign + 'arm'
      else if (
        /radius|ulna|finger|thumb|metacarpal|trapez|pisiform|capitate|scaphoid|triquetral|lunate|hamate/.test(
          n,
        )
      )
        m.segment = sign + 'forearm'
    }
  }
  lumbar.forEach(({ disc, bone }, i) => {
    disc.segment = 'disc' + i
    bone.segment = 'L' + (i + 1)
  })
}
function sample(c, t) {
  const f = t * (c.samples.length - 1),
    i = Math.floor(f),
    a = c.samples[i],
    b = c.samples[Math.min(i + 1, c.samples.length - 1)]
  return a.map((v, k) => v + (b[k] - v) * (f - i))
}
function limbs(rig, row, s) {
  const k = s === 1 ? 'l' : 'r',
    start = s === 1 ? 7 : 22
  const dir = (i) => new V().fromArray(row, start + 3 * i).normalize()
  const pt = (x, y, z) => new V(s * x, y, z)
  const hip = pt(0.089, 0.886, -0.012),
    knee = pt(0.079, 0.45, -0.018),
    ankle = pt(0.073, 0.073, -0.022)
  const shoulder = pt(0.165, 1.39, -0.023),
    elbow = pt(0.217, 1.119, -0.034),
    wrist = pt(0.245, 0.901, 0.004)
  function segment(parent, a, b, d) {
    const q = new T.Quaternion().setFromUnitVectors(
      b.clone().sub(a).normalize(),
      d,
    )
    return shift(a.clone().applyMatrix4(parent))
      .multiply(new M().makeRotationFromQuaternion(q))
      .multiply(shift(a.clone().negate()))
  }
  const thigh = (rig[k + 'thigh'] = segment(rig.pelvis, hip, knee, dir(0)))
  const shin = (rig[k + 'shin'] = segment(thigh, knee, ankle, dir(1)))
  rig[k + 'foot'] = segment(shin, ankle, pt(0.085, 0.032, 0.145), dir(2))
  const upper = (rig[k + 'arm'] = segment(rig.trunk, shoulder, elbow, dir(3)))
  rig[k + 'forearm'] = segment(upper, elbow, wrist, dir(4))
}
// Comparison uses the same sampled stride and rest geometry on both sides.
// The angle is a sagittal proxy referenced to the atlas ankle-to-toe vector.
let compare = false,
  baseline = null
const sideStart = () => ($('side').value === 'left' ? 7 : 22)
function ankleAngle(row, k) {
  return (
    (Math.atan2(-row[k + 5], -row[k + 4]) +
      Math.atan2(row[k + 7], row[k + 8]) +
      Math.atan2(0.041, 0.167)) /
    rad
  )
}
function peak(c = clip()) {
  const key = c.source + sideStart()
  if (peakCache.has(key)) return peakCache.get(key)
  let best = 0,
    f = 0
  for (let i = 0; i <= 240; i++) {
    const v = ankleAngle(sample(c, i / 240), sideStart())
    if (v > best) {
      best = v
      f = i
    }
  }
  peakCache.set(key, f)
  return f
}
function changeStride(row) {
  const k = sideStart(),
    start = ankleAngle(row, k),
    cap = +$('cap').value
  const loss = Math.max(0, start - cap),
    shared = $('strategy').value === 'shared'
  // Illustrative allocation, not a fitted clinical response.
  const shin = shared ? 0.55 * loss : 0,
    thigh = shared ? 0.25 * loss : 0,
    tilt = shared ? 0.2 * loss : 0
  function pitch(i, d) {
    const dir = new V()
      .fromArray(row, k + i * 3)
      .applyAxisAngle(new V(1, 0, 0), d * rad)
    dir.toArray(row, k + i * 3)
  }
  pitch(0, -thigh)
  pitch(1, -shin)
  pitch(2, loss - shin)
  row[1] += tilt
  row[4] -= tilt
  const lumbarActive = lumbar.some((_, i) => +$('w' + i).value > 0)
  return {
    side: $('side').value,
    cap,
    before: start,
    after: ankleAngle(row, k),
    loss,
    knee: thigh - shin,
    hip: thigh + tilt,
    pelvis: tilt,
    lumbar: lumbarActive ? -tilt : 0,
  }
}
function showChange(d) {
  const signed = (v) =>
    (v > 0.049 ? '+' : '') + (Math.abs(v) < 0.05 ? 0 : v).toFixed(1) + '°'
  $('limit').textContent = d.cap + '°'
  $('affected').textContent = d.side + ' · ' + d.cap + '° limit'
  $('affected').textContent = $('affected').textContent.toUpperCase()
  $('actual').textContent =
    d.before.toFixed(1) + '° → ' + d.after.toFixed(1) + '°'
  for (const key of ['knee', 'hip', 'pelvis', 'lumbar'])
    $('delta-' + key).textContent = signed(d[key])
  $('status').textContent =
    d.loss < 0.001
      ? 'Below the limit at this frame'
      : d.loss.toFixed(1) + '° removed at the ankle'
}
function setPaired(enabled) {
  if (!enabled && !paired) return
  paired = enabled
  document.querySelector('main').classList.toggle('paired', paired)
  $('pair').setAttribute('aria-pressed', paired)
  $('pair').textContent = paired ? 'One stride' : 'Walk + run'
  $('motion').disabled = paired
  $('frame').setAttribute(
    'aria-label',
    paired ? 'Stride offset from peak bend' : 'Frame',
  )
  if (enabled && !compare) toggleLab(true)
  else inspectPeak()
}
function toggleLab(active) {
  if (!active && paired) {
    paired = false
    document.querySelector('main').classList.remove('paired')
    $('pair').setAttribute('aria-pressed', false)
    $('pair').textContent = 'Walk + run'
    $('motion').disabled = false
    $('frame').setAttribute('aria-label', 'Frame')
  }
  compare = active
  document.querySelector('main').classList.toggle('compare', active)
  $('lab').hidden = !active
  $('compare').setAttribute('aria-pressed', active)
  $('compare').textContent = active ? 'Exit comparison' : 'Compare ankles'
  $('motion')
    .querySelectorAll('option')
    .forEach((o, i) => (o.disabled = active && i < 3))
  if (active) {
    if (!clip()) $('motion').selectedIndex = 3
    $('style').selectedIndex = 0
    focus(0)
    inspectPeak()
  } else {
    baseline = null
    focus(0)
  }
}
function inspectPeak() {
  stop()
  if (view === 0) {
    yaw = $('side').value === 'left' ? 1.35 : -1.35
    scale = 2.35
  }
  setFrame(paired ? 120 : peak())
}
function usePose(reference, row = 0) {
  for (const m of meshes) {
    m.matrix.copy(m.poses[slot(row, reference)])
    m.matrixWorldNeedsUpdate = true
  }
}

function pose() {
  if (paired) {
    const frame = +$('frame').value
    const states = ['walking', 'running'].map((name, index) => {
      const f = offsetFrame(name, frame)
      baseline = applyPose(true, index, f, name)
      return applyPose(false, index, f, name)
    })
    snapshot = {
      motion: 'paired',
      frame,
      walking: states[0],
      running: states[1],
    }
    const [walk, run] = states.map((s) => s.changes)
    showChange(walk)
    const fixed = (x) => (Math.abs(x) < 0.05 ? '0.0' : x.toFixed(1))
    for (const [index, d] of [walk, run].entries()) {
      const cells = $('values').querySelectorAll(
        'tr td:nth-child(' + (index + 2) + ')',
      )
      ;[d.before, d.after, d.knee, d.hip, d.pelvis, d.lumbar].forEach(
        (n, k) => {
          cells[k].textContent =
            (k >= 2 && n >= 0.05 ? '+' : '') + fixed(n) + '°'
        },
      )
    }
    $('count').textContent =
      frame === 120 ? 'At peak' : ((frame - 120) / 2.4).toFixed(1) + '%'
    $('source').textContent = 'Aligned at peak ankle bend · 4 s replay'
    $('axis').textContent = 'Walking flexion'
    $('status').textContent =
      'Ankle reduction · ' +
      fixed(walk.loss) +
      '° walk / ' +
      fixed(run.loss) +
      '° run'
    draw()
    return
  }
  if (compare && clip()) {
    baseline = applyPose(true)
    applyPose(false)
  } else applyPose(false)
}
function applyPose(
  reference,
  index = 0,
  f = +$('frame').value,
  name = motionName(),
) {
  const t = f / 240,
    c = cycles[name],
    row = c ? sample(c, t) : null
  const changes = compare && row && !reference ? changeStride(row) : null
  const angle = (1 - Math.cos(2 * Math.PI * t)) * 0.5
  const total = row
    ? row.slice(4, 7)
    : [28, 22, 18].map(
        (a, i) =>
          a * angle * Number([0, 2, 1][i] === $('motion').selectedIndex),
      )
  const pelvis = row
    ? new M()
        .makeTranslation(0, row[0], 0)
        .multiply(pivot(new V(0, 0.9, -0.01), rotation(row.slice(1, 4))))
    : new M()
  const rig = { pelvis }
  let chain = pelvis.clone()
  const weights = lumbar.map((_, i) => +$('w' + i).value),
    sum = weights.reduce((a, b) => a + b, 0) || 1
  const levels = {}
  for (let i = 4; i >= 0; i--) {
    const local = total.map((a) => (a * weights[i]) / sum),
      p = lumbar[i].pivot
    levels['L' + (i + 1)] = local
    rig['disc' + i] = chain
      .clone()
      .multiply(pivot(p, rotation(local.map((a) => a / 2))))
    chain = chain.clone().multiply(pivot(p, rotation(local)))
    rig['L' + (i + 1)] = chain
    if (index === 0)
      $('a' + i).textContent =
        local[
          $('motion').selectedIndex === 1
            ? 2
            : $('motion').selectedIndex === 2
              ? 1
              : 0
        ].toFixed(1) + '°'
  }
  rig.trunk = chain
  if (row) {
    limbs(rig, row, 1)
    limbs(rig, row, -1)
  }
  // Match one virtual forefoot point to the reference at this instant.
  // This is a moving anchor, not ground contact or a two-foot constraint.
  const left = $('side').value === 'left'
  const anchor = row
    ? new V(left ? 0.085 : -0.085, 0.032, 0.145).applyMatrix4(
        rig[left ? 'lfoot' : 'rfoot'],
      )
    : null
  if (changes) {
    const offset = baseline.clone().sub(anchor)
    changes.anchorShift = offset.toArray()
    for (const matrix of new Set(Object.values(rig)))
      matrix.premultiply(shift(offset))
    changes.residual = anchor.clone().add(offset).distanceTo(baseline)
  }
  if (compare) {
    const sign = left ? 1 : -1,
      k = left ? 'l' : 'r'
    tracks[slot(index, reference)] = [
      new V(sign * 0.085, 0.032, 0.145).applyMatrix4(rig[k + 'foot']),
      new V(sign * 0.073, 0.073, -0.022).applyMatrix4(rig[k + 'shin']),
      new V(sign * 0.079, 0.45, -0.018).applyMatrix4(rig[k + 'thigh']),
      new V(sign * 0.089, 0.886, -0.012).applyMatrix4(pelvis),
      lumbar[4].pivot.clone().applyMatrix4(pelvis),
      lumbar[0].pivot.clone().applyMatrix4(chain),
    ]
  }
  // Follow the pelvis in close studies, keeping the entire reference in the world view.
  const [dx, dy, dz] = changes?.anchorShift ?? [0, 0, 0]
  const follow = view
    ? new M().makeTranslation(-dx, -(row?.[0] || 0) - dy, -dz)
    : new M()
  for (const m of meshes) {
    const { zone } = m.userData
    if (zone === 'skin')
      m.visible =
        layers.skin.checked &&
        view === 0 &&
        !row &&
        !f &&
        !only &&
        !hidden.has(m) &&
        $('style').selectedIndex !== 5
    const fixed = /^(l|r)(thigh|shin|foot)$/.test(m.segment)
    m.matrix.copy(follow).multiply(rig[m.segment] || (fixed ? pelvis : chain))
    if (zone === 'spine' && $('style').selectedIndex === 5)
      m.matrix.elements[13] += (centre(m).y - 1.25) * 0.38
    if (compare) {
      const key = slot(index, reference)
      m.poses ??= []
      m.poses[key] ??= new M()
      m.poses[key].copy(m.matrix)
    }
    m.matrixWorldNeedsUpdate = true
  }
  if (reference) return anchor
  if (paired)
    return { motion: name, frame: f, changes, levels, seconds: t * c.seconds }
  if (changes) showChange(changes)
  snapshot = {
    motion: motionName(),
    changes,
    frame: f,
    levels,
    seconds: t * (c?.seconds || 5),
  }
  $('count').textContent = f + ' / 240'
  $('source').textContent = c
    ? 'CMU ' +
      c.source.slice(0, 5) +
      ' · ' +
      c.seconds.toFixed(2) +
      ' s per stride'
    : 'Illustrative · 5 s per cycle'
  $('axis').textContent = [
    'Flexion',
    'Side bend',
    'Turn',
    'Flexion',
    'Flexion',
  ][$('motion').selectedIndex]
  draw()
}
function chooseMotion(name) {
  if (!names.includes(name)) throw Error('Unknown motion')
  if (paired) setPaired(false)
  if (compare && names.indexOf(name) < 3) toggleLab(false)
  stop()
  $('motion').selectedIndex = names.indexOf(name)
  if (clip() && view === 0) {
    yaw = 1.19
    pitch = 0.02
    scale = 2.09
  }
  if (!clip() && view === 3) focus(2)
  if (compare) inspectPeak()
  else setFrame(0)
}
function play() {
  stop()
  if (view === 3 && !clip()) focus(2)
  playing = true
  $('play').textContent = 'Pause'
  time = performance.now()
  cursor = +$('frame').value
  animation = requestAnimationFrame(tick)
}
let cursor = 0
let animation
function stop() {
  cancelAnimationFrame(animation)
  playing = false
  $('play').textContent = 'Play'
}
function setFrame(f) {
  $('frame').value = f
  pose()
}
function tick(now) {
  if (!playing) return
  cursor =
    (cursor +
      (((now - time) * 0.24) / (paired ? 4 : clip()?.seconds || 5)) *
        ($('slow').checked ? 0.25 : 1)) %
    240
  time = now
  if (Math.floor(cursor) !== +$('frame').value) setFrame(Math.floor(cursor))
  animation = requestAnimationFrame(tick)
}
function focus(i) {
  if (typeof i === 'string')
    i = ['whole', 'spine', 'lumbar_spine', 'pelvis'].indexOf(i)
  if (!modes[i]) throw Error('Unknown view')
  stop()
  view = i
  only = null
  hidden.clear()
  $('title').textContent = modes[i]
  if (!clip()) $('frame').value = 0
  pitch = 0.04
  yaw = [0.28, -2.64, 1.15, 0.2][i]
  scale = (compare ? [2.35, 1.14, 0.31, 0.46] : [2.03, 0.95, 0.245, 0.43])[i]
  if (compare && i === 0) {
    yaw = $('side').value === 'left' ? 1.35 : -1.35
    scale = 2.35
  } else if (clip() && i === 0) {
    yaw = 1.19
    scale = 2.09
  }
  target = new V(0, [0.86, 1.21, 1.05, 0.93][i], i === 0 ? 0 : -0.03)
  $('opacity').value = i === 1 ? 16 : 100
  for (const [name, input] of Object.entries(layers))
    input.checked = name !== 'skin' && !(name === 'ribs' && i === 1)
  if ([4, 5].includes($('style').selectedIndex)) $('style').selectedIndex = 0
  Array.from($('views').children).forEach((b, j) =>
    b.setAttribute('aria-pressed', i === j),
  )
  for (const [id, el] of Object.entries(layers))
    el.disabled =
      (id === 'skin' && i !== 0) ||
      (id === 'ribs' && i > 1) ||
      (id === 'disc' && i === 3) ||
      (id === 'cartilage' && i > 1)
  $('opacity').disabled = i > 1
  const list = meshes
    .filter((m) => inView(m) && m.userData.layer !== 'skin')
    .sort((a, b) => a.name.localeCompare(b.name))
  $('bones').replaceChildren(
    new Option('Choose a structure', ''),
    ...list.map(
      (m) =>
        new Option(
          m.name.replace('disk', 'disc') + ' · ' + m.userData.key,
          m.userData.key,
        ),
    ),
  )
  selected = i === 1 || i === 2 ? byKey.get('L4') : null
  refresh()
}
function selectBone(key) {
  const m = byKey.get(key)
  if (key && !m) throw Error('Unknown structure')
  if (m && !inView(m)) focus(m.userData.zone === 'spine' ? 1 : 0)
  selected = m
  only = null
  hidden.delete(m)
  if (m)
    for (const id of [m.userData.zone, m.userData.layer])
      if (layers[id]) layers[id].checked = true
  if (m?.userData.zone === 'ribs' && +$('opacity').value === 0)
    $('opacity').value = 100
  refresh()
}
function reset() {
  if (compare) toggleLab(false)
  $('cap').value = 8
  $('strategy').value = 'shared'
  $('side').value = 'left'
  $('trace').checked = true
  $('style').selectedIndex = 0
  $('motion').selectedIndex = 0
  $('slow').checked = false
  for (let i = 0; i < 5; i++) $('w' + i).value = 1
  focus(0)
}
function zoom(f) {
  scale = Math.max(0.04, Math.min(4, scale * f))
  draw()
}
function controls() {
  $('pair').onclick = () => setPaired(!paired)
  $('method').onclick = () => {
    $('rules').hidden = !$('rules').hidden
    $('method').setAttribute('aria-expanded', !$('rules').hidden)
  }
  $('trace').onchange = draw
  $('compare').onclick = () => toggleLab(!compare)
  $('side').onchange = inspectPeak
  $('cap').oninput = pose
  $('strategy').onchange = pose
  $('peak').onclick = inspectPeak
  modes.forEach((v, i) => button('views', v, () => focus(i)))
  for (let i = 1; i <= 5; i++)
    button('levels', 'L' + i, () => selectBone('L' + i))
  for (const id of ['bone', 'disc', 'cartilage', 'ribs', 'skin']) {
    const el = document.createElement('label'),
      input = document.createElement('input')
    input.type = 'checkbox'
    input.onchange = () => {
      only = null
      refresh()
    }
    layers[id] = input
    el.append(
      input,
      ' ' +
        {
          bone: 'Bones',
          disc: 'Discs',
          cartilage: 'Cartilage',
          ribs: 'Rib cage',
          skin: 'Skin',
        }[id],
    )
    $('layers').append(el)
  }
  $('style').onchange = () => {
    const i = $('style').selectedIndex
    if (i === 4 || i === 5) {
      focus(i === 4 ? 0 : 1)
      $('style').selectedIndex = i
      if (i === 5) scale = 1.1
    }
    layers.skin.checked = i === 4
    refresh()
  }
  $('reset').onclick = reset
  $('opacity').oninput = refresh
  $('bones').onchange = (e) => selectBone(e.target.value)
  $('solo').onclick = () => {
    only = selected
    refresh()
  }
  $('hide').onclick = () => {
    hidden.add(selected)
    only = selected = null
    refresh()
  }
  $('restore').onclick = () => {
    only = null
    hidden.clear()
    refresh()
  }
  $('frame').oninput = () => {
    stop()
    pose()
  }
  $('motion').onchange = () => chooseMotion(motionName())
  for (const id of ['next', 'prev'])
    $(id).onclick = () => {
      stop()
      setFrame(+$('frame').value + (id === 'next' ? 1 : -1))
    }
  $('play').onclick = () => (playing ? stop() : play())
  for (let i = 0; i < 5; i++) $('w' + i).oninput = pose
  $('equal').onclick = () => {
    for (let i = 0; i < 5; i++) $('w' + i).value = 1
    pose()
  }
  Array.from($('tools').children).forEach(
    (b, i) =>
      (b.onclick = () => {
        if (i > 2) return zoom(i === 3 ? 1.25 : 0.8)
        yaw = (i * Math.PI) / 2
        pitch = 0
        draw()
      }),
  )
  const points = new Map()
  let moved = 0
  const dist = () =>
    Math.hypot(
      ...['x', 'y'].map((k) => {
        const [a, b] = points.values()
        return a[k] - b[k]
      }),
    )
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onwheel = (e) => {
    e.preventDefault()
    zoom(Math.exp(e.deltaY * 0.001))
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId, e)
    moved = points.size > 1 ? 20 : 0
  }
  canvas.onpointermove = (e) => {
    const prev = points.get(e.pointerId)
    if (!prev) return
    const dx = e.x - prev.x,
      dy = e.y - prev.y,
      d = points.size === 2 ? dist() : 0
    points.set(e.pointerId, e)
    moved += Math.hypot(dx, dy)
    if (d) zoom(d / Math.max(1, dist()))
    if (d || e.shiftKey || e.buttons === 2) {
      target.add(
        new V(-dx, dy, 0)
          .applyQuaternion(camera.quaternion)
          .multiplyScalar(
            ((camera.top - camera.bottom) * countRows()) /
              canvas.clientHeight /
              (d ? 2 : 1),
          ),
      )
    } else {
      yaw -= dx * 0.009
      pitch = Math.min(1.52, Math.max(-1.52, pitch + dy * 0.009))
    }
    draw()
  }
  canvas.onpointercancel = (e) => points.delete(e.pointerId)
  canvas.onpointerup = (e) => {
    points.delete(e.pointerId)
    if (moved > 5) return
    const r = canvas.getBoundingClientRect()
    const u = (e.x - r.left) / r.width,
      v = (e.y - r.top) / r.height
    if (compare) {
      usePose(u < 0.5, paired && v >= 0.5 ? 1 : 0)
      scene.updateMatrixWorld(true)
    }
    ray.setFromCamera(
      {
        x: 2 * (compare ? (u * 2) % 1 : u) - 1,
        y: 1 - 2 * (paired ? (v * 2) % 1 : v),
      },
      camera,
    )
    const hit = ray.intersectObjects(
      meshes.filter((m) => m.visible && m.userData.layer !== 'skin'),
    )[0]
    if (compare) usePose(false)
    if (hit) selectBone(hit.object.userData.key)
  }
}
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  scene.add(new T.HemisphereLight(0xddebff, 0xb19a89, 1.25))
  for (const [x, y, z, c, i] of [
    [3, 5, 4, 0xffedcf, 2.25],
    [-3, 2, -4, 0xb1dfff, 2.6],
    [-4, 0, 2, 0x99cfff, 0.65],
  ]) {
    const l = new T.DirectionalLight(c, i)
    l.position.set(x, y, z)
    scene.add(l)
  }
  await Promise.all(
    [
      'spine0',
      'spine1',
      'pelvis',
      'ribs',
      'head0',
      'head1',
      'body',
      'skin',
    ].map(load),
  )
  prepareRig()
  controls()
  reset()
  new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    draw()
  }).observe(canvas)
  $('caption').textContent =
    'Drag to turn · Pinch or scroll to zoom · Shift + drag to pan'
  if (location.hash === '#ankle') toggleLab(true)
  if (location.hash === '#strides') setPaired(true)
  window.skeleton = {
    compareStrides: setPaired,
    compareAnkle: toggleLab,
    play(name) {
      if (name) chooseMotion(name)
      play()
    },
    pause: stop,
    chooseMotion,
    state: () => structuredClone(snapshot),
    regionFor: (key) => {
      const m = byKey.get(key)
      if (!m) return null
      const n = m.name.toLowerCase()
      if (m.userData.zone === 'spine')
        return key.startsWith('L') || n.includes('lumbar')
          ? 'lower_back'
          : key.startsWith('T') || n.includes('thoracic')
            ? 'upper_back'
            : key.startsWith('C') ||
                n.includes('cervical') ||
                n.endsWith('axis')
              ? 'neck'
              : null
      if (n === 'sacrum') return 'lower_back'
      const side = n.startsWith('left')
        ? 'left'
        : n.startsWith('right')
          ? 'right'
          : null
      if (side && n.includes('patella')) return side + '_knee'
      if (side && n.includes('hip bone')) return side + '_hip'
      return null
    },
    selectBone,
    focus,
    reset,
    setFrame: (f) => {
      stop()
      setFrame(f)
    },
    setLayer: (id, v) => {
      layers[id].checked = v
      refresh()
    },
    isolate: (key) => {
      selectBone(key)
      only = selected
      refresh()
    },
    inventory: meshes.map((m) => ({ ...m.userData, name: m.name })),
  }
} catch (e) {
  $('caption').textContent =
    'Unable to load the model. Check WebGL 2 and model files.'
  console.error(e)
}
