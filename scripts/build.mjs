import fs from 'node:fs';import path from 'node:path';
const read=p=>fs.readFileSync(p,'utf8');
const html=read('src/index.html').replace('CSS_PLACEHOLDER',()=>read('src/base.css')+read('src/extra.css')+read('src/portal.css')).replace('SCRIPT_PLACEHOLDER',()=>read('src/client.js')+'\n'+read('src/clips.js')+'\n'+read('src/portal.js'));
const pdfAssets={};function collect(dir,prefix=''){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name),key=prefix+e.name;if(e.isDirectory())collect(p,key+'/');else if(key.endsWith('.mjs')||key.endsWith('.js'))pdfAssets[key]={text:fs.readFileSync(p,'utf8')};else pdfAssets[key]={base64:fs.readFileSync(p).toString('base64')}}}collect('vendor/pdfjs');
const worker='const PDF_ASSETS='+JSON.stringify(pdfAssets)+';\nconst HTML='+JSON.stringify(html)+';\nconst IMAGE='+JSON.stringify(fs.readFileSync('src/editorial.webp').toString('base64'))+';\n'+read('worker/access-lock.js')+'\n'+read('worker/backend.js');
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist/server',{recursive:true});fs.writeFileSync('dist/server/index.js',worker);console.log('Worker build ready');
