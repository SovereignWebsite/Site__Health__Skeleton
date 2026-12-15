from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,os,json,subprocess
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 t=b.new_page()
 t.evaluate(Path(__file__).with_name('film.js').read_text(),dict(images={x.stem:'data:image/jpeg;base64,'+base64.b64encode(x.read_bytes()).decode() for x in Path('take').glob('*.jpg')},points=json.loads(Path('take/xy.json').read_text()),brief=Path('Ankle-Brief.txt').read_text()))
 fps=20
 enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',str(fps),'-vcodec','mjpeg','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-movflags','+faststart','Ankle-Journey.mp4'],stdin=subprocess.PIPE)
 for i in range(30*fps):
  enc.stdin.write(base64.b64decode(t.evaluate('draw('+str(i/fps)+')')))
 enc.stdin.close()
 assert enc.wait()==0
