"""Build local, pixel-faithful SVG contours and complete available bitmap glyph sets.

No embedded images, substitute fonts, color reduction, smoothing or dropped alpha.
The originals are bitmap artwork: these contours preserve that pixel grid, not
unrecoverable pre-rasterization Bezier curves. Generated game-derived files stay local.
"""
from __future__ import annotations
import argparse,base64,collections,hashlib,html,io,json,pathlib,re,time
import numpy as np
from PIL import Image

ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'reports/native-mw/svg'
NS='http://www.w3.org/2000/svg'

def slug(value):
 return re.sub(r'[^a-zA-Z0-9._-]+','-',value).strip('-').lower() or 'unnamed'

def decode(url):
 return Image.open(io.BytesIO(base64.b64decode(url.split(',',1)[1]))).convert('RGBA')

def contours(image):
 """Trace oriented boundaries of each exact RGBA region on the source pixel grid.

 Clockwise boundaries keep filled pixels on the right. Right-turn priority at
 diagonal contacts separates touching islands; opposite winding preserves holes.
 Only collinear vertices are removed. No curve fitting or geometric simplification.
 """
 arr=np.asarray(image.convert('RGBA'),dtype=np.uint32)
 packed=arr[:,:,0]|arr[:,:,1]<<8|arr[:,:,2]<<16|arr[:,:,3]<<24
 packed[arr[:,:,3]==0]=0
 height,width=packed.shape
 planes=collections.defaultdict(dict)
 def edge(color,start,end):
  planes[int(color)].setdefault(start,[]).append(end)
 for y in range(height):
  for x in range(width):
   color=packed[y,x]
   if not color:continue
   if y==0 or packed[y-1,x]!=color:edge(color,(x,y),(x+1,y))
   if x==width-1 or packed[y,x+1]!=color:edge(color,(x+1,y),(x+1,y+1))
   if y==height-1 or packed[y+1,x]!=color:edge(color,(x+1,y+1),(x,y+1))
   if x==0 or packed[y,x-1]!=color:edge(color,(x,y+1),(x,y))
 result=[]
 def direction(a,b):
  return 0 if b[0]>a[0] else 2 if b[0]<a[0] else 1 if b[1]>a[1] else 3
 priority={1:0,0:1,3:2,2:3}
 for color,edges in sorted(planes.items()):
  commands=[]
  while edges:
   start=next(iter(edges));point=start;previous=None;points=[]
   while True:
    points.append(point);choices=edges[point]
    if previous is None:next_point=choices[0]
    else:
     incoming=direction(previous,point)
     next_point=min(choices,key=lambda p:priority[(direction(point,p)-incoming)%4])
    choices.remove(next_point)
    if not choices:del edges[point]
    previous,point=point,next_point
    if point==start:break
   keep=[]
   for i,point in enumerate(points):
    if direction(points[i-1],point)!=direction(point,points[(i+1)%len(points)]):keep.append(point)
   commands.append(f'M{keep[0][0]} {keep[0][1]}')
   prev=keep[0]
   for point in keep[1:]:
    commands.append(f'H{point[0]}' if point[1]==prev[1] else f'V{point[1]}');prev=point
   commands.append('Z')
  rgba=[(color>>shift)&255 for shift in [0,8,16,24]]
  result.append({'rgba':rgba,'class':f'ink-{rgba[0]:02x}{rgba[1]:02x}{rgba[2]:02x}-{rgba[3]:02x}','d':''.join(commands)})
 return result

def style(paths):
 palette={p['class']:p['rgba'] for p in paths}
 if len(palette)>4096:
  # A photographic bitmap can have hundreds of thousands of exact colors.
  # Component variables avoid a huge unique-selector stylesheet, while retaining
  # the named exact-color marker on every path and identical 8-bit RGBA values.
  css='.ink{--r:0;--g:0;--b:0;--a:1;fill:rgb(var(--r) var(--g) var(--b));fill-opacity:var(--a)}'
  for index,channel in enumerate('rgba'):
   for value in sorted({c[index] for c in palette.values()}):css+=f'.{channel}-{value}'+'{--'+channel+':'+(f'{value/255:.9f}' if channel=='a' else str(value))+'}'
  return css
 return ''.join(f'.{name}{{fill:#{c[0]:02x}{c[1]:02x}{c[2]:02x};fill-opacity:{c[3]/255:.9f}}}' for name,c in sorted(palette.items()))

