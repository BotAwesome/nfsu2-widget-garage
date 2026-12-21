"""Package the verified UG2 reference and stage its separately authorized public site."""
import collections,hashlib,html,json,pathlib,runpy,shutil,zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1];REF=ROOT/'reports/native-ug2/reference';SVG=ROOT/'reports/native-ug2/svg';PUBLIC=ROOT/'reports/native-ug2/public';PUBLIC.mkdir(parents=True,exist_ok=True)
summary=json.loads((REF/'reference-summary.json').read_text(encoding='utf-8'));data=json.loads((REF/'assets.json').read_text(encoding='utf-8'));manifest=json.loads((SVG/'manifest.json').read_text(encoding='utf-8'));validation=json.loads((SVG/'validation.json').read_text(encoding='utf-8'));glyphs=json.loads((SVG/'glyph-source-validation.json').read_text(encoding='utf-8'))
assert not validation['failures'] and validation['count']==len(manifest['entries']) and validation['scope']=='complete manifest'
assert glyphs['glyphs']==summary['glyphs'] and not glyphs['failures']
ns=runpy.run_path(str(ROOT/'tools/build-native-mw-svg.py'));g=ns['gallery'].__globals__;g.update(OUT=SVG,ROOT=ROOT);g['gallery'](manifest)
fontlinks=' · '.join('<a href="fonts/'+f['name']+'/complete-charset.svg">'+html.escape(f['name'])+'</a>' for f in manifest['fonts'] if f['textureAvailable'])
nav='<nav><a href="../">UG2 inspector</a> · <a href="../documentation.html">Documentation</a> · <a href="../llms.txt">AI reference</a> · <a href="UG2-SVG-Reference.zip" download>Download SVG pack</a></nav>'
page=(SVG/'index.html').read_text(encoding='utf-8').replace('MW SVG','UG2 SVG');page=page.replace('<h1>UG2 SVG — original comparisons</h1>','<h1>UG2 SVG — source comparisons</h1>'+nav+'<p>Supplied installation includes modified/HD assets; not stock-retail verified. 7,570 checked artwork SVGs, seven complete available character sets and 48 documented unresolved native object records. Large photographic resources are download-only to bound browser memory.</p><p>Character sheets: '+fontlinks+'</p>',1);(SVG/'index.html').write_text(page,encoding='utf-8')
index='# Underground 2 source package index\n\nSupplied installation, including modified/HD assets. Identical repeated packages retain all source filenames.\n\n| Package | Source(s) | Objects | Scripts |\n|---|---|---:|---:|\n'
for name,p in sorted(data['packages'].items()):index+='| '+name+' | '+', '.join(p['sources'])+' | '+str(len(p['objects']))+' | '+str(p['scriptCount'])+' |\n'
(REF/'package-index.md').write_text(index,encoding='utf-8');document=(ROOT/'docs/UG2-NATIVE-REFERENCE.md').read_text(encoding='utf-8');(REF/'reference.md').write_text(document,encoding='utf-8')
import sys
sys.path.insert(0,str(ROOT/'tools'));from native_mw_docs import document_page
documentation=document_page(document,index).replace('MW Native UI Reference','Underground 2 HUD Reference');documentation=documentation.replace('<a href="reference-summary.json">Provenance</a>','<a href="reference-summary.json">Provenance</a><a href="svg/">SVG resources &amp; download</a><a href="svg/UG2-SVG-Reference.zip" download>Download SVG pack · 135 MiB ZIP</a><a href="llms.txt">AI reference</a>');(REF/'documentation.html').write_text(documentation,encoding='utf-8');(REF/'llms.txt').write_text((ROOT/'docs/ug2-reference/llms.txt').read_text(encoding='utf-8'),encoding='utf-8')
for name in ['index.html','catalog.html','engine.js','inspector.js','assets.json','reference-summary.json','package-index.md','package-index.json','state-catalog.json','object-catalog.csv','site-validation.json','reference.md','documentation.html','llms.txt']:shutil.copyfile(REF/name,PUBLIC/name)
# Same source PNG bytes, content-addressed and separate from compact metadata.
# No duplicate all-object array or eager base64 image payload on the public page.
import base64
public_data=json.loads((REF/'assets.json').read_text(encoding='utf-8'));public_data.pop('objects',None);images=PUBLIC/'images';images.mkdir(exist_ok=True)
for texture in list(public_data['textures'].values())+public_data.get('textureVariants',[]):
 payload=base64.b64decode(texture['url'].split(',',1)[1]);name=str(texture.get('sourceHash','texture'))+'-'+hashlib.sha256(payload).hexdigest()[:16]+'.png';(images/name).write_bytes(payload);texture['url']='images/'+name
