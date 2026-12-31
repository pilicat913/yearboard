const allowed=new Set(['view','new_browser','daily_browser','card','template_open','apply','export','system_share','import','template_export'])
export default {
 async fetch(request,env){
 const url=new URL(request.url),path=url.pathname
 if(path==='/api/report'){
   if(request.method!=='GET'||!env.YEARBOARD_STATS_KEY||request.headers.get('X-Yearboard-Report')!==env.YEARBOARD_STATS_KEY)return new Response(null,{status:403})
   const {results}=await env.DB.prepare('SELECT day,event,total FROM yearboard_daily ORDER BY day DESC,event').all()
   return Response.json(results,{headers:{'Cache-Control':'private, no-store'}})
 }
 if(path==='/api/count'){
 if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||request.headers.get('X-Yearboard')!=='1')return new Response(null,{status:403})
 const events=[...new Set(url.searchParams.getAll('e'))]
 if(!events.length||events.some(e=>!allowed.has(e)))return new Response(null,{status:400})
 const day=new Date(Date.now()+28800000).toISOString().slice(0,10)
 await env.DB.batch(events.map(e=>env.DB.prepare('INSERT INTO yearboard_daily(day,event,total) VALUES (?,?,1) ON CONFLICT(day,event) DO UPDATE SET total=total+1').bind(day,'public_'+e)))
 return new Response(null,{status:204})
 }
 if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405})
 const item=assets[path==='/'?'/index.html':path]
 if(!item)return new Response('Not found',{status:404})
 const [mime,b64]=item
 const bytes=Uint8Array.from(atob(b64),s=>s.charCodeAt(0))
 const stream=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))
 return new Response(request.method==='HEAD'?null:stream,{headers:{'Content-Type':mime+'; charset=utf-8','Cache-Control':path==='/'||path.endsWith('.html')?'no-store':'private, max-age=1800','X-Content-Type-Options':'nosniff'}})
 }
}
