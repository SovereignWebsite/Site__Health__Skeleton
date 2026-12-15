import * as T from './three-0.180.0.js'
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
function draw() {
  const a = canvas.clientWidth / canvas.clientHeight
  const h =
    ((canvas.clientWidth < 510 ? 1.16 : 1) * scale * Math.max(1, 0.52 / a)) / 2
  Object.assign(camera, { left: -h * a, right: h * a, top: h, bottom: -h })
  camera.position
    .setFromSphericalCoords(4, Math.PI / 2 - pitch, yaw)
    .add(target)
  camera.lookAt(target)
  camera.updateProjectionMatrix()
  renderer.render(scene, camera)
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
// Compose five rigid rotations in caudal-to-cranial order from the rest pose.
function pose() {
  const frame = Number($('frame').value),
    kind = $('motion').selectedIndex
  const angle =
    (1 - Math.cos((frame * Math.PI) / 120)) * 0.5 * [0.48, 0.32, 0.4][kind]
  const chain = new M(),
    steps = []
  for (let i = 5; i >= 1; i--) {
    const p = centre(byKey.get('L' + i))
    p.y -= 0.012
    p.z += 0.019
    chain
      .multiply(new M().makeTranslation(p.x, p.y, p.z))
      .multiply(
        new M().makeRotationAxis(
          [new V(1, 0, 0), new V(0, 0, 1), new V(0, 1, 0)][kind],
          angle / 5,
        ),
      )
      .multiply(new M().makeTranslation(-p.x, -p.y, -p.z))
    steps.push([p.y, chain.clone()])
  }
  for (const m of meshes) {
    const c = centre(m),
      { zone } = m.userData
    m.matrix.identity()
    if (zone === 'skin')
      m.visible =
        layers.skin.checked &&
        view === 0 &&
        !frame &&
        !only &&
        !hidden.has(m) &&
        $('style').selectedIndex !== 5
    else if (zone === 'spine') {
      for (const [y, transform] of steps) if (c.y >= y) m.matrix.copy(transform)
      if ($('style').selectedIndex === 5)
        m.matrix.elements[13] += (c.y - 1.25) * 0.38
    } else if (
      zone !== 'pelvis' &&
      (m.geometry.boundingBox.max.y > 1.0 ||
        /hand|finger|thumb|metacarpal|trapez|pisiform|capitate|scaphoid|triquetral|lunate|hamate/i.test(
          m.name,
        ))
    )
      m.matrix.copy(chain)
    m.matrixWorldNeedsUpdate = true
  }
  $('count').textContent = frame + ' / 240'
  draw()
}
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
  const elapsed = (now - time) * ($('slow').checked ? 0.012 : 0.048)
  if (elapsed >= 1) {
    time = now
    setFrame((+$('frame').value + Math.floor(elapsed)) % 241)
  }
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
  $('frame').value = 0
  pitch = 0.04
  yaw = [0.28, -2.64, 1.15, 0.2][i]
  scale = [2.03, 0.95, 0.245, 0.43][i]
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
  $('style').selectedIndex = 0
  $('motion').selectedIndex = 0
  $('slow').checked = false
  focus(0)
}
function zoom(f) {
  scale = Math.max(0.04, Math.min(4, scale * f))
  draw()
}
function controls() {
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
  $('motion').onchange = pose
  for (const id of ['next', 'prev'])
    $(id).onclick = () => {
      stop()
      setFrame(+$('frame').value + (id === 'next' ? 1 : -1))
    }
  $('play').onclick = () => {
    if (view === 3) focus(1)
    if (playing) return stop()
    playing = true
    $('play').textContent = 'Pause'
    time = performance.now()
    animation = requestAnimationFrame(tick)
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
            (camera.top - camera.bottom) / canvas.clientHeight / (d ? 2 : 1),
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
    ray.setFromCamera(
      {
        x: (2 * (e.x - r.left)) / r.width - 1,
        y: 1 - (2 * (e.y - r.top)) / r.height,
      },
      camera,
    )
    const hit = ray.intersectObjects(
      meshes.filter((m) => m.visible && m.userData.layer !== 'skin'),
    )[0]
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
  controls()
  reset()
  new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    draw()
  }).observe(canvas)
  $('caption').textContent =
    'Drag to turn · Pinch or scroll to zoom · Shift + drag to pan'
  window.skeleton = {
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
