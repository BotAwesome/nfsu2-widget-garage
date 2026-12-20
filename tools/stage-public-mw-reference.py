"""Stage the explicitly approved public reference, separately from site releases."""
import json,pathlib
from native_mw_docs import document_page

root=pathlib.Path(__file__).resolve().parents[1]
source=root/'dist/native-mw-reference'
target=root/'reports/native-mw/public'
target.mkdir(parents=True,exist_ok=True)
base='https://botaweso.me/mw-hud-ref/'
files=['index.html','catalog.html','object-catalog.csv','package-index.md','state-catalog.json','state-validation.json']
for name in files:
 content=(source/name).read_text(encoding='utf-8-sig')
 content=content.replace('../native-mw-reference/','./')
 content=content.replace('Local comparison tool.','Native UI comparison tool.')
 (target/name).write_text(content,encoding='utf-8')
summary=json.loads((source/'reference-summary.json').read_text(encoding='utf-8-sig'))
summary.pop('gameDir',None)
(target/'reference-summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
document=(root/'docs/MW-NATIVE-REFERENCE.md').read_text(encoding='utf-8-sig')
document=document.replace('This local reference','This reference').replace('http://localhost:8788/native-mw-reference/',base)
document=document.replace('The original game pixels and raw extracted data remain local in reports/native-mw and dist/native-mw-reference.','Build outputs are kept in reports/native-mw and dist/native-mw-reference. A separately staged public reference is published at '+base+'.')
document=document.replace('The original images/data are local build outputs.','The original images/data are generated reference outputs, staged separately for this public reference.')
(target/'reference.md').write_text(document,encoding='utf-8')
(target/'documentation.html').write_text(document_page(document,(source/'package-index.md').read_text(encoding='utf-8-sig')),encoding='utf-8')
(target/'.htaccess').write_text('Options -Indexes\nDirectoryIndex index.html\n',encoding='utf-8')
assert not any('localhost:8788' in p.read_text(encoding='utf-8') for p in target.iterdir() if p.suffix in ['.html','.md'])
print(f'Public reference staged: {target} ({sum(p.stat().st_size for p in target.iterdir()):,} bytes)')
