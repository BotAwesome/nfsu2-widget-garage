"""Extract original HUD assets/layout to a local-only, self-contained reference widget."""
import pathlib,struct,json,re,io,base64,runpy,contextlib
from PIL import Image
ROOT=pathlib.Path('C:/Games/NFSU 2/Most Wanted Game')
OUT=pathlib.Path('reports/native-mw/reference');OUT.mkdir(parents=True,exist_ok=True)
ns=runpy.run_path('tools/inspect-native-mw.py');chunks,tags=ns['chunks'],ns['tags'];package=ns['package'];objects=ns['objects'];hashname=ns['hashname']
# Recover identifiers exposed by public behavior research, then validate against local name hashes.
names=dict(ns['names'])
for src in pathlib.Path('reports/native-mw/source').glob('*.rs'):
 for s in re.findall(r'"([A-Za-z_][A-Za-z0-9_]{2,80})"',src.read_text(encoding='utf-8')):names[hashname(s)]=s
for key in ['INIT','APPEAR','HIDE','LEAVE','SHOW','NORMAL','CHARGED','LOW','WIDESCREENMODE','ENTER','ACTIVATE','DEACTIVATE','SPEEDTRAP_SPEED','BOUNTY_TEXT','COOLDOWN','BUSTED']:
 names[hashname(key)]=key
rawobjects=[d for k,d in chunks(package[b'ObjL']) if k==b'FObj']
def enrich(objects,rawobjects):
 for o,raw in zip(objects,rawobjects):
  cc=list(chunks(raw));d=dict(tags(dict(cc)[b'ObjD']));o['words']=list(struct.unpack('<'+'I'*(len(d['SA'])//4),d['SA']));o['name']=names.get(int(o['hash'],16),o['name']);o['flags']=struct.unpack('<4I',d['OP'])[2]
  o['justify']=int.from_bytes(d.get('Sj',bytes(4)),'little');o['label']=int.from_bytes(d.get('SH',bytes(4)),'little')
  o['masks']=[int.from_bytes(d.get('M'+str(i),bytes(4)),'little') for i in [1,2,3]];o['scripts']=[]
  for key,data in cc:
   if key!=b'Scrp':continue
   sc={'tracks':[]};tr=None
   for t,v in tags(data):
    if t=='Sh':sc.update(dict(zip(['id','length','flags','count'],struct.unpack('<4I',v))))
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
for fn in ['GLOBAL/HUDTEXRACE.BIN','GLOBAL/InGameB.bun','GLOBAL/InGameA.bun','GLOBAL/HUDS_Custom_00.bin','GLOBAL/GLOBALA.BUN','GLOBAL/GLOBALB.BUN','LANGUAGES/LanguageTextures.bin','GLOBAL/GlobalB.lzc','FRONTEND/FrontB.lzc']:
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
    buf=io.BytesIO();im.save(buf,format='PNG');textures[str(key)]={'name':name,'width':w,'height':h,'url':'data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()};texturemeta.append({'name':name,'hash':hex(key),'size':[w,h],'source':fn})
   except Exception as e:raise RuntimeError(f'{fn}:{name}: {e}')

# Skin packs use per-texture streaming compression, including HUFF.
import subprocess
for skinfile in ['GLOBAL/HUDS_Custom_00.bin','LANGUAGES/LanguageTextures.bin']:
 skin=(ROOT/skinfile).read_bytes()
 for tag,at,n in walk(skin):
  if tag!=0x33310003:continue
  for off in range(at,at+n,24):
   key,where,length,expected=struct.unpack_from('<4I',skin,off)
   if skinfile.endswith('LanguageTextures.bin') and key!=hashname('TAC_NUMBERS'):continue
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
   buf=io.BytesIO();im.save(buf,format='PNG');textures[str(key)]={'name':name,'width':w,'height':h,'url':'data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()};texturemeta.append({'name':name,'hash':hex(key),'size':[w,h],'source':skinfile})
# Extract original bitmap-font metrics (glyphs remain pixels from the original atlas).
b=b''.join((ROOT/f).read_bytes() for f in ['GLOBAL/InGameB.bun','GLOBAL/GLOBALA.BUN','LANGUAGES/English.bin'])
for k,at,n in walk(b):
 if k!=0x30201:continue
 name=b[at:at+256].split(b'\0')[0].decode();f=b[at+512:at+n]
 if f[:4]!=b'FNTF':continue
 version,count=struct.unpack_from('<2H',f,8);offset=struct.unpack_from('<I',f,0x14)[0];glyphs={}
 for i in range(count):
  g=struct.unpack_from('<HBBHHbb bBHh',f,offset+i*16);glyphs[str(g[0])]=list(g[1:])
 fonts[str(hashname(name))]={'name':name,'glyphs':glyphs,'ascent':f[0x12],'descent':f[0x13]}
skinKeys={int(k) for k,v in textures.items() if v['name'].endswith('_00')}
needed={hashname('FONT_MW_CUSTOM_NUMBERS')}|skinKeys|{hashname(o['resource'].rsplit('.',1)[0]) for o in objects}|{m for o in objects for m in o['masks']}|{int(k) for k in fonts}
textures={k:v for k,v in textures.items() if int(k) in needed}
data={'objects':objects,'textures':textures,'fonts':fonts,'source':'HUD_SingleRace.fng / retail PC assets','logicalHeight':480}
(OUT/'assets.json').write_text(json.dumps(data,separators=(',',':')),encoding='utf-8')
pathlib.Path('reports/native-mw/texture-inventory.json').write_text(json.dumps(texturemeta,indent=2))
print('Extracted',len(objects),'FEng objects,',len(textures),'textures,',len(fonts),'original bitmap fonts')
manifest={'manifestVersion':1,'id':'widgetgarage.mw.native-reference','name':'MW Native Reference (local assets)','version':'0.1.0','layer':'overlay','feeds':['car'],'rateHz':60,'games':['mw'],'settings':[{'key':'instrument','label':'Reference instrument','type':'select','default':'auto','options':[{'value':k,'label':v} for k,v in [('auto','Automatic'),('freeroam','Free roam'),('gauges','Native gauges'),('circuit','Circuit'),('sprint','Sprint'),('knockout','Lap knockout'),('speedtrap-race','Speedtrap race'),('radar','Detector preview'),('speedbreaker','Speedbreaker'),('pursuit','Busted / Evade'),('cooldown','Cooldown'),('tollbooth','Tollbooth timer'),('speedtrap','Speed-camera popup'),('layout','Reference layout')]]}]}
head=pathlib.Path('tools/native-mw-reference.html').read_text(encoding='utf-8-sig')
html=head+'<script type="application/json" id="nfsu2-widget">'+json.dumps(manifest)+'</script><script type="application/json" id="native-data">'+json.dumps(data,separators=(',',':')).replace('<','\u003c')+'</script><script>'+pathlib.Path('tools/native-mw-reference.js').read_text(encoding='utf-8')+'</script></html>'
(OUT/'index.html').write_text(html,encoding='utf-8')
serve=pathlib.Path('dist/native-mw-reference');serve.mkdir(exist_ok=True,parents=True);(serve/'index.html').write_text(html,encoding='utf-8')
print('Local-only reference:',(OUT/'index.html').resolve())
