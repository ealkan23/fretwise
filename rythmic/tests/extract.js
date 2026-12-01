// Extracts the app script from rythmic/index.html so node can syntax-check and sweep it.
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const m=html.match(/<script>\n\/\* ============ MUSIC CORE[\s\S]*?<\/script>/);
if(!m)throw new Error('script block not found');
const js=m[0].replace(/^<script>\n/,'').replace(/<\/script>$/,'');
fs.writeFileSync(path.join(__dirname,'rw.js'),js);
console.log('wrote rythmic/tests/rw.js',js.length);