def path_markup(paths):
 components=len({p['class'] for p in paths})>4096
 def classes(p):
  return p['class']+(' ink '+' '.join(f'{channel}-{value}' for channel,value in zip('rgba',p['rgba'])) if components else '')
 return ''.join(f'<path class="{classes(p)}" d="{p["d"]}"/>' for p in paths)

def svg_document(paths,viewbox,group,title,metadata=None):
 body=path_markup(paths)
 meta='<metadata>'+html.escape(json.dumps(metadata,ensure_ascii=True,separators=(',',':')) )+'</metadata>' if metadata else ''
 return f'<svg xmlns="{NS}" viewBox="{" ".join(str(v) for v in viewbox)}" shape-rendering="crispEdges"><title>{html.escape(title)}</title>{meta}<style>{style(paths)}</style><g id="{group}">{body}</g></svg>\n'

def write_artwork(image,relative,title,group,metadata=None):
 target=OUT/relative;target.parent.mkdir(parents=True,exist_ok=True)
 paths=contours(image)
 target.write_text(svg_document(paths,[0,0,image.width,image.height],group,title,metadata),encoding='utf-8')
 original=target.with_suffix('.original.png');image.save(original)
 return {'svg':relative.as_posix(),'original':original.relative_to(OUT).as_posix(),'width':image.width,'height':image.height,'paths':len(paths),'bytes':target.stat().st_size,'pixelSha256':hashlib.sha256(image.tobytes()).hexdigest()},paths

