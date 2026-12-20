"""Small offline renderer for the reference's deliberately simple Markdown documentation."""
import html,re

def inline(text):
 parts=re.split(r'(`[^`]+`|https?://[^\s<>]+)',text)
 return ''.join('<code>'+html.escape(p[1:-1])+'</code>' if p.startswith('`') else '<a href="'+html.escape(p,quote=True)+'">'+html.escape(p)+'</a>' if p.startswith(('http://','https://')) else html.escape(p) for p in parts)

def render_markdown(text):
 lines=text.lstrip('\ufeff').splitlines();result=[];i=0
 while i<len(lines):
  line=lines[i]
  if not line.strip():i+=1;continue
  if line.startswith('```'):
   i+=1;body=[]
   while i<len(lines) and not lines[i].startswith('```'):body.append(lines[i]);i+=1
   result.append('<pre><code>'+html.escape('\n'.join(body))+'</code></pre>');i+=1;continue
  m=re.match(r'^(#{1,4}) (.+)',line)
  if m:
   level=len(m[1]);slug=re.sub(r'[^a-z0-9]+','-',m[2].lower()).strip('-');result.append(f'<h{level} id="{slug}">'+inline(m[2])+f'</h{level}>');i+=1;continue
  if line.startswith('|') and i+1<len(lines) and re.match(r'^\|[\s:|\-]+$',lines[i+1]):
   header=[c.strip() for c in line.strip('|').split('|')];i+=2;rows=[]
   while i<len(lines) and lines[i].startswith('|'):rows.append([c.strip() for c in lines[i].strip('|').split('|')]);i+=1
   result.append('<div class="table"><table><thead><tr>'+''.join('<th>'+inline(c)+'</th>' for c in header)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+inline(c)+'</td>' for c in row)+'</tr>' for row in rows)+'</tbody></table></div>');continue
  listmatch=re.match(r'^(\- |\d+\. )(.+)',line)
  if listmatch:
   ordered=listmatch[1]!='- ';tag='ol' if ordered else 'ul';rows=[]
   while i<len(lines):
    m=re.match(r'^(\- |\d+\. )(.+)',lines[i])
    if not m or (m[1]!='- ')!=ordered:break
    rows.append('<li>'+inline(m[2])+'</li>');i+=1
   result.append('<'+tag+'>'+''.join(rows)+'</'+tag+'>');continue
  body=[line];i+=1
  while i<len(lines) and lines[i].strip() and not re.match(r'^(#|\||```|\- |\d+\. )',lines[i]):body.append(lines[i]);i+=1
  result.append('<p>'+inline(' '.join(body))+'</p>')
 return '\n'.join(result)

def document_page(markdown,index):
 style='body{background:#12181f;color:#e0e6ed;max-width:1120px;margin:0 auto;padding:32px;font:15px/1.65 system-ui}h1,h2,h3{line-height:1.25;color:#f6cb82;scroll-margin-top:24px}h1{font-size:30px}h2{margin-top:42px;border-top:1px solid #354050;padding-top:24px}a{color:#7ed4ef;overflow-wrap:anywhere}code,pre{font-family:ui-monospace,monospace;font-size:.88em}code{background:#222d39;padding:2px 4px}pre{padding:18px;background:#1a2531;overflow:auto}pre code{padding:0;background:none}.table{overflow:auto}table{border-collapse:collapse;width:100%;font-size:13px}th,td{text-align:left;vertical-align:top;padding:10px;border:1px solid #354050}th{background:#202d3a}nav{display:flex;flex-wrap:wrap;gap:14px;padding-bottom:24px;border-bottom:1px solid #354050}p{overflow-wrap:anywhere}'
 nav='<nav><a href="index.html">Reference scenes</a><a href="catalog.html">All native packages and states</a><a href="object-catalog.csv">Object CSV</a><a href="state-catalog.json">State JSON</a><a href="reference-summary.json">Provenance</a><a href="reference.md">Markdown source</a></nav>'
 return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MW Native UI Reference — Documentation</title><style>'+style+'</style>'+nav+render_markdown(markdown)+'<h2 id="package-inventory">Complete package inventory</h2>'+render_markdown(index)
