"""Read-only UG2 in-game UI extraction. Never patches or executes the supplied game."""
import argparse,ast,base64,collections,contextlib,csv,hashlib,io,json,os,pathlib,re,struct,subprocess
from PIL import Image

REPO=pathlib.Path(__file__).resolve().parents[1];os.chdir(REPO)
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--game-dir',default='C:/Games/NFSU 2');args=parser.parse_args();ROOT=pathlib.Path(args.game_dir).resolve()
OUT=REPO/'reports/native-ug2/reference';OUT.mkdir(parents=True,exist_ok=True)
if not (ROOT/'speed2.exe').is_file():parser.error('supplied directory must contain speed2.exe')

def chunks(b):
 at=0
 while at+8<=len(b):
  key,n=struct.unpack_from('<II',b,at)
  if at+8+n>len(b):raise ValueError(f'chunk past end at {at:#x}: {key:#x}/{n}')
  yield struct.pack('<I',key&0x7fffffff),b[at+8:at+8+n];at+=8+n

def tags(b):
 at=0
 while at+4<=len(b):
  name=b[at:at+2].decode();n=struct.unpack_from('<H',b,at+2)[0]
  if at+4+n>len(b):raise ValueError('native ObjD tag past end')
  yield name,b[at+4:at+4+n];at+=4+n

def hashname(name):
 h=0xffffffff
 for c in name.upper().encode():h=(h*33+c)&0xffffffff
 return h

# Reuse the already tested pure FEng/JDLZ/DDS readers, without running any MW
# extraction, reading a MW executable, or writing MW report files.
source=REPO/'tools/build-native-mw-reference.py';tree=ast.parse(source.read_text(encoding='utf-8-sig'))
selected=[n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name in ['enrich','unpack','parse_ui_package','walk','dds']]
exec(compile(ast.Module(body=selected,type_ignores=[]),str(source),'exec'),globals())
names={hashname(s):s for s in ['INIT','APPEAR','HIDE','LEAVE','SHOW','NORMAL','WIDE','ENTER','EXIT','THREE','TWO','ONE','GO','PERFECT','GOOD','EARLY','OVERREV','HIGHLIGHT','UNHIGHLIGHT','POS1','POS2','POS3','POS4']}
issues=[];source_records=[];buffers={};packages={};fonts={};textures={};variants=[];localization={};labelnames={};package_records=[]

def decode_wrapper(b):
 if b[:4]==b'JDLZ':return unpack(b)
 if b[:4]==b'RAWW':return b[16:16+struct.unpack_from('<I',b,8)[0]]
 if b[:4]==b'HUFF':
  codec=REPO/'reports/native-mw/codec/target/release/decode.exe'
  if not codec.exists():subprocess.run(['python','tools/bootstrap-native-mw-codec.py'],check=True)
  a=OUT/'compressed.tmp';z=OUT/'decoded.tmp';a.write_bytes(b);subprocess.run([str(codec),str(a),str(z)],check=True);return z.read_bytes()
 return b

core=[p for p in (ROOT/'GLOBAL').iterdir() if p.is_file() and (p.name.lower().startswith('ingame') and p.suffix.lower() in ['.bun','.lzc'] or p.name.upper() in ['GLOBALA.BUN','GLOBALB.BUN'])]
resources=core+[ROOT/'GLOBAL/GlobalB.lzc',ROOT/'GLOBAL/DYNTEX.BIN',ROOT/'GLOBAL/GlobalTexturesNA.bin',ROOT/'GLOBAL/GlobalTexturesROW.bin',ROOT/'FRONTEND/FrontB.lzc',ROOT/'LANGUAGES/LanguageTextures.bin',ROOT/'LANGUAGES/English.bin',ROOT/'LANGUAGES/Labels.bin']+sorted((ROOT/'GLOBAL').glob('HUD_CustomTextures_*.bin'))
resources=list(dict.fromkeys(p for p in resources if p.is_file()))
executable=(ROOT/'speed2.exe').read_bytes()
source_records.append({'file':'speed2.exe','bytes':len(executable),'sha256':hashlib.sha256(executable).hexdigest(),'use':'passive identifier-string recovery only; not executed or modified'})
for raw in re.findall(rb'[A-Za-z_][A-Za-z0-9_]{2,100}',executable):
 label=raw.decode();names.setdefault(hashname(label),label)
for path in resources:
 rel=path.relative_to(ROOT).as_posix();raw=path.read_bytes();buffers[rel]=decode_wrapper(raw)
 source_records.append({'file':rel,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()})
 for s in re.findall(rb'[A-Za-z_][A-Za-z0-9_]{3,70}',raw):
  try:label=s.decode();names.setdefault(hashname(label),label)
  except UnicodeError:pass

