const el = id => document.getElementById(id)
const twinState = {angle: 24, inside:false, shape:'neutral', size:'regular', selected:'left_knee'}
const twin = createTwin(el('twin'), selectRegion, turnBody, drawMarkers)
function drawMarkers(ctx, points, ring, state) {
  for (const {id, p:[x,y]} of points.slice().reverse()) {
    if ((journal()||current==="health")&&!Object.hasOwn(studies,id))continue
    const active = state.selected === id
    if (active) ring(x,y,journal()?14+studies[id][2][visit]*3:22,'#ff832955')
    ring(x,y,active?11:4,active?'#ff913e':'#092840',active?'#502100':'#c0f9ee',active?2:1.4)
    if (active) ring(x,y,4,'white')
  }
}
function selectRegion(id) {
  if (!id) return
  if(current==="health"&&!Object.hasOwn(studies,id))return
  if(journal())return setStudy(id)
  twinState.selected = id
  el('area').textContent = id.replaceAll('_',' ')
  twin.draw(twinState)
  if (current==='health'&&!platform()) {
    const destination = {left_shoulder:'shoulder',left_knee:'knee',left_elbow:'elbow',left_ankle_foot:'ankle',lower_back:'spine',upper_back:'spine'}[id]
    if (destination) location.hash = destination
  }
}
function turnBody(deg) {
  twinState.angle = deg
  twin.draw(twinState)
}
for (const key of ['shape','size']) {
  el(key).onchange = () => {
    twinState[key] = el(key).value
    twin.draw(twinState)
  }
}
