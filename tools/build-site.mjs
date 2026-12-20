import {build} from 'vite';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
await build({configFile:false,root,base:'./',publicDir:resolve(root,'mockup/editor2/public'),resolve:{alias:[{find:/^\.\/boot-sets\.js$/,replacement:resolve(root,'mockup/editor2/boot-sets.js')},{find:/^\.\.\/lib\/sources\.js$/,replacement:resolve(root,'mockup/editor2/sources.js')}]},build:{outDir:resolve(root,'dist'),emptyOutDir:true,target:'esnext',rollupOptions:{input:{index:resolve(root,'mockup/editor2/index.html'),editor:resolve(root,'mockup/editor2/editor.html')}}}});
execFileSync(process.execPath,['mockup/editor2/share-pages.mjs','dist',process.env.WIDGET_SITE||'https://botawesome.github.io/nfsu2-widget-garage/'],{cwd:root,stdio:'inherit'});
