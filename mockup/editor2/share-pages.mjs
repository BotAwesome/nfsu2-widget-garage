import fs from 'node:fs';
import path from 'node:path';
const out=path.resolve(process.argv[2]);
const read=f=>fs.readFileSync(f,'utf8');
const site=process.argv[3]||'https://botaweso.me/widget-garage-editor/';
const entries=[...read('mockup/editor2/gauges.js').matchAll(/\{ set: '([^']+)', name: '([^']+)'.*?text: '([^']+)'/g)];
const page=name=>read(path.join(out,'mockup/editor2',name+'.html')).replaceAll('../../assets/','./assets/');
const home=page('index').replaceAll('https://botaweso.me/widget-garage-editor/',site).replace('<head>','<head><meta name="wg-static" content="1">');
const editor=page('editor');
const save=(f,s)=>fs.writeFileSync(path.join(out,f),s);
save('index.html',home);
save('editor.html',editor);
for(const [,id,name,detail] of entries){
 const slug=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 if(!fs.existsSync(path.join(out,'share',slug+'.png')))throw Error(slug);
 fs.mkdirSync(path.join(out,slug),{recursive:true});
 for(const [file,source] of [['index.html',home],['editor.html',editor]]){
 const url=site+slug+'/'+(file==='index.html'?'':file);
 const title=name+' – Customise your NFS Underground 2 HUD | Widget Garage';
 const desc=detail+' Customise colours and layout, hide parts and download your HUD for free.';
 const image=site+'share/'+slug+'.png';
 const tags={'og:type':'website','og:url':url,'og:title':title,'og:description':desc,'og:image':image,'og:image:width':'1200','og:image:height':'630','og:image:alt':name+' gauge in Widget Garage','twitter:card':'summary_large_image','twitter:title':title,'twitter:description':desc,'twitter:image':image,description:desc,'wg-set':id};
 const meta=Object.entries(tags).map(([k,v])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+v.replaceAll('&','&amp;').replaceAll('"','&quot;')+'">').join('\n');
 save(slug+'/'+file,source.replace(/<meta (?:name|property)="(?:og:|twitter:|description")[^>]*>/g,'').replace(/<title>.*?<\/title>/,'<base href="../"><title>'+title+'</title>\n'+meta))
 }
}
console.log(entries.length)
