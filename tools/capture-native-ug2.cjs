// Reuse the proven capture/check harnesses with UG2 data and its separate renderer.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const mode=process.argv[2]||'elements',files={elements:'capture-native-mw-elements.cjs',groups:'capture-native-mw-groups.cjs',animation:'check-native-mw-animation.cjs',svg:'check-native-mw-svg.cjs'};
if(!files[mode])throw Error('Expected elements, groups, animation or svg');
let code=fs.readFileSync(path.join(__dirname,files[mode]),'utf8').replaceAll('native-mw','native-ug2').replaceAll('NativeMWEngine','NativeUG2Engine').replaceAll('tools/native-ug2-engine.js','reports/native-ug2/reference/engine.js');
if(mode==='elements'){
 code=code.replace('await engine.load()','await engine.load();engine.rawSpecimen=true');
 code=code.replace(/const aliases=\{[^\n]+\};/,'const aliases={};');
 code=code.replace('const resource=o.previewResource||o.resource;','const resource=engine.resolveResource(o.resource);o.previewResource=resource;');
 code=code.replace("W=texture.width;H=texture.height;", "W=texture.width;H=texture.height;");
 // An untextured native quad is an authored color primitive, not a missing atlas.
 code=code.replace("texture=resource.toUpperCase()==='TRACK_MAP.TGA'?engine.city:engine.images.get(key)","texture=resource==='(Untextured Simple Image)'?{width:1,height:1}:engine.images.get(key)");
}
if(mode==='svg')code=code.replace("e.font==='tac_numbers'","e.font==='lcd_let48'");
process.argv=process.argv.slice(0,2);const entry=path.join(__dirname,'ug2-'+mode+'-harness.cjs');const harness=new Module(entry,module);harness.filename=entry;harness.paths=module.paths;harness._compile(code,entry);
