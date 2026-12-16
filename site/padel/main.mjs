import * as T from '../assets/vendor/three/0.180.0/three.module.min.js'
import { clock } from './timeline.mjs'
const loadAsset = (name) => fetch('../assets/models/' + name)
const skeletonFiles = [
  'spine0',
  'spine1',
  'pelvis',
  'ribs',
  'head0',
  'head1',
  'body',
]
async function getModel(url) {
  const response = await loadAsset(url)
  if (!response.ok) throw Error('Missing model')
  let data = await response.arrayBuffer()
  if (new Uint8Array(data)[0] === 31) {
    data = await new Response(
      new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip')),
    ).arrayBuffer()
  }
  const length = new DataView(data).getUint32(12, true)
  const doc = JSON.parse(
    new TextDecoder().decode(new Uint8Array(data, 20, length)),
  )
  function attribute(id) {
    const a = doc.accessors[id],
      view = doc.bufferViews[a.bufferView]
    const width = a.type === 'VEC3' ? 3 : 1
    const Type = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[
      a.componentType
    ]
    const offset = 28 + length + (view.byteOffset || 0) + (a.byteOffset || 0)
    return new T.BufferAttribute(new Type(data, offset, a.count * width), width)
  }
  return doc.nodes.map((node) => {
    const part = doc.meshes[node.mesh].primitives[0]
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', attribute(part.attributes.POSITION))
    geometry.setIndex(attribute(part.indices))
    geometry.computeVertexNormals()
    geometry.computeBoundingBox()
    const m = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ roughness: 0.63, side: T.DoubleSide }),
    )
    m.name = node.name
    m.userData = node.extras || {}
    m.matrixAutoUpdate = false
    return m
  })
}
const meshes = (
  await Promise.all(skeletonFiles.map((n) => getModel(n + '.glb.gz')))
).flat()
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
const canvas = document.querySelector('canvas'),
  renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }),
  scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 30)
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
scene.add(...meshes, new T.HemisphereLight(0xfff6e3, 0xa1b7dd, 1.7))
for (const [x, y, z, c] of [
  [-2, 4, 2, 0xffebce],
  [1, 2, -2, 0x6defff],
]) {
  const l = new T.DirectionalLight(c, 2)
  l.position.set(x, y, z)
  scene.add(l)
}
const V = (...a) => new T.Vector3(...a),
  M = () => new T.Matrix4(),
  tr = (...a) => M().makeTranslation(...a),
  X = (a) => M().makeRotationX(a),
  Y = (a) => M().makeRotationY(a),
  Z = (a) => M().makeRotationZ(a),
  at = ([x, y, z], r) =>
    tr(x, y, z)
      .multiply(r)
      .multiply(tr(-x, -y, -z))
function shape(parent, geo, color, x, y, z, opacity = 1) {
  const m = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      color,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity === 1,
    }),
  )
  parent.add(m)
  m.position.set(x, y, z)
  return m
}
const bat = new T.Group()
bat.matrixAutoUpdate = false
scene.add(bat)
shape(bat, new T.BoxGeometry(0.29, 0.036, 0.03), 0xf89b68, -0.37, 0.84, 0.005)
shape(
  bat,
  new T.CylinderGeometry(0.13, 0.13, 0.033, 40),
  0x43dcd3,
  -0.56,
  0.84,
  0.005,
).rotation.x = Math.PI / 2
for (let i = -2; i <= 2; i++)
  for (let j = -2; j <= 2; j++)
    if (i * i + j * j <= 5)
      shape(
        bat,
        new T.CylinderGeometry(0.009, 0.009, 0.037, 8),
        0x124756,
        -0.56 + 0.04 * i,
        0.84 + 0.04 * j,
        0.005,
      ).rotation.x = Math.PI / 2
const ball = shape(scene, new T.SphereGeometry(0.04, 24, 16), 0xe3ff56, 0, 0, 0)
shape(scene, new T.BoxGeometry(3, 2, 0.012), 0x6ecbd2, 0, 1, -0.9, 0.1)
for (const x of [-1.5, 0, 1.5])
  shape(scene, new T.BoxGeometry(0.009, 2, 0.01), 0x4f818b, x, 1, -0.9)
