"""Optional offline preview. After PR 3 run tools/offline.py and then this script with a Chromium path in an empty output directory containing Skeleton-Atlas.html. Requires Playwright, Pillow, DejaVu Sans and FFmpeg. Keep media outside Git."""
from pathlib import Path
import base64,hashlib,sys,subprocess
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
from io import BytesIO
a=Path('Skeleton-Atlas.html').read_text()
old=a.split('<script type="module">')[1].split('</script>')[0]
new=old.replace("if (location.hash === '#ankle') toggleLab(true)",'toggleLab(true)')
assert old!=new
h=lambda s:base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()
out=Path('Ankle-Chain.html')
Path('frames').mkdir(exist_ok=False)
with out.open('x') as stream:stream.write(a.replace(old,new).replace(h(old),h(new)))
font=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(Path(sys.argv[1]).resolve()),args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=965,height=840))
 p.goto(out.resolve().as_uri())
 p.locator('#views button').first.wait_for()
 assert p.is_visible('#lab')
 for name in ['Walking','Running']:
  p.select_option('#motion',label=name)
  for i in range(32):
   enc,d=p.evaluate("""f=>{skeleton.setFrame(f); const c=document.createElement('canvas');c.width=640;c.height=690;const g=c.getContext('2d');g.fillStyle='#101f2c';g.fillRect(0,0,640,690);for(const canvas of document.querySelectorAll('canvas'))g.drawImage(canvas,0,0,640,690);return [c.toDataURL().split(',')[1],skeleton.state().changes]}""",round(i*240/32))
   im=Image.open(BytesIO(base64.b64decode(enc)))
   frame=Image.new('RGB',(640,720),'#101f2c')
   frame.paste(im.crop((0,45,640,645)),(0,54))
   draw=ImageDraw.Draw(frame)
   draw.line((320,0,320,632),fill='#365064')
   for j,label in enumerate(['Reference','Left ankle · 8° limit']):
    draw.text((j*320+160,26),label,fill=['#66f4d7','#ffaf62'][j],font=font(20),anchor='mm')
   draw.text((320,631),name+'   /   '+str(round(i*100/32))+'% of stride   /   '+format(d['loss'],'.1f')+'° removed',font=font(18),fill='white',anchor='mm')
   draw.text((320,665),'Illustrative response  •  CMU Graphics Lab 02_01 & 02_03  •  NSF EIA-0196217',font=font(13),fill='#aac0d5',anchor='mm')
   draw.text((320,689),'Adapted from BodyParts3D, © The Database Center for Life Science',font=font(13),fill='#aac0d5',anchor='mm')
   draw.text((320,707),'licensed under CC Attribution 4.0 International',font=font(13),fill='#aac0d5',anchor='mm')
   frame.save('frames/%03d.png'%(i+(32 if name=='Running' else 0)))
  print(name,flush=True)

subprocess.run(['ffmpeg','-n','-loglevel','error','-framerate','10','-i','frames/%03d.png','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart','-crf','18','Ankle-Chain.mp4'],check=True)
subprocess.run(['ffmpeg','-n','-loglevel','error','-framerate','10','-i','frames/%03d.png','-filter_complex','scale=512:576:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0','Ankle-Chain.gif'],check=True)