def parse_fonts(b,src):
 for key,at,n in walk(b):
  if key!=0x30201:continue
  raw=b[at:at+n];name=raw[:256].split(b'\0')[0].decode(errors='replace');tex=raw[256:512].split(b'\0')[0].decode(errors='replace');f=raw[512:]
  if f[:4]!=b'FNTF':issues.append({'source':src,'kind':'font','name':name,'reason':'unrecognized native font header'});continue
  version,count=struct.unpack_from('<2H',f,8);offset=struct.unpack_from('<I',f,0x14)[0]
  if offset+count*16>len(f):issues.append({'source':src,'kind':'font','name':name,'reason':'glyph array exceeds font block'});continue
  glyphs={}
  for i in range(count):
   g=struct.unpack_from('<HBBHHbbbBHh',f,offset+i*16);glyphs[str(g[0])]=list(g[1:])
  invu,invv=struct.unpack_from('<2f',f,0x40)
  key=str(hashname(name));font={'name':name,'source':src,'nativeData':base64.b64encode(f).decode(),'textureName':tex,'textureHash':hashname(tex),'glyphs':glyphs,'ascent':f[0x12],'descent':f[0x13],'nativeFormatTag':version,'atlasUVScale':[invu,invv]}
  if key in fonts and fonts[key]['nativeData']!=font['nativeData']:issues.append({'source':src,'kind':'font-variant','name':name,'reason':'same font identifier has different native data; source version retained in fontVariants'})
  fonts[key]=font

for path in core:
 src=path.relative_to(ROOT).as_posix();b=buffers[src]
 for key,raw in chunks(b):
  if key not in [struct.pack('<I',0x30203),struct.pack('<I',0x30210)]:continue
  try:
   decoded=decode_wrapper(raw[4:]) if key==struct.pack('<I',0x30210) else raw
   p=parse_ui_package(decoded,src)
   if not p:issues.append({'source':src,'kind':'package','reason':'not FEng'});continue
   digest=hashlib.sha256(decoded).hexdigest();name=p['name'];key=name
   if name in packages:
    if packages[name]['sha256']==digest:packages[name]['sources'].append(src);continue
    key=path.stem+'::'+name
   p.update({'originalName':name,'name':key,'sha256':digest,'sources':[src]});packages[key]=p
   package_records.append({'name':key,'originalName':name,'source':src,'sha256':digest,'objects':len(p['objects']),'scripts':p['scriptCount']})
  except Exception as e:issues.append({'source':src,'kind':'package','reason':str(e)})
for src,b in buffers.items():parse_fonts(b,src)

for src,target in [('LANGUAGES/English.bin',localization),('LANGUAGES/Labels.bin',labelnames)]:
 for key,at,n in walk(buffers[src]):
  if key!=0x39000:continue
  b=buffers[src];hp,count,rp,sp=struct.unpack_from('<4I',b,at);hist=struct.unpack_from('<3072H',b,at+hp+4)
  for i in range(count):
   key,offset=struct.unpack_from('<2I',b,at+rp+i*8);raw=b[at+sp+offset:].split(b'\0')[0];chars=[];j=0
   while j<len(raw):
    c=raw[j];j+=1
    if c>=128:
     c=hist[c]
     if 0<c<128 and j<len(raw):c=hist[c*128+raw[j]-128];j+=1
    chars.append(chr(c or 95))
   target[str(key)]=''.join(chars)

all_objects=[o for p in packages.values() for o in p['objects']]
wanted={hashname(o['resource'].rsplit('.',1)[0]) for o in all_objects}|{f['textureHash'] for f in fonts.values()}|{m for o in all_objects for m in o['masks']}