def build_assets(data):
 entries=[];fonts=[];missing=[]
 for key,texture in data['textures'].items():
  name=texture['name'];im=decode(texture['url']);relative=pathlib.Path('textures')/(slug(name)+'-'+f'{int(key):08x}'+'.svg')
  entry,_=write_artwork(im,relative,name,'asset-'+f'{int(key):08x}',{'sourceName':name,'sourceHash':key,'blend':texture['blend'],'tiling':texture['tiling'],'alphaBounds':texture['alphaBounds']})
  entries.append(dict(entry,kind='texture',name=name,sourceHash=key,blend=texture['blend'],tiling=texture['tiling']))
  print('Texture',name,flush=True)
 city=decode(data['minimap']['url'])
 for tile in sorted(data['minimap']['tiles'],key=lambda t:t['tile']):
  n=tile['tile'];im=city.crop(((n%8)*128,(n//8)*128,(n%8+1)*128,(n//8+1)*128))
  entry,_=write_artwork(im,pathlib.Path('minimap')/f'tile-{n:02}.svg',tile['name'],f'minimap-{n}')
  entries.append(dict(entry,kind='minimap',name=tile['name'],tile=n))
 for key,font in data['fonts'].items():
  directory=pathlib.Path('fonts')/slug(font['name']);atlas=data['textures'].get(str(font['textureHash']));im=decode(atlas['url']) if atlas else None
  sx,sy=font.get('atlasScale',[1,1])
  glyphs=[];sheet=[];sheetpaths=[];palette={};cellw=max(96,max(round(g[0]*sx) for g in font['glyphs'].values())+20);cellh=max(80,round((font['ascent']+font['descent'])*sy)+32)
  for index,(code,metrics) in enumerate(sorted(font['glyphs'].items(),key=lambda q:int(q[0]))):
   n=int(code);w,h,x,y=metrics[:4];gid=f'u{n:04x}';g={'codepoint':n,'unicode':f'U+{n:04X}','character':chr(n),'metrics':metrics,'width':w,'height':h,'logicalWidth':w,'logicalHeight':h,'atlasScale':[sx,sy],'atlasX':x,'atlasY':y,'offsetX':metrics[5],'offsetY':metrics[6],'advance':metrics[9]}
   if im is None and w*h:
    g['status']='missing-original-atlas';missing.append({'kind':'glyph','font':font['name'],'codepoint':n,'reason':'original atlas unavailable'})
   else:
    X,Y,W,H=[round(v) for v in [x*sx,y*sy,w*sx,h*sy]]
    if im is not None and (X+W>im.width or Y+H>im.height):raise ValueError(f'{font["name"]}/{gid}: glyph outside atlas')
    crop=im.crop((X,Y,X+W,Y+H)) if w*h else Image.new('RGBA',(max(1,W),max(1,H)))
    entry,paths=write_artwork(crop,directory/'glyphs'/(gid+'.svg'),font['name']+' '+g['unicode'],f'glyph-{gid}',g)
    g.update(entry,status='blank' if not crop.getchannel('A').getbbox() else 'available')
    entries.append(dict(entry,kind='glyph',name=font['name']+' '+g['unicode'],font=font['name'],codepoint=n))
    px=(index%12)*cellw+(cellw-max(1,W))//2;py=(index//12)*cellh+12
    body=''.join(f'<path class="{p["class"]}" d="{p["d"]}"/>' for p in paths)
    sheet.append(f'<g id="glyph-{gid}" transform="translate({px} {py})" data-codepoint="{n}" data-advance="{metrics[9]}">{body}</g>')
    sheetpaths.extend(paths)
   glyphs.append(g)
  info={'name':font['name'],'sourceHash':key,'textureName':font['textureName'],'textureAvailable':atlas is not None,'atlasScale':[sx,sy],'ascent':font['ascent'],'descent':font['descent'],'glyphCount':len(glyphs),'glyphs':glyphs,'sourceType':'bitmap-font; no authentic outline font recovered'}
  folder=OUT/directory;folder.mkdir(parents=True,exist_ok=True)
  (folder/'metrics.json').write_text(json.dumps(info,ensure_ascii=True,indent=2),encoding='utf-8')
  if sheet:
   (folder/'complete-charset.svg').write_text(f'<svg xmlns="{NS}" viewBox="0 0 {12*cellw} {((len(glyphs)+11)//12)*cellh}" shape-rendering="crispEdges"><title>{html.escape(font["name"])}: complete available charset</title><style>{style(sheetpaths)}</style>'+''.join(sheet)+'</svg>',encoding='utf-8')
  fonts.append(info);print('Font',font['name'],len(glyphs),'atlas',bool(atlas),flush=True)
 return entries,fonts,missing

def build_specimens():
 manifest_path=ROOT/'reports/native-mw/element-snapshots/manifest.json'
 if not manifest_path.exists():return [],[]
 manifest=json.loads(manifest_path.read_text(encoding='utf-8'));elements=[]
 previous_path=OUT/'manifest.json';previous=json.loads(previous_path.read_text(encoding='utf-8')) if previous_path.exists() else {}
 cache={e['svg']:e for e in previous.get('entries',[]) if e['kind']=='element'}
 for number,item in enumerate(manifest['elements']):
  if not item.get('png'):continue
  path=manifest_path.parent/item['png'];im=Image.open(path).convert('RGBA')
  relative=pathlib.Path('elements')/slug(item['package'])/(str(item['guid'])+'.svg')
  cached=cache.get(relative.as_posix())
  if cached and cached.get('sourceObject')==item and cached.get('pixelSha256')==hashlib.sha256(im.tobytes()).hexdigest() and (OUT/relative).exists():elements.append(cached)
  else:
   entry,_=write_artwork(im,relative,item['name'] or item['resource'],f'object-{item["guid"]}',{k:v for k,v in item.items() if k!='png'})
   elements.append(dict(entry,kind='element',name=f'{item["package"]} / {item["guid"]} / '+(item['name'] or item['resource']),sourceObject=item))
  if (number+1)%300==0:print('Element SVGs',number+1,'/',len(manifest['elements']),flush=True)
 (OUT/'element-index.json').write_text(json.dumps(manifest,ensure_ascii=True,separators=(',',':')),encoding='utf-8')
 return elements,manifest['unresolved']

def build_groups():
 manifest_path=ROOT/'reports/native-mw/group-snapshots/manifest.json'
 if not manifest_path.exists():return []
 manifest=json.loads(manifest_path.read_text(encoding='utf-8'));groups=[]
 for number,item in enumerate(manifest['groups']):
  im=Image.open(manifest_path.parent/item['png']).convert('RGBA');relative=pathlib.Path('groups')/slug(item['package'])/(str(item['guid'])+'.svg')
  entry,_=write_artwork(im,relative,(item['name'] or str(item['guid']))+' — inspection',f'group-{item["guid"]}',{k:v for k,v in item.items() if k!='png'})
  groups.append(dict(entry,kind='group',name=f'{item["package"]} / group {item["guid"]} / '+item['name'],sourceGroup=item))
  if (number+1)%100==0:print('Group SVGs',number+1,'/',len(manifest['groups']),flush=True)
 (OUT/'group-index.json').write_text(json.dumps(manifest,ensure_ascii=True,separators=(',',':')),encoding='utf-8')
 return groups

def gallery(manifest):
 manifest=dict(manifest,entries=[{k:v for k,v in e.items() if k in ['svg','original','width','height','paths','bytes','kind','name']} for e in manifest['entries']])
 css='body{background:#171c21;color:#eee;font:14px system-ui;margin:28px}a{color:#f2c078}header{max-width:1000px}input,select{background:#242d36;color:white;border:1px solid #627080;padding:10px;margin:6px}#items{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:14px}article{background:#232b32;border:1px solid #3c4650;border-radius:8px;padding:14px;min-width:0}h3{font-size:13px;overflow-wrap:anywhere}.pair{display:flex;background:repeating-conic-gradient(#36404a 0 25%,#2b333b 0 50%) 0/16px 16px}.pair div{width:50%;min-width:0;text-align:center;padding:8px}.pair img{width:100%;height:130px;object-fit:contain;image-rendering:pixelated}small{color:#b6c1ca}button{padding:10px;margin:16px;background:#f2c078;border:0;border-radius:5px}'
 js='''const data=JSON.parse(document.getElementById('data').textContent);let limit=60;const q=document.querySelector('input'),s=document.querySelector('select');function render(){const list=data.entries.filter(x=>(s.value==='all'||x.kind===s.value)&&x.name.toLowerCase().includes(q.value.toLowerCase()));document.getElementById('count').textContent=list.length+' matches';document.getElementById('items').innerHTML=list.slice(0,limit).map(x=>'<article><h3>'+x.name.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</h3><div class="pair"><div><small>Original</small><img loading="lazy" src="'+x.original+'"></div><div><small>SVG</small><img loading="lazy" src="'+x.svg+'"></div></div><p><a href="'+x.svg+'">SVG</a> · '+x.width+' × '+x.height+' · '+x.paths+' paths</p></article>').join('');document.querySelector('button').hidden=limit>=list.length}q.oninput=s.onchange=()=>{limit=60;render()};document.querySelector('button').onclick=()=>{limit+=60;render()};render();'''
 page='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MW SVG — original comparisons</title><style>'+css+'</style><header><h1>MW SVG — original comparisons</h1><p>Exact RGBA-region contours from the decoded original bitmaps. These preserve the native pixel grid, including antialias pixels; they are not recovered pre-rasterization curves. No embedded images, substitute fonts, color reduction or smoothed guesses.</p><p>Element specimens show isolated artwork at authored visibility-independent colors. They are not final gameplay state screens. INIT visibility, geometry and scripts remain in element-index.json. Unresolved data stays explicitly listed.</p><p><a href="manifest.json">Inventory</a> · <a href="validation.json">Pixel comparison results</a> · <a href="README.md">Scope and interpretation</a></p><input placeholder="Find resource, font or object"><select><option value="all">All</option><option value="texture">Textures</option><option value="minimap">Map tiles</option><option value="glyph">Font glyphs</option><option value="element">Individual elements</option></select><span id="count"></span></header><main id="items"></main><button>Show more</button><script type="application/json" id="data">'+json.dumps({'entries':manifest['entries']},separators=(',',':')).replace('<','\\u003c')+'</script><script>'+js+'</script>'
 page=page.replace('<script>'+js+'</script>','<script>'+(ROOT/'tools/native-svg-gallery.js').read_text(encoding='utf-8-sig')+'</script>')
 page=page.replace('<option value="element">Individual elements</option>','<option value="element">Individual elements</option><option value="group">Group inspections</option>').replace('<small>Original</small>','<small>Source / reference</small>')
 (OUT/'index.html').write_text(page,encoding='utf-8')

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--elements-only',action='store_true');args=p.parse_args()
 OUT.mkdir(parents=True,exist_ok=True)
 if args.elements_only:
  manifest=json.loads((OUT/'manifest.json').read_text(encoding='utf-8'));entries=[e for e in manifest['entries'] if e['kind'] not in ['element','group']];fonts=manifest['fonts'];missing=[m for m in manifest['unresolved'] if m.get('kind')=='glyph']
 else:
  data=json.loads((ROOT/'reports/native-mw/reference/assets.json').read_text(encoding='utf-8'));entries,fonts,missing=build_assets(data)
 elements,unresolved=build_specimens();entries+=elements;missing+=unresolved;entries+=build_groups()
 manifest={'method':'exact native RGBA-region polygon contours; no curve inference','source':'decoded retail PC bitmap assets and original glyph metrics','entries':entries,'fonts':[{k:v for k,v in f.items() if k!='glyphs'} for f in fonts],'unresolved':missing,'counts':dict(collections.Counter(e['kind'] for e in entries))}
 (OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=True,separators=(',',':')),encoding='utf-8')
 gallery(manifest)
 (OUT/'README.md').write_text('''# Native MW SVG conversion

These are vector contours of the original decoded bitmap artwork, not newly invented designs or recovered original outline fonts. Every exact visible RGBA region is represented by closed paths; transparent padding, holes, antialias pixels and native canvas sizes are preserved. No raster image is embedded in an SVG. The pixel grid is intentional: smoothing would change this evidence baseline.

## Individual resources and characters

Textures and all 64 minimap tiles have separate SVGs. Every available font character has its own SVG and original glyph metrics. Each font also has complete-charset.svg with individually identified glyph groups. Spaces and empty glyphs remain intentionally blank with their original advance in metrics.json. Missing atlas data is listed explicitly; no replacement typeface or guessed character is used. This does not claim that bitmap glyphs were originally vector fonts.

## Individual object specimens

When element snapshots have been captured, each supported graphical/text object has a separate SVG. A specimen resolves its original resource, UV rectangle, masks, color multiplication and original text/glyphs using the reference renderer. Its visibility is forced only for isolated inspection; the original INIT alpha, PC-hidden flag, native world matrix, object hierarchy, scripts and text origin remain in element-index.json. Specimens are not complete game-controller states. Group objects are structural, not missing graphical assets. Movie/runtime-only resources and missing glyphs are reported instead of replaced. Scene placement and original dimensions are metadata, not inferred from image padding.

## Comparison

The gallery places decoded original PNGs next to their SVGs. The checker rasterizes each SVG at the source dimensions in Chromium and compares alpha and premultiplied RGB on every pixel; black/white composite errors are also recorded. PNG round-trip differences at low alpha are evaluated in premultiplied space. validation.json records actual results. Exact grid preservation does not imply smooth inferred curves at arbitrary enlargement, retail-game controller parity, shader parity, or correctness of any unverified renderer interpretation.

Generated outputs are staged separately from normal site releases. Build: python tools/build-native-mw-svg.py. Individual object capture: node tools/capture-native-mw-elements.cjs, then python tools/build-native-mw-svg.py --elements-only. Verify: node tools/check-native-mw-svg.cjs. All SVG form IDs are unique within each file; all drawn paths have named exact-color classes. No text nodes, image nodes, filters or masks are used in the SVG artwork.
''',encoding='utf-8')
 print('SVG outputs',manifest['counts'],'unresolved',len(missing),flush=True)

if __name__=='__main__':main()
