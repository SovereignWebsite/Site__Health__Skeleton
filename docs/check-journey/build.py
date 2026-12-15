from pathlib import Path
import json
def read(n):return Path(n).read_text(encoding='utf8')
def data(n):return json.loads(read(n+'.json'))
cfg=data('defaults')
pt=data('translations')
cfg['bank']=data('questions')
for i,q in enumerate(cfg['bank']):
 q['text']={'en-GB':q['text'],'pt-PT':pt['questions'][i]}
for k,v in data('copy').items():cfg['locales'][k]['copy']=v
cfg['locales']['pt-PT'].update(sections=pt['sections'],choices=pt['choices'])
s=read('page.html').replace('CONFIG',json.dumps(cfg,ensure_ascii=False).replace('<','\\u003c')).replace('COPY','{}').replace('STUDIO',json.dumps(data('studio'),ensure_ascii=False)).replace('CODE',read('app.js'))
Path('Wellness.html').write_text(s,encoding='utf8')