def texture(rec,pixels,palette,src,variant=False):
 if len(rec)!=124:raise ValueError('texture record size')
 key=struct.unpack_from('<I',rec,0x24)[0]
 if key not in wanted and not variant:return
 name=rec[12:36].split(b'\0')[0].decode(errors='replace');w,h=struct.unpack_from('<2H',rec,0x44);comp=rec[0x4a]
 if not w or not h or w>8192 or h>8192:raise ValueError(f'invalid texture dimensions {name}: {w}/{h}')
 if comp in [0x22,0x24,0x26]:im=dds(w,h,{0x22:b'DXT1',0x24:b'DXT3',0x26:b'DXT5'}[comp],pixels)
 elif comp==0x20:im=Image.frombytes('RGBA',(w,h),pixels[:w*h*4],'raw','BGRA')
 elif comp in [8,0x80,0x81]:im=Image.frombytes('RGBA',(w,h),b''.join(palette[i*4:i*4+4] for i in pixels[:w*h]),'raw','BGRA')
 else:raise ValueError(f'unsupported texture pixel encoding {comp:#x}: {name}')
 buf=io.BytesIO();im.save(buf,format='PNG');t={'name':name,'source':src,'sourceHash':key,'width':w,'height':h,'tiling':rec[0x4f],'blend':rec[0x56],'alphaBounds':im.getchannel('A').getbbox(),'pixelSha256':hashlib.sha256(im.tobytes()).hexdigest(),'url':'data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()}
 existing=textures.get(str(key))
 if not existing:textures[str(key)]=t
 elif existing['pixelSha256']!=t['pixelSha256']:
  # Distinct source skins must not silently overwrite the base resource.
  if not any(v['sourceHash']==key and v['pixelSha256']==t['pixelSha256'] for v in variants):variants.append(dict(t,variant=pathlib.Path(src).stem))

for src,b in buffers.items():
 print('Read textures',src,flush=True)
 for key,at,n in walk(b):
  if key!=0xb3300000:continue
  entries=list(walk(b,at,at+n));info=next(((a,n) for k,a,n in entries if k==0x33310004),None);arr=next(((a,n) for k,a,n in entries if k==0x33320002),None);stream=next(((a,n) for k,a,n in entries if k==0x33310003),None)
  try:
   if info and arr:
    base=(arr[0]+127)&~127
    for off in range(info[0],sum(info),124):
     rec=b[off:off+124];pos,pp,size,ps=struct.unpack_from('<4I',rec,0x30);texture(rec,b[base+pos:base+pos+size],b[base+pp:base+pp+ps],src,'HUD_CustomTextures' in src)
   if stream:
    for off in range(stream[0],sum(stream),24):
     key,pos,size,expected=struct.unpack_from('<4I',b,off)
     if key not in wanted and 'HUD_CustomTextures' not in src:continue
     raw=decode_wrapper(b[pos:pos+size])
     if len(raw)!=expected:raise ValueError('streamed texture decoded size mismatch')
     rec=raw[-156:-32];size,ps=struct.unpack_from('<2I',rec,0x38);texture(rec,raw[:size],raw[size:size+ps],src,'HUD_CustomTextures' in src)
  except Exception as e:issues.append({'source':src,'kind':'texture-pack','offset':at,'reason':str(e)})

aliases={}
for o in all_objects:
 if o['kind']==2:
  stem=o['resource'].rsplit('.',1)[0];key=str(hashname(stem));prefixed=str(hashname('FONT_'+stem))
  if key not in fonts and prefixed in fonts:aliases[key]=prefixed
missing=collections.Counter(o['resource'] for o in all_objects if o['kind'] in [1,9,11,12] and str(hashname(o['resource'].rsplit('.',1)[0])) not in textures)
font_missing=[f['name'] for f in fonts.values() if str(f['textureHash']) not in textures]
for f in fonts.values():
 t=textures.get(str(f['textureHash']))
 if t:
  f['atlasScale']=[t['width']*f['atlasUVScale'][0],t['height']*f['atlasUVScale'][1]]
  f['logicalAtlasSize']=[1/f['atlasUVScale'][0],1/f['atlasUVScale'][1]]
  assert all(0<s<32 for s in f['atlasScale']),'invalid font UV interpretation'
map_files=[]
for p in sorted((ROOT/'TRACKS').glob('TRACKMAP*.BIN')):
 b=p.read_bytes();map_files.append({'file':p.relative_to(ROOT).as_posix(),'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'formatPrefix':b[:32].hex(),'scope':'native map data retained as inventory; geometry/projection not yet interpreted'})
data={'game':'ug2','source':'Supplied Underground 2 installation; modified provenance retained','packages':packages,'objects':all_objects,'textures':textures,'textureVariants':variants,'fonts':fonts,'fontAliases':aliases,'localization':localization,'labelNames':labelnames,'minimap':{'tiles':[],'calibration':{},'files':map_files},'logicalHeight':480}
(OUT/'assets.json').write_text(json.dumps(data,separators=(',',':')),encoding='utf-8')
summary={'scope':'supplied UG2 global/in-game UI bundles, custom HUD packs and referenced font/texture resources; not a claim of unmodified retail parity','packages':len(packages),'objects':len(all_objects),'scripts':sum(p['scriptCount'] for p in packages.values()),'tracks':sum(len(s['tracks']) for o in all_objects for s in o['scripts']),'textures':len(textures),'textureVariants':len(variants),'fonts':len(fonts),'glyphs':sum(len(f['glyphs']) for f in fonts.values()),'strings':len(localization),'sources':source_records,'mapSources':map_files,'unresolvedTextures':dict(missing),'unresolvedFonts':font_missing,'issues':issues}
(OUT/'reference-summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
(OUT/'package-index.json').write_text(json.dumps(package_records,indent=2),encoding='utf-8')
(OUT/'state-catalog.json').write_text(json.dumps([{'package':name,**p} for name,p in packages.items()],separators=(',',':')),encoding='utf-8')
with (OUT/'object-catalog.csv').open('w',newline='',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['package','source','guid','name','hash','kind','parent','resource','position','pivot','size','quaternion','flags','label','localizedText','scripts'])
 for name,p in packages.items():
  for o in p['objects']:w.writerow([name,p['source'],o['guid'],o['name'],o['hash'],o['kind'],o['parent'],o['resource'],o['position'],o['pivot'],o['size'],o['rotation'],o['flags'],o['label'],localization.get(str(o['label']),o.get('text','')),len(o['scripts'])])
print(json.dumps({k:v for k,v in summary.items() if k not in ['sources','mapSources','unresolvedTextures','issues']},indent=2));print('Issues',len(issues));print('Missing textures',list(missing)[:20]);print('Package names',list(packages))
