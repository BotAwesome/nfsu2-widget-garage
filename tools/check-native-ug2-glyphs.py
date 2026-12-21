"""Independently verify every exported glyph crop against the raw FNTF UV header."""
import base64,io,json,pathlib,struct,hashlib
from PIL import Image
root=pathlib.Path(__file__).resolve().parents[1];out=root/'reports/native-ug2/svg';data=json.loads((root/'reports/native-ug2/reference/assets.json').read_text(encoding='utf-8'));checks=[]
for key,font in data['fonts'].items():
 raw=base64.b64decode(font['nativeData']);inv_u,inv_v=struct.unpack_from('<2f',raw,0x40);count=struct.unpack_from('<H',raw,10)[0];offset=struct.unpack_from('<I',raw,0x14)[0]
 texture=data['textures'][str(font['textureHash'])];atlas=Image.open(io.BytesIO(base64.b64decode(texture['url'].split(',')[1]))).convert('RGBA');sx,sy=atlas.width*inv_u,atlas.height*inv_v
 directory=out/'fonts'/font['name'];metadata=json.loads((directory/'metrics.json').read_text(encoding='utf-8'));by_code={g['codepoint']:g for g in metadata['glyphs']}
 assert len(by_code)==count
 for i in range(count):
  record=struct.unpack_from('<HBBHHbbbBHh',raw,offset+i*16);code=record[0];g=by_code[code];assert g['metrics']==list(record[1:]);w,h,x,y=record[1:5]
  expected=atlas.crop((round(x*sx),round(y*sy),round((x+w)*sx),round((y+h)*sy))) if w*h else Image.new('RGBA',(max(1,round(w*sx)),max(1,round(h*sy))))
  actual=Image.open(out/g['original']).convert('RGBA');assert actual.size==expected.size and actual.tobytes()==expected.tobytes(),f'{font["name"]}/U+{code:04X}: native atlas crop differs'
  checks.append({'font':font['name'],'codepoint':code,'nativeRecord':list(record),'UVHeaderOffset':64,'atlasScale':[sx,sy],'pixels':actual.width*actual.height})
 # Preserve the original FNTF block, including undecoded kerning/flags.
 (directory/'font-native.fntf').write_bytes(raw);metadata.update(atlasUVScale=[inv_u,inv_v],logicalAtlasSize=[1/inv_u,1/inv_v],sourceFile=font['source'],nativeDataSha256=hashlib.sha256(raw).hexdigest());(directory/'metrics.json').write_text(json.dumps(metadata,ensure_ascii=True,indent=2),encoding='utf-8')
(out/'glyph-source-validation.json').write_text(json.dumps({'method':'Independent source FNTF records + UV normalization + decoded atlas pixel crop','checks':checks,'glyphs':len(checks),'fonts':len(data['fonts']),'failures':[]},indent=2),encoding='utf-8')
print('PASS independent original-font validation:',len(checks),'glyphs in',len(data['fonts']),'fonts; HD atlas UV scaling and all native metrics retained')