(PUBLIC/'assets.json').write_text(json.dumps(public_data,separators=(',',':')),encoding='utf-8')
shutil.copyfile(ROOT/'docs/UG2-NATIVE-REFERENCE.md',SVG/'README.md');shutil.copyfile(REF/'state-catalog.json',SVG/'native-states.json');shutil.copyfile(REF/'reference-summary.json',SVG/'source-provenance.json')
# A practical visual comparison of eight source resources and four glyphs.
from PIL import Image,ImageDraw,ImageFont
sample=[e for e in manifest['entries'] if e['kind']=='texture' and e['name'] in ['MINIMAP_BORDER','TACH_FILL_CUSTOM_00','DRAG_RPM_NEEDLE','DRIFT_ANGLE_BACKING1']]
sample+=[e for e in manifest['entries'] if e['kind']=='glyph' and e.get('font') in ['lcd_let48','conduitmditc_tt14i'] and e.get('codepoint') in [48,65]][:4]
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18);head=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',28);sheet=Image.new('RGB',(1280,120+((len(sample)+1)//2)*280),'#151d25');draw=ImageDraw.Draw(sheet);draw.text((24,20),'Underground 2 / Source and verified SVG',font=head,fill='#90d9f6');draw.text((24,65),'Native bitmap pixel grid retained · modified/HD source provenance documented',font=font,fill='#c7d7e2')
comparisons=SVG/'comparison-items';comparisons.mkdir(exist_ok=True)
for i,e in enumerate(sample):
 x=24+(i%2)*624;y=120+(i//2)*280;draw.rectangle((x,y,x+606,y+260),fill='#263340');draw.text((x+12,y+10),e['name'],font=font,fill='white');im=Image.open(SVG/e['original']).convert('RGBA');im.thumbnail((270,186),Image.Resampling.NEAREST)
 rendered=(SVG/pathlib.Path(e['svg']).with_suffix('.svg-render.png'))
 assert rendered.exists(),'Actual SVG comparison render required: '+e['svg']
 for side,image in enumerate([im,Image.open(rendered).convert('RGBA')]):
  image=image.copy();image.thumbnail((270,186),Image.Resampling.NEAREST);bg=Image.new('RGBA',(284,190),'#364653');bg.alpha_composite(image,((284-image.width)//2,(190-image.height)//2));sheet.paste(bg.convert('RGB'),(x+10+side*298,y+42))
 draw.text((x+14,y+235),'Source',font=font,fill='#bfd1de');draw.text((x+312,y+235),'SVG / pixel-verified',font=font,fill='#bfd1de')
sheet.save(SVG/'comparison.png')
archive=SVG/'UG2-SVG-Reference.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(SVG.rglob('*')):
  if p.is_file() and p!=archive and p.name!='validation-progress.json':z.write(p,p.relative_to(SVG))
shutil.copytree(SVG,PUBLIC/'svg',dirs_exist_ok=True,ignore=shutil.ignore_patterns('validation-progress.json'))
(PUBLIC/'.htaccess').write_text('Options -Indexes\nDirectoryIndex index.html\n<IfModule mod_deflate.c>\nAddOutputFilterByType DEFLATE text/html text/plain text/css application/javascript application/json image/svg+xml\n</IfModule>\n',encoding='utf-8');(PUBLIC/'svg/.htaccess').write_text('Options -Indexes\nDirectoryIndex index.html\n',encoding='utf-8')
print('Public UG2 reference staged:',PUBLIC);print('SVGs:',len(manifest['entries']),'pixels:',validation['pixels'],'max errors:',validation['maxAlpha'],validation['maxPremultiplied'],validation['maxComposite']);print('ZIP:',archive.stat().st_size,'bytes; SHA256',hashlib.sha256(archive.read_bytes()).hexdigest())
