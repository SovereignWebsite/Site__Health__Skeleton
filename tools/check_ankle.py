"""Run with Playwright, a Chromium path and the URL of the hosted or standalone atlas."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=str(Path(sys.argv[1]).resolve()),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=1050,height=820))
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[2]+'#ankle')
    p.locator('#views button').first.wait_for()
    def current():
        return p.evaluate('skeleton.state().changes')
    for name in ['Walking','Running']:
        p.select_option('#motion',label=name)
        for side in ['left','right']:
            p.select_option('#side',side)
            d=current()
            print(name,side,round(d['before'],2),round(d['after'],2))
            assert d['side']==side and d['before']>8 and abs(d['after']-8)<1e-6
            assert d['residual']<1e-8 and d['pelvis']>0 and d['knee']<0 and d['hip']>0
            assert abs(d['lumbar']+d['pelvis'])<1e-8
            p.select_option('#strategy','foot')
            assert all(current()[k]==0 for k in ['knee','hip','pelvis','lumbar'])
            p.select_option('#strategy','shared')
            p.locator('#cap').press('End')
            d=current()
            assert d['loss']==0 and abs(d['after']-d['before'])<1e-6
            p.evaluate("()=>{const c=document.querySelector('#cap');c.value=8;c.dispatchEvent(new Event('input'))}")
    p.click('#play')
    expect(p.locator('#frame')).not_to_have_value(p.input_value('#frame'),timeout=15000)
    p.click('#play')
    p.click('#reset')
    assert current() is None
    assert not errors,errors
    b.close()
