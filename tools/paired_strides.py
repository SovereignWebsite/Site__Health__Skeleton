"""Capture paired gait from the ankle-chain build (PR 4). See docs/paired-strides.md."""
import base64
import csv
import hashlib
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STEP = 6
CAPTURE = """frame => {
  skeleton.setFrame(frame)
  const c=document.createElement('canvas')
  c.width=640
  c.height=600
  const g=c.getContext('2d')
  g.fillStyle='#101f2c'
  g.fillRect(0,0,c.width,c.height)
  for(const canvas of document.querySelectorAll('canvas')){
    g.drawImage(canvas,0,-45,640,690)
  }
  return [c.toDataURL('image/webp',0.91), skeleton.state()]
}"""

def capture(page, gait, trial):
    page.select_option('#motion',label=gait)
    page.click('#peak')
    peak=page.evaluate('skeleton.state().frame')
    for offset in range(-120,120,STEP):
        frame=(peak+offset)%240
        image,state=page.evaluate(CAPTURE,frame)
        d=state['changes']
        assert state['frame']==frame and d['side']=='left' and d['cap']==8
        assert abs(d['after']-min(8,d['before']))<1e-6
        assert abs(d['lumbar']+d['pelvis'])<1e-6
        row=dict(trial=trial,frame=frame,offset_steps=offset,
                 clip_seconds=round(state['seconds'],6),peak_frame=peak,
                 side=d['side'],limit_deg=d['cap'])
        for key in ('before','after','loss','knee','hip','pelvis','lumbar'):
            row[key+'_deg']=round(d[key],5)
        yield image,row

def run(chromium, source, destination):
    destination.mkdir(exist_ok=False)
    images=[]
    rows=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=str(chromium.resolve()),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':965,'height':840})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(source.resolve().as_uri()+'#ankle')
        page.locator('#lab').wait_for(state='visible')
        for gait,trial in [('Walking','02_01'),('Running','02_03')]:
            for image,row in capture(page,gait,trial):
                images.append(image)
                rows.append(row)
            print(gait,rows[-20],flush=True)
        browser.close()
        assert not errors,errors
    with (destination/'Stride-Inputs.csv').open('w',newline='') as stream:
        writer=csv.DictWriter(stream,fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    template=(ROOT/'tools/paired-strides.template').read_text()
    html=template.replace('IMAGES_JSON',json.dumps(images)).replace('ROWS_JSON',json.dumps(rows))
    for tag in ['style','script']:
        body=html.split('<'+tag+'>')[1].split('</'+tag+'>')[0]
        digest=base64.b64encode(hashlib.sha256(body.encode()).digest()).decode()
        html=html.replace(tag.upper()+'_HASH',digest)
    (destination/'Paired-Strides.html').write_text(html)

if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
