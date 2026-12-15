const sites = [
 ['Health','Personal check-up','How are you','feeling today?', 'Take a few minutes to record how you feel. Come back to see what’s changed since your last check-up.', 'Start a check-up','google/','Try a sample visit','visit/','Your check-ups over time',[1,2,3]],
 ['Metrics','Health records','Your records,','in one place.', 'Keep your readings and documents together in your own Google Drive. Find a past result when you need it.', 'Open my records','records/','Try the demo','records/?demo=1','Readings and documents',[0,2,4]],
 ['Supplements','Daily log','What did you','take today?', 'Save a photo of each label and keep a daily record of your supplements in your own Google Drive.', 'Open my log','supplements/','Try the demo','supplements/?demo=1','Your daily supplement log',[0,1,3]],
 ['Skeleton','Interactive anatomy','Your body','in motion.', 'Rotate the skeleton, isolate a vertebra or slow a running stride to see how the bones move together.', 'Explore in 3D','experiments/atlas/','Try the layer view','experiments/atlas-01/','Explore the bones in 3D',[4,5,6]],
 ['Simulation','Movement studies','What changes','with each step?', 'Follow a movement study from its starting assumptions to the results. Compare how a model responds when one joint moves less.', 'Explore studies','runs/','View the first study','runs/h1-tier-a/','Compare movement studies',[3,6,5]],
 ['Elbow','Joint guide','The elbow','in motion.', 'Explore the connection between the upper arm and forearm. Follow a bend, then look at the movement in the whole skeleton.', 'Open elbow guide','start/','Explore the skeleton','@3','The arm and forearm',[3,6,4]],
 ['Ankle','Joint guide','From heel','to toe.', 'Explore the ankle and foot, then follow the movement up through the knee and hip in the full skeleton.', 'Open ankle guide','start/','Explore the skeleton','@3','The foot and lower leg',[3,4,5]]
]

const menu = document.getElementById('menu')
const family = document.getElementById('family')
const heading = document.getElementById('title')
const related = document.querySelector('.collection')
const root = 'health.sovereignweb.site'
// Sites marked live: false in site/family/family.json: shown, never linked, until they serve HTTPS.
const notLive = new Set(['simulation'])
const pages = sites.map(([name, category, title, ending, copy, action, path, alternative, second, summary, others]) => ({
  name, slug: name.toLowerCase(), category, title, ending, copy, action, path, alternative, second, summary, others,
  origin: 'https://' + (name === 'Health' ? '' : name.toLowerCase() + '.') + root + '/'
}))

for (const site of pages) {
  const link = document.createElement('a')
  link.href = '#' + site.slug
  link.textContent = site.name
  family.append(link)
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  family.classList.toggle('open', open)
}

menu.addEventListener('click', () => setMenu(!family.classList.contains('open')))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && family.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
family.addEventListener('click', event => {
  if (event.target.tagName === 'A') setMenu(false)
})

function renderPage() {
  const site = pages.find(item => item.slug === location.hash.slice(1)) || pages[0]
  const index = pages.indexOf(site)
  const personal = index < 3
  setMenu(false)
  for (const link of family.children) {
    if (link.hash === '#' + site.slug) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  document.title = site.name + ' | Sovereign Health'
  document.querySelector('.kicker').textContent = site.category
  heading.querySelector('span').textContent = site.title
  heading.querySelector('em').textContent = site.ending
  document.getElementById('intro').textContent = site.copy
  document.querySelector('.primary span').textContent = site.action
  document.querySelector('.primary').href = site.origin + site.path
  const minor = document.querySelector('.minor')
  minor.textContent = site.alternative
  minor.href = site.second === '@3' ? pages[3].origin + pages[3].path : site.origin + site.second
  document.querySelector('figure .art').className = 'art ' + site.slug
  document.querySelector('figcaption').textContent = site.summary
  related.replaceChildren()
  for (const id of site.others) {
    const next = pages[id]
    const link = document.createElement('a')
    link.href = '#' + next.slug
    link.innerHTML = '<span class="art" aria-hidden="true"></span><span><strong></strong><small></small></span><b aria-hidden="true">→</b>'
    link.querySelector('.art').classList.add(next.slug)
    link.querySelector('strong').textContent = next.name
    link.querySelector('small').textContent = next.summary
    related.append(link)
  }
  document.querySelector('footer span').textContent = personal
    ? 'Your signed-in records stay in your Google Drive.'
    : 'Illustrative anatomy for education. Information, not medical advice.'
  const help = document.querySelector('footer a')
  help.href = site.origin + (personal ? 'privacy/' : 'start/')
  help.textContent = personal ? 'Privacy ↗' : 'Getting started ↗'
  if (notLive.has(site.slug)) {
    for (const link of [document.querySelector('.primary'), minor, help]) {
      if (link !== minor || site.second !== '@3') link.removeAttribute('href')
    }
    document.querySelector('.primary span').textContent = site.action + ' (not live yet)'
    help.textContent = 'Not live yet'
  }
}

window.addEventListener('hashchange', () => {
  renderPage()
  heading.focus({preventScroll: true})
  window.scrollTo(0, 0)
})
renderPage()
