"""Verify photographic source SVGs using resvg with proven equivalent color styling.

Large files exceed a bounded Chromium SVG DOM budget. Their original component
classes are checked exactly, then normalized to equivalent presentation colors
for this independent renderer. Geometry, order, opacity and values are unchanged.
"""
import hashlib,io,json,pathlib,re,sys
import numpy as np
from PIL import Image
root=pathlib.Path(__file__).resolve().parents[1];sys.path.insert(0,str(root/'reports/native-ug2/render-deps'));import resvg_py
out=root/'reports/native-ug2/svg';cache=root/'reports/native-ug2/render-cache';cache.mkdir(parents=True,exist_ok=True);manifest=json.loads((out/'manifest.json').read_text(encoding='utf-8'));structural=json.loads((out/'large-svg-structure-validation.json').read_text(encoding='utf-8'));checks=[]
for e in manifest['entries']:
 path=out/e['svg']
 if path.stat().st_size<=8_000_000:continue
 raw_svg=path.read_bytes();svg=raw_svg.decode('utf-8');digest=hashlib.sha256(raw_svg).hexdigest();assert next(x for x in structural['checks'] if x['svg']==e['svg'])['sha256']==digest
 css=re.search(r'<style>(.*?)</style>',svg,re.S)[1]
 assert '.ink{--r:0;--g:0;--b:0;--a:1;fill:rgb(var(--r) var(--g) var(--b));fill-opacity:var(--a)}' in css
 def normalize(match):
  name=match[1];rgb,alpha=name.removeprefix('ink-').split('-');rgba=[int(rgb[i:i+2],16) for i in [0,2,4]]+[int(alpha,16)];expected=' ink '+' '.join(f'{k}-{v}' for k,v in zip('rgba',rgba));assert match[2]==expected
  for k,v in zip('rgba',rgba):assert '.'+k+'-'+str(v)+'{--'+k+':'+(f'{v/255:.9f}' if k=='a' else str(v))+'}' in css
  return f'class="{name}" fill="#{rgb}" fill-opacity="{rgba[3]/255:.9f}"'
 normalized=re.sub(r'class="(ink-[0-9a-f]{6}-[0-9a-f]{2})([^"]*)"',normalize,svg)
 normalized=re.sub(r'<style>.*?</style>','',normalized,count=1,flags=re.S)
 rendered=resvg_py.svg_to_bytes(svg_string=normalized,width=e['width'],height=e['height'],skip_system_fonts=True)
 (cache/(digest+'.png')).write_bytes(rendered)
 a=np.asarray(Image.open(out/e['original']).convert('RGBA'),dtype=np.float64);b=np.asarray(Image.open(io.BytesIO(rendered)).convert('RGBA'),dtype=np.float64);assert a.shape==b.shape
 da=np.abs(a[:,:,3]-b[:,:,3]);ap=a[:,:,:3]*a[:,:,3:4]/255;bp=b[:,:,:3]*b[:,:,3:4]/255;dp=np.abs(ap-bp);black=np.abs(np.floor(ap+.5)-np.floor(bp+.5));white=np.abs(np.floor(ap+255-a[:,:,3:4]+.5)-np.floor(bp+255-b[:,:,3:4]+.5))
 metrics={'pixels':e['width']*e['height'],'maxAlpha':float(da.max()),'maxPremultiplied':float(dp.max()),'maxComposite':float(max(black.max(),white.max())),'meanPremultiplied':float(dp.mean()),'changedPixels':int(np.count_nonzero((da>1.01)|np.any(dp>1.01,axis=2))),'renderer':f'resvg-py {resvg_py.__version__}, resvg {resvg_py.__resvg_version__}','styling':'verified equivalent exact-color presentation normalization; geometry unchanged'}
 assert metrics['maxAlpha']<=1.01 and metrics['maxPremultiplied']<=1.01 and metrics['maxComposite']<=1,(e['svg'],metrics)
 checks.append({'svg':e['svg'],'sha256':digest,'normalizedSha256':hashlib.sha256(normalized.encode()).hexdigest(),'metrics':metrics});print('PASS independent large-SVG raster',e['svg'],metrics['maxPremultiplied'],flush=True)
(out/'large-svg-render-validation.json').write_text(json.dumps({'method':__doc__,'checks':checks,'failures':[]},indent=2),encoding='utf-8');print('PASS',len(checks),'large source SVGs')
