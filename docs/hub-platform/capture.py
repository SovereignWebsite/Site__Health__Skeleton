from playwright.sync_api import sync_playwright
from pathlib import Path
import json,os
Path('take').mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 t=b.new_page(viewport=dict(width=1280,height=980),color_scheme='dark',reduced_motion='reduce',offline=True)
 t.on('pageerror',lambda e:print(e,flush=True))
 t.set_default_timeout(10000)
 t.goto(Path('Health-Hub.html').resolve().as_uri()+'#digital-me')
 t.wait_for_selector('#visits button')
 data={}
 def shot(n,selector=None):
  t.evaluate('window.scrollTo(0,0)')
  t.wait_for_timeout(60)
  t.screenshot(path=f'take/{n}.jpg',quality=96,full_page=True)
  if selector:
   box=t.locator(selector).bounding_box()
   data[n]=[round(box['x']+box['width']/2),round(box['y']+box['height']/2)]
   print(n,data[n],flush=True)
 def hit(n):t.mouse.click(*data[n])
 shot('start')
 data['start']=[968,610]
 hit('start')
 assert t.inner_text('#region')=='Left ankle'
 shot('ankle','#zoom')
 hit('ankle')
 t.wait_for_selector('#model')
 t.wait_for_function("!document.querySelector('#progress').disabled")
 for i in range(25):
  t.locator('#progress').fill(str(i*4))
  shot('walk'+str(i),'#platformLink' if i==24 else None)
 hit('walk24')
 t.wait_for_selector('#builder')
 assert t.input_value('#template')=='ankle'
 shot('platform','#options button:nth-child(2)')
 hit('platform')
 shot('setup','#brands button:nth-child(2)')
 hit('setup')
 shot('brand','#options button:nth-child(3)')
 hit('brand')
 shot('cell','#roles button:nth-child(2)')
 hit('cell')
 shot('guide','#roles button:nth-child(3)')
 hit('guide')
 shot('access','#saveBrief')
 with t.expect_download() as download:hit('access')
 download.value.save_as('Ankle-Brief.txt')
 shot('finish')
 Path('take/xy.json').write_text(json.dumps(data))
 print(Path('Ankle-Brief.txt').read_text())
