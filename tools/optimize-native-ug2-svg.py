"""Bound CSS selector count in high-color SVGs without changing paths or colors."""
import json,pathlib,re,runpy
root=pathlib.Path(__file__).resolve().parents[1];out=root/'reports/native-ug2/svg';ns=runpy.run_path(str(root/'tools/build-native-mw-svg.py'));manifest=json.loads((out/'manifest.json').read_text(encoding='utf-8'));done=0
for entry in manifest['entries']:
 if entry['paths']<=4096:continue
 path=out/entry['svg'];svg=path.read_text(encoding='utf-8')
 if '.ink{' in svg:continue
 names=set(re.findall(r'class="(ink-[0-9a-f]{6}-[0-9a-f]{2})"',svg));palette=[]
 for name in names:
  rgb,alpha=name.removeprefix('ink-').split('-');palette.append({'class':name,'rgba':[int(rgb[i:i+2],16) for i in [0,2,4]]+[int(alpha,16)]})
 svg=re.sub(r'<style>.*?</style>',lambda _: '<style>'+ns['style'](palette)+'</style>',svg,count=1,flags=re.S)
 def classes(m):
  name=m[1];rgb,alpha=name.removeprefix('ink-').split('-');rgba=[int(rgb[i:i+2],16) for i in [0,2,4]]+[int(alpha,16)];return 'class="'+name+' ink '+' '.join(f'{k}-{v}' for k,v in zip('rgba',rgba))+'"'
 svg=re.sub(r'class="(ink-[0-9a-f]{6}-[0-9a-f]{2})"',classes,svg);path.write_text(svg,encoding='utf-8');entry['bytes']=path.stat().st_size;done+=1;print('CSS optimized',entry['svg'],entry['bytes'],flush=True)
(out/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=True,separators=(',',':')),encoding='utf-8');print('Optimized',done,'high-color files; geometry/precision unchanged')
