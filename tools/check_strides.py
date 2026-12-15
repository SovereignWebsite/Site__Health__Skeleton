"""Run with a Chromium executable and URL of the atlas."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=str(Path(sys.argv[1]).resolve()),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=1300,height=980))
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:print(m.text[:200]) if m.type=='error' else None)
    p.goto(sys.argv[2]+'#strides')
    p.locator('#values').wait_for(timeout=15000)
    def state():
        return p.evaluate('skeleton.state()')
    def snap(name):
        if len(sys.argv)>3:
            p.screenshot(path=str(Path(sys.argv[3])/(name+'.png')))
    snap('overview')
    assert state()['walking']['frame']==139 and state()['running']['frame']==115
    for side in ['left','right']:
        p.select_option('#side',side)
        for key in ['walking','running']:
            d=state()[key]['changes']
            print(key,side,d['before'],d['after'])
            assert d['side']==side and abs(d['after']-8)<1e-6
        p.select_option('#strategy','foot')
        for key in ['walking','running']:
            assert state()[key]['changes']['hip']==0
        p.select_option('#strategy','shared')
    p.select_option('#side','left')
    p.click('#play')
    expect(p.locator('#frame')).not_to_have_value('120',timeout=15000)
    p.click('#play')
    p.click('#peak')
    p.locator('#views button').nth(2).click()
    assert state()['walking']['frame']==139
    # Catch blank quadrants even when the model state and UI look correct.
    assert p.evaluate("""()=>{
      skeleton.setFrame(120)
      const c=document.createElement('canvas')
      c.width=120;c.height=100
      const ctx=c.getContext('2d')
      ctx.drawImage(document.querySelector('canvas'),0,0,120,100)
      return [0,1,2,3].every(i=>ctx.getImageData(i%2*60,Math.floor(i/2)*50,60,50).data.some((x,k)=>k%4===3&&x>100))
    }""")
    snap('lumbar4')
    p.locator('#views button').first.click()
    p.set_viewport_size({'width':390,'height':844})
    p.wait_for_timeout(500)
    snap('phone4')
    assert p.evaluate('document.documentElement.scrollWidth')<=390
    p.click('#pair')
    assert state()['motion']=='walking'
    p.click('#reset')
    assert state()['motion']=='bend'
    assert not errors,errors
    b.close()
