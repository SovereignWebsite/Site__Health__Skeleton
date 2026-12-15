const rad = Math.PI / 180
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

function kneePose(meshes, angle, spread) {
  const a = angle * Math.PI/180
  const c=Math.cos(a), s=Math.sin(a)
  const pc=Math.cos(.65*a), ps=Math.sin(.65*a)
  const offsets = {femur:[0,27,0], patella:[0,9,30], kneecap:[0,9,21],
    tibia:[0,-28,0],fibula:[13,-28,0],patellar:[0,-8,25],femoral:[0,12,0],
    outer:[0,-12,0],inner:[0,-12,0],lateral:[9,0,0],medial:[-9,0,0],
    mcl:[-15,0,0],lcl:[14,0,0],biceps:[20,0,-8],popliteus:[12,0,-14]}
  for (const [id,mesh] of Object.entries(meshes)) {
    const {geometry:g,userData} = mesh
    const coords = g.attributes.position, rest = userData.original
    const [x,y,z] = offsets[id] || [0,0,0]
    const weighted = ['lcl','mcl','acl','pcl','biceps','popliteus','patellar'].includes(id)
    const kneecap = ['patella','kneecap'].includes(id)
    const lower = ['tibia','fibula','medial','lateral','inner','outer'].includes(id)
    mesh.position.set(x*spread,y*spread,z*spread)
    if (userData.angle === angle) continue
    userData.angle = angle
    if (!weighted && !lower && !kneecap) continue
    const bottom={acl:-14,pcl:-25,patellar:-48,biceps:-39}[id]??-33
    for (let i=0; i<rest.length; i+=3) {
      const h=rest[i+1], d=rest[i+2]
      const shinY=h*c-(d+18)*s, shinZ=h*s+(d+18)*c-18
      const capY=h*pc-d*ps+2*s, capZ=h*ps+d*pc-13*(1-c)
      let py=lower?shinY:capY, pz=lower?shinZ:capZ
      if (weighted) {
        // Blend relative to the attachment regions instead of bending
        // the middle of every band around the joint axis.
        const patellar=id==='patellar'
        const top=patellar?10:id==='biceps'?28:6
        const t=Math.max(0,Math.min(1,(top-h)/(top-bottom)))
        const dh=bottom*(c-1)-(d+18)*s
        const dd=bottom*s+(d+18)*(c-1)
        py=h+t*dh+(patellar?(1-t)*(top*(pc-1)-d*ps+2*s):0)
        pz=d+t*dd+(patellar?(1-t)*(top*ps+d*(pc-1)-13*(1-c)):0)
      }
      coords.array[i+1]=py
      coords.array[i+2]=pz
    }
    coords.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingSphere()
    g.computeBoundingBox()
  }
}

