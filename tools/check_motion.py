"""Run from repo root with Playwright and a Chromium executable path. Optional second argument is the viewer URL."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
data=json.loads(Path('site/assets/motion/cycles.json').read_text())
for key,frames in [('walking',132),('running',92)]:
    c=data[key]
    assert len(c['samples'])==frames+1
    assert c['seconds']==frames/120
    assert c['samples'][0]==c['samples'][-1]
    assert all(len(row)==37 for row in c['samples'])
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=str(Path(sys.argv[1]).resolve()),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1024,'height':800})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(sys.argv[2] if len(sys.argv)>2 else Path('Skeleton-Atlas.html').resolve().as_uri())
    page.locator('#views button').first.wait_for()
    for key in data:
        page.select_option('#motion',label=key.title())
        page.evaluate('skeleton.setFrame(120)')
        state=page.evaluate('skeleton.state()')
        assert state['motion']==key and state['frame']==120
        assert abs(state['seconds']-data[key]['seconds']/2)<1e-6
        page.evaluate("skeleton.focus('lumbar_spine')")
        assert page.evaluate('skeleton.state()')==state
        page.evaluate("skeleton.focus('whole')")
        page.evaluate('skeleton.play()')
        expect(page.locator('#frame')).not_to_have_value('120',timeout=15000)
        page.evaluate('skeleton.pause()')
    page.evaluate("skeleton.focus('lumbar_spine'); skeleton.chooseMotion('bend');skeleton.setFrame(120)")
    page.click('summary')
    page.locator('#w3').press('Home')
    levels=page.evaluate('skeleton.state().levels')
    assert levels['L4']==[0,0,0] and levels['L3']==[7,0,0]
    page.click('#equal')
    assert abs(page.evaluate('skeleton.state().levels.L4[0]')-5.6)<1e-6
    page.click('#reset')
    assert page.evaluate('skeleton.state().frame')==0
    assert not errors,errors
    browser.close()
print('Passed cycle integrity, timing, view continuity, playback, L4 redistribution and reset')
