"""Read-only search for unresolved UI resources in the supplied game's remaining UI/NIS bundles."""
import pathlib,json,struct,io,base64,runpy,contextlib,hashlib
from PIL import Image
with contextlib.redirect_stdout(io.StringIO()):ns=runpy.run_path('tools/build-native-mw-reference.py')
ROOT=ns['ROOT'];D=ns['data'];walk,unpack,dds,decode=ns['walk'],ns['unpack'],ns['dds'],ns['decode_wrapper'];h=ns['hashname']
wanted={h(o['resource'].rsplit('.',1)[0]):o['resource'] for p in D['packages'].values() for o in p['objects'] if o['kind'] in [1,9,11,12] and o['resource'] and str(h(o['resource'].rsplit('.',1)[0])) not in D['textures']}
wanted.update({f['textureHash']:f['textureName'] for f in D['fonts'].values() if str(f['textureHash']) not in D['textures']})
# Keep verified cached resources when a later scan searches newly discovered dependencies.
found={k:t for k,t in D['textures'].items() if t.get('source') and t.get('sourceSha256')};scan=[]
def store(rec,pixels,palette,src):
 key=struct.unpack_from('<I',rec,0x24)[0]
 if key not in wanted:return
 name=rec[12:36].split(b'\0')[0].decode(errors='replace');w,hp=struct.unpack_from('<2H',rec,0x44);comp=rec[0x4a]
 if comp in [0x22,0x24,0x26]:im=dds(w,hp,{0x22:b'DXT1',0x24:b'DXT3',0x26:b'DXT5'}[comp],pixels)
 elif comp==0x20:im=Image.frombytes('RGBA',(w,hp),pixels[:w*hp*4],'raw','BGRA')
 elif comp in [8,0x80,0x81]:im=Image.frombytes('RGBA',(w,hp),b''.join(palette[i*4:i*4+4] for i in pixels[:w*hp]),'raw','BGRA')
 else:return
 buf=io.BytesIO();im.save(buf,format='PNG');found[str(key)]={'name':name,'width':w,'height':hp,'tiling':rec[0x4f],'blend':rec[0x56],'alphaBounds':im.getchannel('A').getbbox(),'source':src,'sourceSha256':source_digest,'url':'data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()};print('FOUND',wanted[key],src)
for folder in ['GLOBAL','FRONTEND','LANGUAGES','NIS']:
 for f in sorted((ROOT/folder).rglob('*')):
  if not f.is_file() or f.suffix.lower() not in ['.bun','.bin','.lzc'] or f.stat().st_size>128*1024*1024:continue
  rel=f.relative_to(ROOT).as_posix()
  try:
   raw_source=f.read_bytes();source_digest=hashlib.sha256(raw_source).hexdigest();b=decode(raw_source);count=0
   for tag,at,n in walk(b):
    if tag!=0xb3300000:continue
    count+=1;entries=list(walk(b,at,at+n));info=next(((a,n) for k,a,n in entries if k==0x33310004),None);arr=next(((a,n) for k,a,n in entries if k==0x33320002),None);stream=next(((a,n) for k,a,n in entries if k==0x33310003),None)
    if info and arr:
     base=(arr[0]+127)&~127
     for off in range(info[0],sum(info),124):
      rec=b[off:off+124];key=struct.unpack_from('<I',rec,0x24)[0]
      if key not in wanted:continue
      pos,pp,size,ps=struct.unpack_from('<4I',rec,0x30);store(rec,b[base+pos:base+pos+size],b[base+pp:base+pp+ps],rel)
    if stream:
     for off in range(stream[0],sum(stream),24):
      key,pos,size,expected=struct.unpack_from('<4I',b,off)
      if key not in wanted:continue
      raw=decode(b[pos:pos+size]);rec=raw[-156:-32];size,ps=struct.unpack_from('<2I',rec,0x38);store(rec,raw[:size],raw[size:size+ps],rel)
   scan.append({'file':rel,'packs':count})
  except Exception as e:scan.append({'file':rel,'error':str(e)})
pathlib.Path('reports/native-mw/additional-textures.json').write_text(json.dumps({'gameDir':str(ROOT),'textures':found},separators=(',',':')),encoding='utf-8')
pathlib.Path('reports/native-mw/resource-search.json').write_text(json.dumps({'scanned':scan,'found':{k:v['source'] for k,v in found.items()},'unresolved':[r for k,r in wanted.items() if str(k) not in found]},indent=2),encoding='utf-8')
print('Searched',len(scan),'bundles;',len(found),'additional original UI textures found')
