from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os
out=Path('frames')
out.mkdir(exist_ok=True)
s=json.loads(Path('studio.json').read_text())
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 t=b.new_page(viewport={'width':1280,'height':790},offline=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(4000)
 t.goto(Path('Wellness.html').resolve().as_uri())
 events=[]
 def snap(name,action=None,at=0,value=None):
  t.evaluate('window.scrollTo(0,0)')
  t.screenshot(path=str(out/(name+'.jpg')),quality=96)
  if not action:return
  loc=t.locator('#'+action)
  box=loc.bounding_box()
  events.append([at,name,round(box['x']+box['width']/2),round(box['y']+box['height']/2)])
  if action=='lang':loc.select_option(value)
  elif value:
   loc.fill(value)
  else:loc.click()
 snap('home','q0_3',2)
 snap('sleep','q1_3',3.3)
 snap('energy','q2_1',4.6)
 snap('stress','review',6)
 snap('review','include0',8)
 snap('one','include1',9.3)
 snap('two','claude',11)
 with t.expect_download() as dl:snap('agent','report',13)
 dl.value.save_as('Wellness-Report.txt')
 assert 'Stress' not in Path('Wellness-Report.txt').read_text()
 snap('download','build',16)
 snap('builder','name',18,s['demoBrand'])
 snap('brand','colour1',19.5)
 snap('indigo','lang',21,'pt-PT')
 snap('language','prompt',23.5,s['demoQuestion'])
 snap('question','guides',26)
 snap('guide','access',27.5)
 with t.expect_download() as dl:snap('team','save',30)
 dl.value.save_as('Practice.json')
 snap('export','try',32)
 snap('final')
 assert 'Clínica' in t.inner_text('header')
 assert s['demoQuestion'] in t.inner_text('main')
 assert not errors,errors
 print(events,flush=True)
 (out/'events.json').write_text(json.dumps(events))
 t.reload()
 t.locator('#full').click()
 assert t.locator('#form .question').count()==18
 t.screenshot(path='All-Questions.jpg',full_page=True)
 t.locator('#build').click()
 t.locator('#upload').set_input_files('Practice.json')
 t.wait_for_function("document.querySelector('#name').value.includes('Parque')")
 assert t.locator('#access').get_attribute('aria-pressed')=='true'
 t.set_viewport_size({'width':390,'height':844})
 for sel in ['#try','#full','#quick']:
  t.locator(sel).click()
  assert t.evaluate('document.documentElement.scrollWidth<=390')
 print('18 questions, re-import and mobile passed',errors)
