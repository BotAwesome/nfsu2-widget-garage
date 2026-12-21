"""Stage the explicitly approved public reference, separately from site releases."""
import json,pathlib,shutil
from native_mw_docs import document_page

root=pathlib.Path(__file__).resolve().parents[1]
source=root/'dist/native-mw-reference'
target=root/'reports/native-mw/public'
target.mkdir(parents=True,exist_ok=True)
base='https://botaweso.me/mw-hud-ref/'
llms_link='<a href="llms.txt">AI reference · llms.txt</a>'
llms_meta='<link rel="alternate" type="text/plain" href="llms.txt" title="AI reference information">'
svg_source=root/'reports/native-mw/svg'
svg_ready=(svg_source/'MW-SVG-Reference.zip').exists() and (svg_source/'validation.json').exists()
svg_link='<a href="svg/">SVG resources &amp; download</a>'
if svg_ready:
 svg_manifest=json.loads((svg_source/'manifest.json').read_text(encoding='utf-8'))
 svg_validation=json.loads((svg_source/'validation.json').read_text(encoding='utf-8'))
 assert not svg_validation['failures'] and svg_validation['count']==len(svg_manifest['entries']),'SVG validation missing or stale'
 shutil.copytree(svg_source,target/'svg',dirs_exist_ok=True)
 svg_page=(target/'svg/index.html').read_text(encoding='utf-8')
 svg_navigation='<nav><a href="../">Native reference</a> · <a href="../documentation.html">Documentation</a> · <a href="../llms.txt">AI reference</a> · <a href="MW-SVG-Reference.zip" download>Download SVG pack (55 MiB ZIP)</a> · <a href="comparison.png">Comparison image</a></nav>'
 font_links=' · '.join('<a href="fonts/'+f['name']+'/complete-charset.svg">'+f['name']+'</a>' for f in svg_manifest['fonts'] if f['textureAvailable'])
 svg_page=svg_page.replace('<h1>MW SVG — original comparisons</h1>','<h1>MW SVG — original comparisons</h1>'+svg_navigation+'<p>4,358 verified SVGs · 2,459 individual object specimens · 894 group inspections · six complete available character sets. Two font atlases (191 nonempty glyphs) and 138 native object records remain unresolved; details are in the inventory.</p><p>Complete available SVG character sheets: '+font_links+'</p>',1)
 (target/'svg/index.html').write_text(svg_page,encoding='utf-8')
files=['index.html','catalog.html','object-catalog.csv','package-index.md','state-catalog.json','state-validation.json']
for name in files:
 content=(source/name).read_text(encoding='utf-8-sig')
 content=content.replace('../native-mw-reference/','./')
 content=content.replace('Local comparison tool.','Native UI comparison tool.')
 if name.endswith('.html'):
  content=content.replace('<meta charset="utf-8">','<meta charset="utf-8">'+llms_meta,1)
  content=content.replace('href="documentation.html">Documentation</a>','href="documentation.html">Documentation</a> · '+llms_link,1)
  if svg_ready:content=content.replace(llms_link,llms_link+' · '+svg_link,1)
 (target/name).write_text(content,encoding='utf-8')
summary=json.loads((source/'reference-summary.json').read_text(encoding='utf-8-sig'))
summary.pop('gameDir',None)
(target/'reference-summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
document=(root/'docs/MW-NATIVE-REFERENCE.md').read_text(encoding='utf-8-sig')
document=document.replace('This local reference','This reference').replace('http://localhost:8788/native-mw-reference/',base)
document=document.replace('The original game pixels and raw extracted data remain local in reports/native-mw and dist/native-mw-reference.','Build outputs are kept in reports/native-mw and dist/native-mw-reference. A separately staged public reference is published at '+base+'.')
document=document.replace('The original images/data are local build outputs.','The original images/data are generated reference outputs, staged separately for this public reference.')
if svg_ready:
 document+='\n\n## SVG resource pack\n\nThe separately published SVG comparison gallery and download are at '+base+'svg/ . The ZIP contains 4,358 verified source-derived SVGs, including 2,459 individual object specimens, 894 group inspections and 780 glyph records. Six available character sets are complete; 191 nonempty glyphs in two missing atlases and 138 native object records remain unresolved.\n\nThese are exact RGBA-region polygon contours of original bitmap pixels, not independently redrawn replacement artwork or recovered outline fonts. Native-grid pixel comparisons cover 31,912,028 pixels with zero observed alpha/color difference. Element and group specimens are compared against the documented reference renderer; bitmap resources and glyphs are compared against decoded source pixels. The ZIP includes original metrics, inventories, comparison PNGs, native state data and the validation report.\n\nConversion details: '+base+'svg/CONVERSION-DETAILS.md\n\nDownload: '+base+'svg/MW-SVG-Reference.zip\n'
(target/'reference.md').write_text(document,encoding='utf-8')
documentation=document_page(document,(source/'package-index.md').read_text(encoding='utf-8-sig'))
documentation=documentation.replace('</nav>',llms_link+'</nav>',1).replace('<meta charset="utf-8">','<meta charset="utf-8">'+llms_meta,1)
if svg_ready:documentation=documentation.replace('</nav>',svg_link+'</nav>',1)
(target/'documentation.html').write_text(documentation,encoding='utf-8')
(target/'llms.txt').write_text((root/'docs/mw-reference/llms.txt').read_text(encoding='utf-8-sig'),encoding='utf-8')
(target/'.htaccess').write_text('Options -Indexes\nDirectoryIndex index.html\n',encoding='utf-8')
assert not any('localhost:8788' in p.read_text(encoding='utf-8') for p in target.iterdir() if p.suffix in ['.html','.md'])
print(f'Public reference staged: {target} ({sum(p.stat().st_size for p in target.rglob("*") if p.is_file()):,} bytes)')
