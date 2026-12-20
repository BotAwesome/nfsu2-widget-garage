"""Extract original HUD assets/layout to a local-only, self-contained reference widget."""
import pathlib,struct,json,re,io,base64,runpy,contextlib,argparse,os,subprocess
from PIL import Image
os.chdir(pathlib.Path(__file__).resolve().parents[1])
parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--game-dir',default=os.environ.get('NFSMW_GAME_DIR','C:/Games/NFSU 2/Most Wanted Game'));args=parser.parse_args()
ROOT=pathlib.Path(args.game_dir).resolve()
if not (ROOT/'speed.exe').is_file():parser.error('game directory must contain speed.exe')
if not pathlib.Path('reports/native-mw/codec/target/release/decode.exe').exists():subprocess.run(['python','tools/bootstrap-native-mw-codec.py'],check=True)
OUT=pathlib.Path('reports/native-mw/reference');OUT.mkdir(parents=True,exist_ok=True)
os.environ['NFSMW_GAME_DIR']=str(ROOT)
with contextlib.redirect_stdout(io.StringIO()):ns=runpy.run_path('tools/inspect-native-mw.py')
chunks,tags=ns['chunks'],ns['tags'];package=ns['package'];objects=ns['objects'];hashname=ns['hashname']
# Recover identifiers exposed by public behavior research, then validate against local name hashes.
names=dict(ns['names'])
for src in pathlib.Path('reports/native-mw/source').glob('*.rs'):
 for s in re.findall(r'"([A-Za-z_][A-Za-z0-9_]{2,80})"',src.read_text(encoding='utf-8')):names[hashname(s)]=s
for key in ['INIT','APPEAR','HIDE','LEAVE','SHOW','NORMAL','CHARGED','LOW','WIDESCREENMODE','ENTER','ACTIVATE','DEACTIVATE','SPEEDTRAP_SPEED','BOUNTY_TEXT','COOLDOWN','BUSTED','THREE','TWO','ONE','GO','PERFECT','GOOD','EARLY','OVERREV','OVERHEAT_PULSE','PulseGreen','PulseRed','PulseBlue']:
 names[hashname(key)]=key
