"""Streaming SVG structure checks, including very large photographic sources."""
import argparse,hashlib,json,pathlib,xml.etree.ElementTree as ET
p=argparse.ArgumentParser();p.add_argument('folder');a=p.parse_args();out=pathlib.Path(a.folder);manifest=json.loads((out/'manifest.json').read_text(encoding='utf-8'));checks=[]
for e in manifest['entries']:
 path=out/e['svg']
 if path.stat().st_size<=8_000_000:continue
 ids=set();shapes=0
 for event,node in ET.iterparse(path,events=['start','end']):
  if event=='start':
   tag=node.tag.rsplit('}',1)[-1];assert tag not in ['image','text','filter','mask','use','foreignObject'],(path,tag)
   if 'id' in node.attrib:assert node.attrib['id'] not in ids;ids.add(node.attrib['id'])
   if tag in ['path','rect','circle','line','ellipse']:assert node.attrib.get('class');shapes+=1
  else:node.clear()
 checks.append({'svg':e['svg'],'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'shapes':shapes,'uniqueIds':len(ids)})
(out/'large-svg-structure-validation.json').write_text(json.dumps({'method':'Streaming XML parse; no duplicate IDs, forbidden raster/text/filter/mask/reference nodes, or unclassified shapes','checks':checks,'failures':[]},indent=2),encoding='utf-8');print('PASS streaming structure checks for',len(checks),'large source SVGs')
