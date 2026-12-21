const data=JSON.parse(document.getElementById('data').textContent);
let limit=60;const query=document.querySelector('input'),kind=document.querySelector('select');
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){
 const list=data.entries.filter(x=>(kind.value==='all'||x.kind===kind.value)&&x.name.toLowerCase().includes(query.value.toLowerCase()));
 document.getElementById('count').textContent=list.length+' matches';
 document.getElementById('items').innerHTML=list.slice(0,limit).map(x=>{
  const vector=x.bytes>2000000?'<p style="padding:16px 8px;line-height:1.6">Large source-derived SVG<br>'+Math.round(x.bytes/1048576*10)/10+' MiB<br><a href="'+escape(x.svg)+'" download>Download SVG</a><br><small>Automatic preview disabled to keep browser memory bounded.</small></p>':'<img loading="lazy" src="'+escape(x.svg)+'">';
  return '<article><h3>'+escape(x.name)+'</h3><div class="pair"><div><small>Source / reference</small><img loading="lazy" src="'+escape(x.original)+'"></div><div><small>SVG</small>'+vector+'</div></div><p><a href="'+escape(x.svg)+'">SVG</a> · '+x.width+' × '+x.height+' · '+x.paths+' paths</p></article>';
 }).join('');document.querySelector('button').hidden=limit>=list.length;
}
query.oninput=kind.onchange=()=>{limit=60;render()};document.querySelector('button').onclick=()=>{limit+=60;render()};render();