const grid = new T.GridHelper(6, 12, 0x467688, 0x234559)
scene.add(grid)
function rig(c, l, s, d) {
  const root = tr(0, -0.8 * (1 - Math.cos(0.53 * l)), 0.18 * d),
    trunk = root
      .clone()
      .multiply(at([0, 0.91, 0], Y(-1 * c + 0.65 * s).multiply(X(0.15 * l))))
  const a = { pelvis: root, trunk }
  for (const k of [-1, 1]) {
    const side = k === 1 ? 'l' : 'r',
      step = k * 0.21 * d
    const thigh = (a[side + 'thigh'] = root
      .clone()
      .multiply(
        at(
          [k * 0.089, 0.886, -0.012],
          Z(k * 0.13).multiply(X(-0.53 * l - step)),
        ),
      ))
    const shin = (a[side + 'shin'] = thigh
      .clone()
      .multiply(at([k * 0.079, 0.45, -0.018], X(1.06 * l))))
    a[side + 'foot'] = shin
      .clone()
      .multiply(
        at(
          [k * 0.073, 0.073, -0.022],
          X(-0.53 * l + step).multiply(Z(-k * 0.13)),
        ),
      )
    const arm = (a[side + 'arm'] = trunk
      .clone()
      .multiply(
        at(
          [k * 0.165, 1.39, -0.023],
          X(k < 0 ? -0.28 - 0.8 * s : -0.45).multiply(Z(k * 0.36)),
        ),
      ))
    a[side + 'forearm'] = arm
      .clone()
      .multiply(
        at([k * 0.217, 1.119, -0.034], X(k < 0 ? -0.38 - 0.72 * c : -0.6)),
      )
  }
  return a
}
let yaw = -0.55,
  last
function draw(p, t) {
  last = [p, t]
  const {
      coil,
      low,
      swing,
      stride,
      start,
      bounce,
      glass,
      hit,
      step,
      end,
      focus,
    } = p,
    a = rig(coil, low, swing, stride)
  for (const m of meshes) {
    m.matrix.copy(a[m.segment])
    m.matrixWorldNeedsUpdate = true
    const lit = {
      Shoulders: /humerus|clavicle|scapula/,
      Knees: /patella|femur/,
      Ankle: /tibia|talus|fibula/,
      Feet: /foot|talus|toe/,
      Forearm: /right.*(radius|ulna)|(radius|ulna).*right/,
    }[focus]?.test(m.name.toLowerCase())
    m.material.color.setHex(lit ? 0x4df8da : 0xf9e5c6)
  }
  bat.matrix.copy(a.rforearm)
  bat.matrixWorldNeedsUpdate = true
  const impact = V(-0.56, 0.84, 0.045).applyMatrix4(
    rig(0.5, 1, 0.5, 0).rforearm,
  )
  const path = [
    [start, 1.25, 2],
    [bounce, 0.04, -0.46],
    [glass, 0.76, -0.85],
    [(glass + hit) / 2, impact.y + 0.38, -0.24],
    [hit, impact.y, impact.z],
    [step, 1.4, 2.8],
    [end, 2, 4],
  ]
  const i = path.findIndex((row) => row[0] > t)
  ball.visible = i > 0
  if (i > 0) {
    const [b, y, z] = path[i - 1],
      [e, u, v] = path[i],
      f = (t - b) / (e - b)
    ball.position.set(
      impact.x,
      y + (u - y) * f + 0.32 * f * (1 - f),
      z + (v - z) * f,
    )
  }
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    r = w / h,
    zoom = +document.querySelector('#view').value,
    size = (zoom ? 0.57 : 1.16) * Math.max(1, 1 / r)
  Object.assign(camera, {
    left: -size * r,
    right: size * r,
    top: size,
    bottom: -size,
  })
  camera.updateProjectionMatrix()
  const target =
    zoom === 1
      ? V(-0.34, 1.08, 0.23)
      : zoom === 2
        ? V(0, 0.35, 0)
        : V(0, 0.86, 0)
  camera.position.set(5 * Math.sin(yaw), 1.15, 5 * Math.cos(yaw)).add(target)
  camera.lookAt(target)
  renderer.render(scene, camera)
}
new ResizeObserver(() => {
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
  draw(...last)
}).observe(canvas)
let x
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  x = e.clientX
}
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    yaw -= (e.clientX - x) * 0.01
    x = e.clientX
    draw(...last)
  }
}
document.querySelector('#view').onchange = () => draw(...last)
clock(draw)
