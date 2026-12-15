"""Render the standalone viewer with Playwright and FFmpeg. Supply a Chromium executable and an empty output folder."""
import base64,sys,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2])
out.mkdir(exist_ok=False)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=str(Path(sys.argv[1]).resolve()),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':960,'height':800})
    page.goto(Path('Skeleton-Atlas.html').resolve().as_uri())
    page.wait_for_function('!!window.skeleton')
    page.add_style_tag(content='section{width:360px!important;height:520px!important}')
    page.wait_for_timeout(400)
    for name in ('walking','running','bend'):
        page.evaluate("""name=>{skeleton.focus(name==='bend'?2:0);skeleton.chooseMotion(name)}""",name)
        for i in range(48):
            encoded=page.evaluate("""f=>{
              skeleton.setFrame(f)
              const c=document.createElement('canvas')
              c.width=360;c.height=520
              const ctx=c.getContext('2d')
              const g=ctx.createRadialGradient(180,260,0,180,260,310)
              g.addColorStop(0,'#243e52');g.addColorStop(1,'#0a1521')
              ctx.fillStyle=g;ctx.fillRect(0,0,360,520)
              ctx.drawImage(document.querySelector('canvas'),0,0,360,520)
              return c.toDataURL('image/png').split(',')[1]
            }""",i*5)
            (out/f'{name}{i:02}.png').write_bytes(base64.b64decode(encoded))
        print(name,flush=True)
    browser.close()
# One cycle per column over two seconds, with the source timings labelled.
cmd=['ffmpeg','-loglevel','error']
for prefix in ['walking','running','bend']:
    cmd+=['-framerate','24','-stream_loop','2','-i',str(out/(prefix+'%02d.png'))]
filters=['hstack=inputs=3,pad=1080:660:0:78:color=0x0a1521']
def label(text,x,y,size,colour):
    filters.append(f"drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='{text}':x={x}:y={y}:fontsize={size}:fontcolor={colour}")
for i,(name,sub) in enumerate([('Walking','CMU 02_01  /  1.10 s stride'),('Running','CMU 02_03  /  0.77 s stride'),('Lumbar bend','Illustrative  /  L4 highlighted')]):
    label(name,24+i*360,13,25,'white')
    label(sub,24+i*360,49,15,'0x80e0cf')
label('Cycles synchronised for comparison   •   Illustrative retargeting   •   CMU Graphics Lab, NSF EIA-0196217',24,606,15,'white')
label('Adapted from BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International',24,632,14,'0xabc0cd')
subprocess.run(cmd+['-filter_complex',','.join(filters),'-pix_fmt','yuv420p','-c:v','libx264','-crf','19','-movflags','+faststart',str(out/'Skeleton-Motion.mp4')],check=True)
