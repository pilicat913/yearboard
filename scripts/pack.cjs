const fs=require('fs'),z=require('zlib')
const assets={}
for(let name of fs.readdirSync('web')){
 const raw=fs.readFileSync('web/'+name)
 assets['/'+name]=[name.endsWith('.html')?'text/html':/\.m?js$/.test(name)?'text/javascript':name.endsWith('.png')?'image/png':'text/plain',z.gzipSync(raw).toString('base64')]
}
fs.writeFileSync('worker/index.js',fs.readFileSync('worker/routes.mjs','utf8')+'\nconst assets='+JSON.stringify(assets))
