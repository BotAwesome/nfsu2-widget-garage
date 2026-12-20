"""Read-only inventory of native MW FEng HUD layout (no executable modifications)."""
import pathlib,struct,re,json,math,os
root=pathlib.Path(os.environ.get('NFSMW_GAME_DIR','C:/Games/NFSU 2/Most Wanted Game'))
out=pathlib.Path('reports/native-mw');out.mkdir(parents=True,exist_ok=True)
def chunks(b):
 p=0
 while p+8<=len(b):
  k,n=struct.unpack_from('<II',b,p)
  if p+8+n>len(b): raise ValueError('invalid chunk')
  yield struct.pack('<I',k&0x7fffffff),b[p+8:p+8+n];p+=8+n
def tags(b):
 p=0
 while p+4<=len(b):
  key=b[p:p+2].decode();n=struct.unpack_from('<H',b,p+2)[0]
  if p+4+n>len(b):raise ValueError('invalid tag')
  yield key,b[p+4:p+4+n];p+=4+n
def hashname(s):
 h=0xffffffff
 for c in s.upper().encode():h=(h*33+c)&0xffffffff
 return h
names={hashname(m.group().decode()):m.group().decode() for m in re.finditer(rb'[A-Za-z_][A-Za-z0-9_]{3,70}',(root/'speed.exe').read_bytes())}
b=(root/'GLOBAL/InGameB.bun').read_bytes();off=b.rfind(b'FEn\xe7',0,b.find(b'HUD_SingleRace.fng'));size=struct.unpack_from('<I',b,off+4)[0]
package=dict(chunks(b[off+8:off+8+size]));objects=[]
resources=dict(chunks(package[b'ResL']));resnames=resources[b'RsNm'];rq=resources[b'RsRq'];res=[]
for i in range(struct.unpack_from('<I',rq)[0]):
 row=struct.unpack_from('<6I',rq,4+i*24);res.append(resnames[row[1]:].split(b'\0')[0].decode(errors='replace'))
for k,d in chunks(package[b'ObjL']):
 if k!=b'FObj':continue
 data=dict(tags(dict(chunks(d))[b'ObjD']));op=struct.unpack('<4I',data['OP']);sa=data['SA'];f=struct.unpack('<'+str(len(sa)//4)+'f',sa)
 o={'guid':op[0],'hash':hex(op[1]),'name':names.get(op[1],''),'kind':int.from_bytes(data['Ot'],'little'),'parent':int.from_bytes(data.get('PA',b'\0'*4),'little'),'resourceIndex':op[3],'position':f[7:10],'pivot':f[4:7],'rotation':f[10:14],'size':f[14:17]}
 if 'St' in data:o['text']=data['St'].decode('utf-16le',errors='replace').rstrip('\0')
 o['resource']=res[op[3]] if op[3]<len(res) else ''
 objects.append(o)
(out/'hud-objects.json').write_text(json.dumps({'source':str(root/'GLOBAL/InGameB.bun'),'offset':hex(off),'objects':objects},indent=2))
for o in objects:
 if re.search('breaker|bust|evad|getaway|toll|speedtrap|raceinfo|speedometer',o['name'],re.I):print(o)
print('Objects:',len(objects),'named:',sum(bool(o['name']) for o in objects))
