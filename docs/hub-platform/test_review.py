"""Run after build.py using Playwright with Chromium. Set CHROMIUM to override the browser."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as api:
 browser=api.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 t=browser.new_page(reduced_motion='reduce',offline=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(12000)
 for name in ['Health-Hub','Health-Platform']:
  t.goto(Path(name+'.html').resolve().as_uri())
  if name=='Health-Hub':
   t.locator('.copy a.primary').click()
   t.locator('#regions button').nth(3).click()
   t.locator('#visits button').first.click()
   assert 'reaching' in t.inner_text('#entry')
   t.locator('#zoom').click()
   t.wait_for_selector('#loading',state='hidden')
   t.wait_for_selector('#model')
   assert t.inner_text('#guideTitle')=='Left shoulder'
   t.locator('#platformLink').click()
   t.wait_for_selector('#builder')
   assert t.input_value('#template')=='shoulder'
  else:
   t.wait_for_selector('#builder')
   assert t.input_value('#template')=='ankle'
   t.locator('#options button').nth(1).click()
   t.locator('#brands button').nth(1).click()
   t.locator('#options button').nth(2).click()
   t.locator('#roles button').nth(1).click()
   t.locator('#roles button').nth(2).click()
   with t.expect_download() as download:
    t.locator('#saveBrief').click()
   brief=download.value.path().read_text()
   assert 'Willow Physio' in brief and 'A clinician approves' in brief and 'Accessibility checks' in brief and 'Setup —' in brief and 'Agile Cell —' in brief and 'Ankle' in brief
   for key in ['health','metrics','supplements','shoulder','elbow','knee','ankle','skeleton','spine','simulation']:
    t.select_option('#template',key)
    t.wait_for_function("key=>document.querySelector('#openExample').hash==='#'+key",arg=key)
    t.wait_for_selector('#loading',state='hidden')
   t.locator('#backHub').click()
   t.locator('#tourLink').click()
   t.wait_for_selector('#model')
   t.wait_for_function("!document.querySelector('#progress').disabled")
   t.locator('#progress').fill('93')
   assert 'Left ankle' in t.inner_text('#caption')
   assert t.inner_text('#play')=='Play'
   t.locator('#play').click()
   t.wait_for_function("document.querySelector('#play').textContent==='Play'")
 assert not errors,errors
 print('Offline hub, visits, shoulder, platform, ten previews, brief and playback passed.')
 browser.close()
