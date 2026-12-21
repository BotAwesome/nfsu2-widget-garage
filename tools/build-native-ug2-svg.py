"""UG2 adapter for the tested exact-RGBA contour exporter; MW outputs stay intact."""
import json,pathlib,runpy,hashlib
ROOT=pathlib.Path(__file__).resolve().parents[1];OUT=ROOT/'reports/native-ug2/svg';OUT.mkdir(parents=True,exist_ok=True)
ns=runpy.run_path(str(ROOT/'tools/build-native-mw-svg.py'));g=ns['build_assets'].__globals__;g.update(OUT=OUT,ROOT=ROOT)
# The UG2 menus reuse large HD artwork hundreds of times. Reuse contours only
# after exact RGBA/dimension identity; this does not change any vector geometry.
from PIL import Image
import collections,xml.etree.ElementTree as ET
paths_by_pixels={};path_cache=collections.OrderedDict();original_contours=g['contours'];original_write=g['write_artwork']
for png in OUT.rglob('*.original.png'):
 svg=png.with_name(png.name.replace('.original.png','.svg'))
 if svg.exists():
  im=Image.open(png).convert('RGBA');key=(im.width,im.height,hashlib.sha256(im.tobytes()).hexdigest());paths_by_pixels.setdefault(key,svg)
def cached_contours(im):
 key=(im.width,im.height,hashlib.sha256(im.tobytes()).hexdigest())
 if key in path_cache:path_cache.move_to_end(key);return path_cache[key]
 svg=paths_by_pixels.get(key)
 if svg:
  paths=[]
  for node in ET.parse(svg).getroot().iter('{http://www.w3.org/2000/svg}path'):
   name=node.attrib['class'].split()[0];rgb,alpha=name.removeprefix('ink-').split('-');paths.append({'class':name,'rgba':[int(rgb[i:i+2],16) for i in [0,2,4]]+[int(alpha,16)],'d':node.attrib['d']})
 else:paths=original_contours(im)
 path_cache[key]=paths
 while len(path_cache)>24:path_cache.popitem(last=False)
 return paths
g['contours']=cached_contours
def cached_write(im,relative,title,group,metadata=None):
 entry,paths=original_write(im,relative,title,group,metadata)
 key=(im.width,im.height,hashlib.sha256(im.tobytes()).hexdigest());paths_by_pixels.setdefault(key,OUT/relative)
 return entry,paths
g['write_artwork']=cached_write
# The UG2 inventory has independent map sources; no invented MW city tiles.
d=json.loads((ROOT/'reports/native-ug2/reference/assets.json').read_text(encoding='utf-8'))
if not d['minimap'].get('url'):
 # build_assets can skip an empty tile inventory without a bitmap placeholder.
 source=(ROOT/'tools/build-native-mw-svg.py').read_text(encoding='utf-8');source=source.replace("city=decode(data['minimap']['url'])","city=decode(data['minimap']['url']) if data['minimap'].get('url') else None")
 tree=__import__('ast').parse(source);node=next(n for n in tree.body if isinstance(n,__import__('ast').FunctionDef) and n.name=='build_assets');exec(compile(__import__('ast').Module(body=[node],type_ignores=[]),'ug2-build-assets','exec'),g)
if '--specimens-only' in __import__('sys').argv:
 previous=json.loads((OUT/'manifest.json').read_text(encoding='utf-8'));entries=[e for e in previous['entries'] if e['kind'] not in ['element','group']];fonts=previous['fonts'];missing=[m for m in previous['unresolved'] if m.get('kind')=='glyph']
else:
 entries,fonts,missing=g['build_assets'](d)
 for i,t in enumerate(d.get('textureVariants',[])):
  relative=pathlib.Path('texture-variants')/g['slug'](t['variant'])/(g['slug'](t['name'])+'-'+str(t['sourceHash'])+'-'+t['pixelSha256'][:8]+'.svg')
  entry,_=g['write_artwork'](g['decode'](t['url']),relative,t['name'],f'variant-{i}',{k:v for k,v in t.items() if k!='url'})
  entries.append(dict(entry,kind='texture',name=t['variant']+' / '+t['name'],sourceHash=t['sourceHash'],source=t['source']))
# The common specimen readers use their __globals__ ROOT; select only UG2 snapshots.
for function in ['build_specimens','build_groups']:
 import ast
 source=(ROOT/'tools/build-native-mw-svg.py').read_text(encoding='utf-8').replace('reports/native-mw/element-snapshots','reports/native-ug2/element-snapshots').replace('reports/native-mw/group-snapshots','reports/native-ug2/group-snapshots')
 node=next(n for n in ast.parse(source).body if isinstance(n,ast.FunctionDef) and n.name==function);exec(compile(ast.Module(body=[node],type_ignores=[]),'ug2-'+function,'exec'),g)
elements,unresolved=g['build_specimens']();entries+=elements;missing+=unresolved;entries+=g['build_groups']()
manifest={'game':'ug2','method':'exact native RGBA-region polygon contours; source font UV scale preserved','entries':entries,'fonts':[{k:v for k,v in f.items() if k!='glyphs'} for f in fonts],'unresolved':missing,'counts':dict(__import__('collections').Counter(e['kind'] for e in entries))}
(OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=True,separators=(',',':')),encoding='utf-8')
g['gallery'](manifest)
page=(OUT/'index.html').read_text(encoding='utf-8').replace('MW SVG','UG2 SVG').replace('Native MW SVG','Native UG2 SVG');(OUT/'index.html').write_text(page,encoding='utf-8')
print('UG2 SVG outputs',manifest['counts'],'unresolved',len(missing),flush=True)