rawobjects=[d for k,d in chunks(package[b'ObjL']) if k==b'FObj']
def enrich(objects,rawobjects):
 for o,raw in zip(objects,rawobjects):
  cc=list(chunks(raw));d=dict(tags(dict(cc)[b'ObjD']));o['words']=list(struct.unpack('<'+'I'*(len(d['SA'])//4),d['SA']));o['name']=names.get(int(o['hash'],16),o['name']);o['flags']=struct.unpack('<4I',d['OP'])[2]
  o['leading']=int.from_bytes(d.get('Sl',bytes(4)),'little',signed=True);o['maxWidth']=int.from_bytes(d.get('Sw',bytes(4)),'little',signed=True);o['maskFlags']=[int.from_bytes(d.get('M'+i,bytes(4)),'little') for i in ['a','b','c']];o['messages']=[{'tag':k,'hex':v.hex()} for kind,r in cc if kind==b'MsgR' for k,v in tags(r)]
  o['justify']=int.from_bytes(d.get('Sj',bytes(4)),'little');o['label']=int.from_bytes(d.get('SH',bytes(4)),'little')
  o['otherTags']=[{'tag':k,'hex':v.hex()} for k,v in tags(dict(cc)[b'ObjD']) if k not in ['Ot','Oh','OP','PA','SA','St','SH','Sj','Sl','Sw','M1','M2','M3','Ma','Mb','Mc']];o['masks']=[int.from_bytes(d.get('M'+str(i),bytes(4)),'little') for i in [1,2,3]];o['scripts']=[]
  for key,data in cc:
   if key!=b'Scrp':continue
   sc={'tracks':[],'events':[]};tr=None
   for t,v in tags(data):
    if t=='Sh':sc.update(dict(zip(['id','length','flags','count'],struct.unpack('<4I',v))))
    elif t=='EV':sc['events']+=[dict(zip(['message','target','time'],struct.unpack_from('<3I',v,i))) for i in range(0,len(v),12)]
    elif t=='Sc':sc['chain']=int.from_bytes(v,'little')
    elif t=='FI':
     tr={'type':v[0],'interp':v[2],'action':v[3],'length':int.from_bytes(v[4:8],'little'),'keys':[]};sc['tracks'].append(tr)
    elif t=='To' and tr is not None:tr['offset']=int.from_bytes(v,'little')
    elif t=='Kd' and tr is not None:
     n={1:1,2:1,3:2,4:3,5:4,6:4}.get(tr['type'],0)
     if n:
      for at in range(0,len(v),4+4*n):
       time=struct.unpack_from('<i',v,at)[0];fmt='i' if tr['type'] in [1,6] else 'f';val=list(struct.unpack_from('<'+fmt*n,v,at+4));tr['keys'].append([time,val])
   sc['name']=names.get(sc['id'],hex(sc['id']));o['scripts'].append(sc)
enrich(objects,rawobjects)
def unpack(b):
 if b[:4]!=b'JDLZ':return b
 size=struct.unpack_from('<I',b,8)[0];out=bytearray();at=16;f=g=1
 while len(out)<size:
  if f==1:f=b[at]|256;at+=1
  if g==1:g=b[at]|256;at+=1
  if f&1:
   x,y=b[at:at+2];at+=2
   if g&1:n=((x&240)<<4|y)+3;d=(x&15)+1
   else:n=(x&31)+3;d=((x&224)<<3|y)+17
   for j in range(n):out.append(out[-d])
   g>>=1
  else:out.append(b[at]);at+=1
  f>>=1
 if len(out)!=size:raise ValueError('JDLZ size')
 return bytes(out)

# The speed-camera result belongs to InGamePhotoMaster, not HUD_SingleRace.
b=(ROOT/'GLOBAL/InGameB.bun').read_bytes()
# This package's compressed wrapper is found by scanning validated top-level chunks.
for key,datachunk in chunks(b):
 if key!=struct.pack('<I',0x30210):continue
 if datachunk[4:8]!=b'JDLZ':continue
 decoded=unpack(datachunk[4:])
 if struct.pack('<I',hashname('SPEEDTRAP_GROUP')) not in decoded:continue
 photo=dict(chunks(dict(chunks(decoded))[b'FEng']));resourcechunks=dict(chunks(photo[b'ResL']));pnames=resourcechunks[b'RsNm'];rq=resourcechunks[b'RsRq'];resources=[]
 for i in range(struct.unpack_from('<I',rq)[0]):
  row=struct.unpack_from('<6I',rq,4+i*24);resources.append(pnames[row[1]:].split(b'\0')[0].decode())
 raw=[];new=[]
 for k,r in chunks(photo[b'ObjL']):
  if k!=b'FObj':continue
  q=dict(tags(dict(chunks(r))[b'ObjD']));op=struct.unpack('<4I',q['OP']);parent=int.from_bytes(q.get('PA',bytes(4)),'little')
  if op[0]!=1075865 and parent!=1075865:continue
  f=struct.unpack('<'+'f'*(len(q['SA'])//4),q['SA']);o={'guid':op[0],'hash':hex(op[1]),'name':names.get(op[1],''),'kind':int.from_bytes(q['Ot'],'little'),'parent':parent,'resourceIndex':op[3],'resource':resources[op[3]] if op[3]<len(resources) else '', 'position':f[7:10],'pivot':f[4:7],'rotation':f[10:14],'size':f[14:17],'package':'InGamePhotoMaster.fng'}
  if 'St' in q:o['text']=q['St'].decode('utf-16le').rstrip('\0')
  new.append(o);raw.append(r)
 enrich(new,raw);objects.extend(new)
 break

# Inventory every in-game UI package, including Drag, results, busted and split-screen.
def decode_wrapper(blob):
 if blob[:4]==b'JDLZ':return unpack(blob)
 if blob[:4]==b'RAWW':return blob[16:16+struct.unpack_from('<I',blob,8)[0]]
 if blob[:4]==b'HUFF':
  import subprocess
  work=pathlib.Path('reports/native-mw');(work/'package-compressed.bin').write_bytes(blob)
  subprocess.run([str((work/'codec/target/release/decode.exe').resolve()),str((work/'package-compressed.bin').resolve()),str((work/'package-decoded.bin').resolve())],check=True)
  return (work/'package-decoded.bin').read_bytes()
 return blob

def parse_ui_package(decoded,source):
 if decoded[:4]!=b'FEn\xe7':return None
 c=dict(chunks(dict(chunks(decoded))[b'FEng']));header=c[b'PkHd'];name=header[24:].split(b'\0')[0].decode(errors='replace');resources=[]
 rc=dict(chunks(c.get(b'ResL',b'')));rq=rc.get(b'RsRq',bytes(4));rn=rc.get(b'RsNm',b'')
 for i in range(struct.unpack_from('<I',rq)[0]):
  row=struct.unpack_from('<6I',rq,4+i*24);resources.append(rn[row[1]:].split(b'\0')[0].decode(errors='replace'))
 oo=[];raw=[]
 for k,r in chunks(c.get(b'ObjL',b'')):
  if k!=b'FObj':continue
  q=dict(tags(dict(chunks(r))[b'ObjD']));op=struct.unpack('<4I',q['OP']);sa=q.get('SA',bytes(68));f=struct.unpack('<'+'f'*(len(sa)//4),sa)
  obj={'guid':op[0],'hash':hex(op[1]),'name':names.get(op[1],''),'kind':int.from_bytes(q['Ot'],'little'),'parent':int.from_bytes(q.get('PA',bytes(4)),'little'),'resourceIndex':op[3],'resource':resources[op[3]] if op[3]<len(resources) else '', 'position':f[7:10],'pivot':f[4:7],'rotation':f[10:14],'size':f[14:17],'package':name}
  if 'St' in q:obj['text']=q['St'].decode('utf-16le',errors='replace').rstrip('\0')
  oo.append(obj);raw.append(r)
 enrich(oo,raw)
 return {'name':name,'source':source,'nativeHeader':base64.b64encode(header).decode(),'targetRecords':[{'tag':k,'hex':v.hex()} for k,v in tags(c.get(b'Targ',b''))],'typeSizes':[struct.unpack_from('<2I',c[b'TypS'],i) for i in range(0,len(c.get(b'TypS',b'')),8)],'otherChunks':{k.decode('ascii',errors='replace'):base64.b64encode(v).decode() for k,v in c.items() if k not in [b'PkHd',b'TypS',b'ResL',b'ObjL',b'PkgR',b'Targ']},'resourceRequests':[struct.unpack_from('<6I',rq,4+i*24) for i in range(struct.unpack_from('<I',rq)[0])],'objects':oo,'resources':resources,'objectCount':len(oo),'scriptCount':sum(len(o['scripts']) for o in oo),'packageMessages':[{'tag':k,'hex':v.hex()} for k,v in tags(c.get(b'PkgR',b''))],'labels':sorted(set(o['label'] for o in oo if o['label']))}
packages={};package_inventory=[]
for src in ['GLOBAL/InGameB.bun','GLOBAL/InGameSplitScreen.bun','GLOBAL/GLOBALA.BUN','GLOBAL/WIDESCREEN_GLOBAL.BUN','GLOBAL/THINSCREEN_GLOBAL.BUN']:
 bb=(ROOT/src).read_bytes()
 for tag,payload in chunks(bb):
  if tag==struct.pack('<I',0x30203):decoded=payload
  elif tag==struct.pack('<I',0x30210):decoded=decode_wrapper(payload[4:])
  else:continue
  parsed=parse_ui_package(decoded,src)
  if parsed:
   if parsed['name'] not in packages:packages[parsed['name']]=parsed
   package_inventory.append({k:parsed[k] for k in ['name','source','objectCount','scriptCount']})
all_ui_objects=[o for p in packages.values() for o in p['objects']]
textures={};texturemeta=[];fonts={}
def walk(b,start=0,end=None):
 end=len(b) if end is None else end;at=start
 while at+8<=end:
  k,n=struct.unpack_from('<II',b,at)
  if at+8+n>end:break
  yield k,at+8,n
  if k&0x80000000:yield from walk(b,at+8,at+8+n)
  at+=8+n
def dds(w,h,code,pixels):
 hdr=struct.pack('<7I',124,0x81007,h,w,len(pixels),0,1)+bytes(44)+struct.pack('<2I',32,4)+code+bytes(20)+struct.pack('<5I',0x1000,0,0,0,0)
 return Image.open(io.BytesIO(b'DDS '+hdr+pixels)).convert('RGBA')
for fn in ['GLOBAL/HUDTEXRACE.BIN','GLOBAL/InGameB.bun','GLOBAL/InGameA.bun','GLOBAL/HUDS_Custom_00.bin','GLOBAL/GLOBALA.BUN','GLOBAL/GLOBALB.BUN','LANGUAGES/LanguageTextures.bin','GLOBAL/GlobalB.lzc','FRONTEND/FrontB.lzc','GLOBAL/HUDTEXDRAG.BIN','GLOBAL/HUDTEXDRAGSPLIT.BIN','GLOBAL/HUDTEXSPLIT.BIN','GLOBAL/HUDTEXTURESPHOTOFINISH.BIN']:
 b=unpack((ROOT/fn).read_bytes())
 for k,at,size in walk(b):
  if k!=0xb3300000:continue
  entries=list(walk(b,at,at+size));info=next(((a,n) for k,a,n in entries if k==0x33310004),None);arr=next(((a,n) for k,a,n in entries if k==0x33320002),None)
  if not info or not arr:continue
  # Only HUD texture packs; skip world environment packs.
  if fn.endswith('InGameA.bun') and 0x1000<at<0x580000:continue
  pixelbase=(arr[0]+127)&~127
  for p in range(info[0],info[0]+info[1],0x7c):
   rec=b[p:p+0x7c];name=rec[12:36].split(b'\0')[0].decode();key=struct.unpack_from('<I',rec,0x24)[0];place,palplace,length,pallen=struct.unpack_from('<4i',rec,0x30);w,h=struct.unpack_from('<2H',rec,0x44);comp=rec[0x4a];pixels=b[pixelbase+place:pixelbase+place+length]
   try:
    if comp in [0x22,0x24,0x26]:im=dds(w,h,{0x22:b'DXT1',0x24:b'DXT3',0x26:b'DXT5'}[comp],pixels)
    elif comp==0x20:im=Image.frombytes('RGBA',(w,h),pixels[:w*h*4],'raw','BGRA')
    elif comp in [8,0x80,0x81]:
     palette=b[pixelbase+palplace:pixelbase+palplace+pallen];rgba=b''.join(palette[i*4:i*4+4] for i in pixels[:w*h]);im=Image.frombytes('RGBA',(w,h),rgba,'raw','BGRA')
    else:continue
    buf=io.BytesIO();im.save(buf,format='PNG');textures[str(key)]={'name':name,'width':w,'height':h,'tiling':rec[0x4f],'blend':rec[0x56],'alphaBounds':im.getchannel('A').getbbox(),'url':'data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()};texturemeta.append({'name':name,'hash':hex(key),'size':[w,h],'source':fn})
   except Exception as e:raise RuntimeError(f'{fn}:{name}: {e}')

# Skin packs use per-texture streaming compression, including HUFF.
import subprocess
for skinfile in ['GLOBAL/HUDS_Custom_00.bin','LANGUAGES/LanguageTextures.bin']:
 skin=(ROOT/skinfile).read_bytes()
 for tag,at,n in walk(skin):
  if tag!=0x33310003:continue
  for off in range(at,at+n,24):
   key,where,length,expected=struct.unpack_from('<4I',skin,off)
   blob=skin[where:where+length]
   if blob[:4]==b'HUFF':
    work=pathlib.Path('reports/native-mw');(work/'skin-compressed.bin').write_bytes(blob)
    decoder=work/'codec/target/release/decode.exe'
    subprocess.run([str(decoder.resolve()),str((work/'skin-compressed.bin').resolve()),str((work/'skin-decoded.bin').resolve())],check=True)
    raw=(work/'skin-decoded.bin').read_bytes()
   else:raw=unpack(blob)
   assert len(raw)==expected
   rec=raw[-156:-32];name=rec[12:36].split(b'\0')[0].decode();key=struct.unpack_from('<I',rec,0x24)[0];length,pallen=struct.unpack_from('<2i',rec,0x38);w,h=struct.unpack_from('<2H',rec,0x44);comp=rec[0x4a];pixels=raw[:length]
   if comp in [0x22,0x24,0x26]:im=dds(w,h,{0x22:b'DXT1',0x24:b'DXT3',0x26:b'DXT5'}[comp],pixels)
   elif comp in [8,0x80,0x81]:
    palette=raw[length:length+pallen];rgba=b''.join(palette[i*4:i*4+4] for i in pixels[:w*h]);im=Image.frombytes('RGBA',(w,h),rgba,'raw','BGRA')
   else:raise ValueError('unknown skin format')
   buf=io.BytesIO();im.save(buf,format='PNG');textures[str(key)]={'name':name,'width':w,'height':h,'tiling':rec[0x4f],'blend':rec[0x56],'alphaBounds':im.getchannel('A').getbbox(),'url':'data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()};texturemeta.append({'name':name,'hash':hex(key),'size':[w,h],'source':skinfile})

# Original city minimap: assemble the 64 decoded tile images without resampling.
city=Image.new('RGBA',(1024,1024));mapmeta=[]
mb=(ROOT/'TRACKS/L2RA/MINI_MAP.BIN').read_bytes()
for tag,at,n in walk(mb):
 if tag!=0x3a100:continue
 tilepack=decode_wrapper(mb[at:at+n]);entries=list(walk(tilepack));a,sz=next((a,n) for k,a,n in entries if k==0x33310004);pa,ps=next((a,n) for k,a,n in entries if k==0x33320002);rec=tilepack[a:a+124]
 name=rec[12:36].split(b'\0')[0].decode();key=struct.unpack_from('<I',rec,0x24)[0];place=struct.unpack_from('<I',rec,0x30)[0];length=struct.unpack_from('<I',rec,0x38)[0];w,h=struct.unpack_from('<2H',rec,0x44);comp=rec[0x4a];pixels=tilepack[((pa+127)&~127)+place:((pa+127)&~127)+place+length]
 im=dds(w,h,{0x22:b'DXT1',0x24:b'DXT3',0x26:b'DXT5'}[comp],pixels);tile=int(name.rsplit('CHOP',1)[1]);city.paste(im,((tile%8)*128,(tile//8)*128));mapmeta.append({'name':name,'hash':key,'tile':tile})
buf=io.BytesIO();city.save(buf,format='PNG');citydata='data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()
calibration={}
bb=unpack((ROOT/'GLOBAL/GlobalB.lzc').read_bytes())
for tag,at,n in walk(bb):
 if tag!=0x34201:continue
 for off in range(at,at+n,0x120):
  number=struct.unpack_from('<h',bb,off+0x8a)[0]
  if number==2000:calibration={'track':number,'origin':struct.unpack_from('<2f',bb,off+0xac),'widthMetres':struct.unpack_from('<f',bb,off+0xb4)[0]}
localization={};labelnames={}
for filename,target in [('English.bin',localization),('Labels.bin',labelnames)]:
 bb=(ROOT/'LANGUAGES'/filename).read_bytes()
 for tag,at,n in walk(bb):
  if tag!=0x39000:continue
  hpos,count,rpos,spos=struct.unpack_from('<4I',bb,at);hist=struct.unpack_from('<3072H',bb,at+hpos+4)
  for i in range(count):
   key,offset=struct.unpack_from('<2I',bb,at+rpos+i*8);raw=bb[at+spos+offset:].split(b'\0')[0];out=[];j=0
   while j<len(raw):
    value=raw[j];j+=1
    if value>=128:
     value=hist[value]
     if 0<value<128 and j<len(raw):value=hist[value*128+raw[j]-128];j+=1
    out.append(chr(value or 95))
   target[str(key)]=''.join(out)
# Extract original bitmap-font metrics (glyphs remain pixels from the original atlas).
b=b''.join(unpack((ROOT/f).read_bytes()) for f in ['GLOBAL/InGameB.bun','GLOBAL/GLOBALA.BUN','LANGUAGES/English.bin','GLOBAL/GlobalB.lzc','FRONTEND/FrontB.lzc'])
for k,at,n in walk(b):
 if k!=0x30201:continue
 name=b[at:at+256].split(b'\0')[0].decode();texture_name=b[at+256:at+512].split(b'\0')[0].decode();f=b[at+512:at+n]
 if f[:4]!=b'FNTF':continue
 version,count=struct.unpack_from('<2H',f,8);offset=struct.unpack_from('<I',f,0x14)[0];glyphs={}
 for i in range(count):
  g=struct.unpack_from('<HBBHHbb bBHh',f,offset+i*16);glyphs[str(g[0])]=list(g[1:])
 fonts[str(hashname(name))]={'name':name,'nativeData':base64.b64encode(f).decode(),'textureName':texture_name,'textureHash':hashname(texture_name),'glyphs':glyphs,'ascent':f[0x12],'descent':f[0x13]}

# Additional UI packs are searched separately; only use cache entries from these exact source bytes.
import hashlib
additional_sources=set();extra_file=pathlib.Path('reports/native-mw/additional-textures.json')
if extra_file.exists():
 extra=json.loads(extra_file.read_text(encoding='utf-8'))
 if str(extra.get('gameDir','')).casefold()==str(ROOT).casefold():
  for key,tex in extra.get('textures',{}).items():
   source=ROOT/tex['source']
   if source.is_file() and hashlib.sha256(source.read_bytes()).hexdigest()==tex.get('sourceSha256'):
    textures[key]=tex;additional_sources.add(tex['source']);texturemeta.append({'name':tex['name'],'hash':hex(int(key)),'size':[tex['width'],tex['height']],'source':tex['source']})
font_aliases={}
for o in all_ui_objects:
 if o['kind']==2:
  stem=o['resource'].rsplit('.',1)[0];key=str(hashname(stem));prefixed=str(hashname('FONT_'+stem))
  if key not in fonts and prefixed in fonts:font_aliases[key]=prefixed
skinKeys={int(k) for k,v in textures.items() if v['name'].endswith('_00')}
needed={f['textureHash'] for f in fonts.values()}|{hashname('FONT_MW_CUSTOM_NUMBERS')}|skinKeys|{hashname(o['resource'].rsplit('.',1)[0]) for o in all_ui_objects+objects}|{m for o in all_ui_objects+objects for m in o['masks']}|{int(k) for k in fonts}
textures={k:v for k,v in textures.items() if int(k) in needed}
data={'objects':objects,'packages':packages,'localization':localization,'labelNames':labelnames,'minimap':{'url':citydata,'tiles':mapmeta,'calibration':calibration},'textures':textures,'fonts':fonts,'fontAliases':font_aliases,'source':'HUD_SingleRace.fng / retail PC assets','logicalHeight':480}
pathlib.Path('reports/native-mw/package-inventory.json').write_text(json.dumps(package_inventory,indent=2))
(OUT/'assets.json').write_text(json.dumps(data,separators=(',',':')),encoding='utf-8')
pathlib.Path('reports/native-mw/texture-inventory.json').write_text(json.dumps(texturemeta,indent=2))
print('Extracted',len(packages),'packages,',len(all_ui_objects),'objects,',sum(p['scriptCount'] for p in packages.values()),'scripts,',len(textures),'textures and',len(fonts),'bitmap fonts')
manifest={'manifestVersion':1,'id':'widgetgarage.mw.native-reference','name':'MW Native Reference (local assets)','version':'0.1.0','layer':'overlay','feeds':['car'],'rateHz':60,'games':['mw'],'settings':[{'key':'instrument','label':'Reference instrument','type':'select','default':'auto','options':[{'value':k,'label':v} for k,v in [('auto','Automatic'),('freeroam','Free roam'),('gauges','Native gauges'),('circuit','Circuit'),('sprint','Sprint'),('knockout','Lap knockout'),('speedtrap-race','Speedtrap race'),('radar','Detector preview'),('speedbreaker','Speedbreaker'),('pursuit','Busted / Evade'),('cooldown','Cooldown'),('tollbooth','Tollbooth timer'),('speedtrap','Speed-camera popup'),('layout','Reference layout')]]}]}
head=pathlib.Path('tools/native-mw-reference.html').read_text(encoding='utf-8-sig')

# The imported live widget only needs the reference-scene assets; the exhaustive catalog stays local.
core_texture_keys={hashname(o['resource'].rsplit('.',1)[0]) for o in objects}|{m for o in objects for m in o['masks']}|skinKeys|{f['textureHash'] for f in fonts.values()}
widget_data={**data,'packages':{},'labelNames':{},'textures':{k:v for k,v in textures.items() if int(k) in core_texture_keys},'fonts':{k:{field:value for field,value in font.items() if field!='nativeData'} for k,font in fonts.items()}}
html=head+'<script type="application/json" id="nfsu2-widget">'+json.dumps(manifest)+'</script><script type="application/json" id="native-data">'+json.dumps(widget_data,separators=(',',':')).replace('<','\u003c')+'</script><script>'+pathlib.Path('tools/native-mw-engine.js').read_text(encoding='utf-8-sig')+'</script><script>'+pathlib.Path('tools/native-mw-reference.js').read_text(encoding='utf-8')+'</script></html>'
assert len(html.encode('utf-8'))<8*1024*1024,'widget exceeds the documented single-file limit'
(OUT/'index.html').write_text(html,encoding='utf-8')
serve=pathlib.Path('dist/native-mw-reference');serve.mkdir(exist_ok=True,parents=True);(serve/'index.html').write_text(html,encoding='utf-8')
print('Local-only reference:',(OUT/'index.html').resolve())


# Reproducible, machine-readable documentation alongside the visual reference.
import csv,datetime,hashlib
source_files=['speed.exe','GLOBAL/InGameB.bun','GLOBAL/InGameSplitScreen.bun','GLOBAL/GLOBALA.BUN','GLOBAL/GLOBALB.BUN','GLOBAL/InGameA.bun','GLOBAL/GlobalB.lzc','GLOBAL/WIDESCREEN_GLOBAL.BUN','GLOBAL/THINSCREEN_GLOBAL.BUN','GLOBAL/HUDTEXRACE.BIN','GLOBAL/HUDTEXDRAG.BIN','GLOBAL/HUDTEXDRAGSPLIT.BIN','GLOBAL/HUDTEXSPLIT.BIN','GLOBAL/HUDTEXTURESPHOTOFINISH.BIN','GLOBAL/HUDS_Custom_00.bin','FRONTEND/FrontB.lzc','LANGUAGES/English.bin','LANGUAGES/Labels.bin','LANGUAGES/LanguageTextures.bin','TRACKS/L2RA/MINI_MAP.BIN']
summary={'scope':'native in-game UI source inventory, not verified retail game-controller parity','builtAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'gameDir':str(ROOT),'packages':len(packages),'objects':len(all_ui_objects),'scripts':sum(p['scriptCount'] for p in packages.values()),'tracks':sum(len(sc['tracks']) for o in all_ui_objects for sc in o['scripts']),'events':sum(len(sc['events']) for o in all_ui_objects for sc in o['scripts']),'textures':len(textures),'fonts':len(fonts),'strings':len(localization),'mapTiles':len(mapmeta),'mapCalibration':calibration,'standaloneBytes':len(html.encode('utf-8')),'sources':[]}
source_files+=sorted(additional_sources-set(source_files))
for src in source_files:
 payload=(ROOT/src).read_bytes();summary['sources'].append({'file':src,'bytes':len(payload),'sha256':hashlib.sha256(payload).hexdigest()})
for p in packages.values():assert len({o['guid'] for o in p['objects']})==len(p['objects']),p['name']+' duplicate GUIDs'
state_catalog=[{'package':name,'source':p['source'],'objects':[{'guid':o['guid'],'name':o['name'],'hash':o['hash'],'parent':o['parent'],'kind':o['kind'],'resource':o['resource'],'nativeWords':o['words'],'otherTags':o['otherTags'],'flags':o['flags'],'label':o['label'],'labelName':labelnames.get(str(o['label'])),'localizedText':localization.get(str(o['label'])),'scripts':o['scripts'],'messages':o['messages']} for o in p['objects']],'resourceRequests':p['resourceRequests'],'packageMessages':p['packageMessages'],'targetRecords':p['targetRecords'],'nativeHeader':p['nativeHeader'],'typeSizes':p['typeSizes'],'otherChunks':p['otherChunks']} for name,p in packages.items()]
for target in [pathlib.Path('reports/native-mw'),OUT,serve]:
 (target/'reference-summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
 (target/'state-catalog.json').write_text(json.dumps(state_catalog,separators=(',',':')),encoding='utf-8')
 with (target/'object-catalog.csv').open('w',newline='',encoding='utf-8-sig') as file:
  writer=csv.writer(file);writer.writerow(['package','source','guid','nameHash','name','parent','kind','resource','position','pivot','size','quaternion','flags','label','localizedText','scripts'])
  for name,p in packages.items():
   for o in p['objects']:writer.writerow([name,p['source'],o['guid'],o['hash'],o['name'],o['parent'],o['kind'],o['resource'],json.dumps(o['position']),json.dumps(o['pivot']),json.dumps(o['size']),json.dumps(o['rotation']),o['flags'],o['label'],localization.get(str(o['label']),o.get('text','')),len(o['scripts'])])
index='# Extracted native MW package index\n\nGenerated from the supplied local game assets. These are stored UI objects and scripts, not a claim that every retail gameplay controller is emulated.\n\n| Package | Source | Objects | Scripts | Resources |\n|---|---|---:|---:|---:|\n'
for name,p in sorted(packages.items()):index+=f"| {name} | {p['source']} | {len(p['objects'])} | {p['scriptCount']} | {len(p['resources'])} |\n"
index+=f"\nTotal: {summary['packages']} packages, {summary['objects']} objects, {summary['scripts']} scripts, {summary['tracks']} tracks, {summary['events']} stored script events, {summary['textures']} textures, {summary['fonts']} fonts and {summary['strings']} localized strings.\n\nMachine-readable state-catalog.json retains every stored script, event and message record. object-catalog.csv retains object geometry. reference-summary.json records source sizes/digests and map calibration.\n"
index=index.replace(chr(92)+'n',chr(10))
pathlib.Path('docs/MW-NATIVE-PACKAGE-INDEX.md').write_text(index,encoding='utf-8')
for target in [OUT,serve]:(target/'package-index.md').write_text(index,encoding='utf-8')
# Standalone package/state catalog; original assets never enter the published collection.
catalog=pathlib.Path('tools/native-mw-catalog.html').read_text(encoding='utf-8-sig')+'<script type="application/json" id="native-data">'+json.dumps(data,separators=(',',':')).replace('<','\u003c')+'</script><script>'+pathlib.Path('tools/native-mw-engine.js').read_text(encoding='utf-8-sig')+'</script><script>'+pathlib.Path('tools/native-mw-catalog.js').read_text(encoding='utf-8-sig')+'</script></html>'
(OUT/'catalog.html').write_text(catalog,encoding='utf-8');(serve/'catalog.html').write_text(catalog,encoding='utf-8')
from native_mw_docs import document_page
document=pathlib.Path('docs/MW-NATIVE-REFERENCE.md').read_text(encoding='utf-8-sig');dochtml=document_page(document,index)
for target in [OUT,serve]:
 (target/'documentation.html').write_text(dochtml,encoding='utf-8')
 (target/'reference.md').write_text(document,encoding='utf-8')
