const $=id=>document.getElementById(id),art=$('art'),modal=$('modal'),panel=$('panel'),files=$('files'),dock=new Image()
let c,slots=[],pics={},data={sig:'相册比我本人记性好。',songs:Array.from({length:4},()=>['',''])},guides=false,db,selected,tm
const ink='#3f3957',mut='#71688a',rose='#e94d86',white='#fff',font='-apple-system,BlinkMacSystemFont,Arial,"Noto Sans CJK SC",sans-serif'
function rounded(ctx,x,y,w,h,r){
 if(ctx.roundRect){ctx.roundRect(x,y,w,h,r);return}
 r=Math.max(0,Math.min(r,w/2,h/2))
 if(!r){ctx.rect(x,y,w,h);return}
 ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()
}
if(!modal.showModal){
 modal.showModal=()=>{modal.open=true;modal.setAttribute('open','');document.body.classList.add('dialogFallback')}
 modal.close=()=>{modal.open=false;modal.removeAttribute('open');document.body.classList.remove('dialogFallback');modal.dispatchEvent(new Event('close'))}
}
function syncHeight(){
 const h=window.visualViewport?.height||window.innerHeight
 document.documentElement.style.setProperty('--screenH',Math.round(h)+'px')
}
syncHeight()
window.addEventListener('resize',syncHeight)
window.visualViewport?.addEventListener('resize',syncHeight)
function pickerHelp(){
 if(!/Android/i.test(navigator.userAgent))return
 const text='没弹出相册？请先备份草稿，再用系统浏览器或 Chrome 打开。'
 const host=modal.open?panel:$('progress')
 if(modal.open){if(!$('pickerHint')){let p=document.createElement('p');p.id='pickerHint';p.textContent=text;host.prepend(p);host.scrollTop=0;modal.scrollTop=0}}
 else host.textContent=text
}

function say(t){$('msg').textContent=t;clearTimeout(tm);tm=setTimeout(()=>$('msg').textContent='',3000)}
function box(x,y,w,h,r,fill,edge){c.beginPath();rounded(c,x,y,w,h,r);c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=.9;c.stroke()}}
function txt(s,x,y,n=13,color=ink,b=500,a='left',max=1200){c.fillStyle=color;c.font=b+' '+n+'px '+font;c.textAlign=a;c.textBaseline='middle';c.fillText(s,x,y,max)}
function line(p,color='#ffffffbe',lw=1){c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.lineWidth=lw;c.strokeStyle=color;c.stroke()}
function grad(x,y,w,h,...colors){let g=c.createLinearGradient(x,y,x+w,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glass(x,y,w,h,r=18){c.save();c.shadowBlur=28;c.shadowOffsetY=8;c.shadowColor='#493a8a3b';box(x,y,w,h,r,grad(x,y,w,h,...[1,.72,.52].map(m=>'rgba(255,255,255,'+m*data.glass/100+')')),'#ffffffca');c.restore()}
function tag(t,x,y){c.font='500 11px '+font;let w=c.measureText(t).width+17;box(x,y,w,18,10,'#42335c87');txt(t,x+w/2,y+9,11,white,500,'center')}
function photo(im,x,y,w,h){let {img,z,u,v}=im,k=im.fit?Math.min(w/img.width,h/img.height):Math.max(w/img.width,h/img.height)*z,W=img.width*k,H=img.height*k;if(im.fit){box(x,y,w,h,0,grad(x,y,w,h,'#ddd9f4','#ada8cd'));u=v=.5}c.drawImage(img,x-(W-w)*u,y-(H-h)*v,W,H)}
let canvasHints=false, cursor=0;function group(i){cursor=i}
function slot(name,x,y,w,h,label='',rad=13){let i=cursor++;c.save()
 if(trans){
   const {dx,dy,sy}=trans
   c.scale(1,1/sy);c.translate(-dx,-dy)
   x+=dx;y=y*sy+dy;h*=sy
   if(i===0||i>=9&&i<=20){const size=Math.min(w,h);x+=(w-size)/2;y+=(h-size)/2;w=h=size}
 }
 slots[i]={name,x,y,w,h,rad};c.save();box(x,y,w,h,rad,grad(x,y,w,h,'#e9e6ff6b','#b9b0df45'),'#ffffffab');c.clip();if(pics[i])photo(pics[i],x,y,w,h);else if(i===9&&coverIds().length===4)coverIds().forEach((id,k)=>coverPart(pics[id],k));else if(canvasHints){let a=Math.min(9,w/7,h/7);line([[x+w/2-a,y+h/2],[x+w/2+a,y+h/2]],white,1.8);line([[x+w/2,y+h/2-a],[x+w/2,y+h/2+a]],white,1.8)}c.restore();c.restore()}
function dots(x,y){['#ff645f','#ffbd42','#36cf63'].forEach((v,i)=>box(x+i*14,y,9,9,5,v))}
const categories=['追星','朋友','上课','美食','旅行','其他'],defaultParts=[26,20,18,15,13,8]
const palettes=[['藤紫','#e8dfff','#a7bafd'],['蜜桃','#ffe4d9','#f3a8bc'],['薄荷','#e1ffeb','#83cdcb'],['晴空','#def6ff','#88aff6'],['奶油','#fff6db','#ffc38f'],['银灰','#f4f5fa','#aab6c9']]
const sets=[[1,2,3,4,5,6,7,8,51],[21,22,23,24,25,26,27,56,57],[28,29,30,31,32,33,58,59,60],[35,36,37,38,52,53,54,55,34],[39,40,41,42,43,44,61,62,63],[45,46,47,48,49,50,64,65,66]]
const labels=['自拍','现场','收藏','日常','朋友','美食']
Object.assign(data,{nick:'My Year',sub:'2026  /  Recap',year:2026,sig:'给今年留个纪念。',titles:['今年的我','演出现场','我的喜欢','日常','朋友','美食','我的足迹','年度歌单','REPLAY 2026','音乐','储存空间'],colors:palettes[0].slice(1),layout:[[9,2],[7,1],[6,0],[9,2],[6,2],[6,0]],pins:['伦敦','巴黎','东京','首尔','上海','曼谷'].map(n=>places.findIndex(p=>p[0]===n)),pinCount:6,bar:[...categories],dock:true,glass:55})
function commit(){save();draw();mini()}
function mini(){let el=$('mini');if(el)el.getContext('2d').drawImage(art,0,0,540,540)}
function field(parent,label,obj,key,max=12){
 const l=document.createElement('label'),el=document.createElement('input')
 l.textContent=label;el.value=obj[key];el.maxLength=max;el.oninput=()=>{obj[key]=el.value;if(obj===data.bar)$('part'+key).parentElement.firstChild.textContent=el.value||key+1;commit()};l.append(el);parent.append(l);return el
}
function settings(){
 if(data.pure){
 openPanel('修改相册标题','<div id=words class=fields></div><button class=on onclick="modal.close()">完成</button>')
 data.photoOrder.forEach((id,pos)=>field($('words'),'第 '+(pos+1)+' 格',data.photoTitles,id,18))
 return
 }

 openPanel('文字与标题','<div id=words class=fields></div><button class=on onclick="modal.close()">完成</button>')
 const w=$('words')
 field(w,'昵称',data,'nick',16);field(w,'昵称下方',data,'sub',24);field(w,'个性签名',data,'sig',32)
 calendar(w)
 ;[...labels,'足迹','歌单标题','歌单小字','音乐侧栏','储存空间'].forEach((n,i)=>field(w,n,data.titles,i,18))
}
function stylePanel(){
 openPanel('桌面与壁纸','<canvas id=mini width=540 height=540 style="max-height:32vh;width:auto;margin-bottom:15px"></canvas><div class=row><button id=autoColor>从照片取色</button><label class=upload>上传壁纸<input hidden type=file id=wallFile accept="image/*"></label></div><p id=palMsg></p><div id=wallTools><label>壁纸模糊<input type=range id=blur min=0 max=25></label><div class=row><button id=toggleWall></button><button id=dropWall>移除壁纸</button></div></div><div id=swatches></div><div class=row><label>左上角<input id=a type=color></label><label>右下角<input id=b type=color></label></div><label>玻璃不透明度<input type=range id=opacity min=20 max=95></label><label><input id=dockToggle type=checkbox style="width:auto"> 显示底部程序坞</label><button onclick="dockPanel()">更换图标</button> <button onclick="modal.close()" class=on>完成</button>')
 function sync(){['a','b'].forEach((id,i)=>{$(id).value=data.colors[i];$(id).oninput=e=>{data.colors[i]=e.target.value;data.wallOn=false;commit();$('toggleWall').textContent="启用壁纸"}})}
 for(let [name,a,b] of palettes){let btn=document.createElement('button');btn.textContent=name;btn.style.background='linear-gradient(125deg,'+a+','+b+')';btn.onclick=()=>{data.colors=[a,b];data.wallOn=false;sync();commit();$('toggleWall').textContent="启用壁纸"};$('swatches').append(btn)}
 wallControls();mini();sync();$('opacity').value=data.glass;$('opacity').oninput=e=>{data.glass=+e.target.value;commit()}
 $('dockToggle').checked=data.dock;$('dockToggle').onchange=e=>{data.dock=e.target.checked;commit()}
}
const cache=new Map()
function pack(W,H,n,h){
 const key=[W,H,n,h].join()
 if(cache.has(key))return cache.get(key)
 let best=Infinity,layout
 for(let transpose of [0,1]){
 let w=transpose?H:W,y=transpose?W:H
 for(let mask=0;mask<1<<(n-1);mask++){
 let rows=[[]]
 for(let i=0;i<n;i++){
 if(i&&mask&(1<<(i-1)))rows.push([])
 const wide=Math.floor((i+1)*h/n)>Math.floor(i*h/n)
 rows[rows.length-1].push((wide!==!!transpose)?1.45:.72)
 }
 let heights=rows.map(r=>(w-8*(r.length-1))/r.reduce((s,v)=>s+v,0))
 let factor=(y-8*(rows.length-1))/heights.reduce((s,v)=>s+v,0)
 let score=0,rects=[],top=0
 rows.forEach((r,j)=>{
 let height=heights[j]*factor,left=0
 for(let a of r){
 let width=a*heights[j],u=width,v=height
 if(a>1&&u/v<1.12)v=u/1.12
 if(a<1&&u/v>.89)u=v*.89
 let x=left+(width-u)/2,t=top+(height-v)/2
 score+=4*(1-u*v/(width*height))+Math.log(u/v/a)**2+0.26*Math.log(n*u*v/(w*y))**2
 rects.push(transpose?[t,x,v,u]:[x,t,u,v]);left+=width+8
 }
 top+=height+8
 })
 if(score<best){best=score;layout=rects}
 }}
 cache.set(key,layout);return layout
}
function album(j,x,y,w,h){
 const [n,l]=data.layout[j]
 pack(w,h,n,l).forEach(([a,b,u,v],i)=>{group(sets[j][i]);slot(labels[j],x+a,y+b,u,v,'',10)})
}
function layoutPanel(j=0){
 if(importing||exporting||wallBusy)return say('请等照片处理完成')
 if(data.pure)return purePanel(j)
 openPanel('调整相册排版','<select id=which></select><canvas width=680 height=440 id=sample></canvas><label>照片总数　<b id=quantity></b><input id=num type=range min=1 max=9></label><label id=ratio></label><input id=wide type=range min=0><p>减少张数会暂时收起末尾的照片，调回原张数即可恢复。横竖比例极端时会保留留白。</p><div class=row><button id=resetLayout>恢复此栏默认</button><button class=on onclick="modal.close()">完成</button></div>')
 data.order.forEach((id,pos)=>{let k=[-1,0,-1,-1,1,2,3,4,5][id];if(k>=0)$('which').add(new Option('第 '+(pos+1)+' 格 · '+tileName(id),k))})
 $('which').value=j;$('which').onchange=e=>{j=+e.target.value;sync()}
 function sync(){
 let [n,h]=data.layout[j];$('quantity').textContent=n+' 张';$('ratio').textContent='横图 '+h+' 张　竖图 '+(n-h)+' 张'
 $('num').value=n;$('wide').max=n;$('wide').value=h
 let a=$('sample'),ctx=a.getContext('2d'),items=sets[j].slice(0,n).map(k=>slots[k]),x=Math.min(...items.map(s=>s.x)),y=Math.min(...items.map(s=>s.y)),w=Math.max(...items.map(s=>s.x+s.w))-x,H=Math.max(...items.map(s=>s.y+s.h))-y,r=Math.min(660/w,420/H)
 ctx.clearRect(0,0,680,440);ctx.drawImage(art,x*art.width/1200,y*art.height/1200,w*art.width/1200,H*art.height/1200,(680-w*r)/2,(440-H*r)/2,w*r,H*r)
 }
 $('num').oninput=$('wide').oninput=()=>{let n=+$('num').value;data.layout[j]=[n,Math.min(n,+$('wide').value),true];commit();sync()}
 $('resetLayout').onclick=()=>{data.layout[j]=[[9,2],[7,1],[6,0],[9,2],[6,2],[6,0]][j];commit();sync()};sync()
}
function mapPanel(){
 openPanel('我的足迹','<label>地点数量　<b id=placeN></b><input id=pn type=range min=1 max=6></label><div id=locations></div><p>国家和地区按参考中心定位，中国省级地点按主要城市定位。地点可重复，照片跟随序号保留。</p><button onclick="modal.close()" class=on>完成</button>')
 function sync(){
 $('locations').replaceChildren();$('placeN').textContent=data.pinCount
 data.pins.slice(0,data.pinCount).forEach((id,i)=>{
 const l=document.createElement('label'),s=document.createElement('select')
 l.textContent='地点 '+(i+1)
 for(let [n,start,end] of [['中国省级地点',0,34],['常用城市',34,43],['国家和地区',43,places.length]]){
 let g=document.createElement('optgroup');g.label=n
 for(let k=start;k<end;k++)g.append(new Option(places[k][0],k))
 s.append(g)}
 s.value=id;s.onchange=()=>{data.pins[i]=+s.value;commit()};l.append(s);$('locations').append(l)
 })}
 $('pn').value=data.pinCount;$('pn').oninput=e=>{data.pinCount=+e.target.value;commit();sync()};sync()
}
function atlas(){
 const points=data.pins.slice(0,data.pinCount).map(id=>places[id]),lat=points.map(p=>p[1]),lon=points.map(p=>p[2])
 const mid=a=>(Math.max(...a)+Math.min(...a))/2,span=a=>Math.max(...a)-Math.min(...a)
 const k=Math.min(12,311/(span(lon)+6),110/(span(lat)+4)),cx=200-mid(lon)*k,cy=607+mid(lat)*k
 glass(18,418,364,364);c.save();box(18,418,364,364,17,'#a6cbec');c.clip();c.translate(cx,cy);c.scale(k,k)
 c.fillStyle='#f1f5fc'
 for(let i=-1;i<=1;i++){c.save();c.translate(360*i,0);c.fill(coast,'evenodd');c.restore()}c.restore()
 tag(data.titles[6],30,429)
 const cards=points.map(([name,lat,lon],i)=>{
 let n=Math.ceil(points.length/2),row=i>=n,total=row?points.length-n:n
 let x=200+(i%n-(total-1)/2)*111,y=row?673:459,u=cx+lon*k,v=cy-lat*k
 line([[x,y+40],[u,v]],'#7863a6',1.6);return {x,y,u,v,name}
 })
 group(15)
 cards.forEach(({x,y,u,v,name})=>{box(u-4,v-4,8,8,4,'#7250ad',white);box(x-42,y-4,84,103,12,white);slot(name,x-38,y,76,76,'',9);txt(name,x,y+87,12,ink,600,'center',77)})
}
function updateConcert(){}


function weights(){return data.parts?.some(v=>v>0)?data.parts:defaultParts}

function cuts(p=Number(data.gap??4)){
 const ratio=p/100, size=1200/(3+2*ratio),gap=size*ratio
 return {size,gap,step:size+gap,p}
}
function paintTile(canvas,source,i,model){
 const k=source.width/1200,{size,step}=model
 canvas.getContext('2d').drawImage(source,(i%3)*step*k,Math.floor(i/3)*step*k,size*k,size*k,0,0,canvas.width,canvas.height)
}
function splitPreview(){
 const m=cuts()
 $('amount').textContent=m.p+'%';$('gap').value=m.p
 for(let n=0;n<2;n++){
 const pos=m.size+n*m.step
 const x=$('col'+n),y=$('row'+n)
 x.style.left=y.style.top=pos/12+'%'
 x.style.width=y.style.height=m.gap/12+'%'
 }
}
function draw(canvas=art,grid=guides,model=grid?cuts():cuts(0),tileIndex=-1){
 canvasHints=canvas===art;c=canvas.getContext('2d');const scale=canvas.width/(tileIndex<0?1200:model.size)
 c.setTransform(scale,0,0,scale,tileIndex<0?0:-(tileIndex%3)*model.step*scale,tileIndex<0?0:-Math.floor(tileIndex/3)*model.step*scale);slots=[]
 box(0,0,1200,1200,0,grad(0,0,1200,1200,...data.colors))
 let haze=c.createRadialGradient(1040,100,0,1040,100,1170);haze.addColorStop(0,'#ffffff99');haze.addColorStop(1,'#ffffff00');box(0,0,1200,1200,0,haze)

 wallDraw();box(0,0,1200,30,0,'#ffffff45')
 c.save();c.translate(17,5);c.scale(.77,.77);c.fillStyle=ink;c.fill(new Path2D('M10 5Q10 1 15 0Q15 4 10 5M18 7Q15 4 10 7C-1 1 -2 17 6 23Q8 23 10 22Q12 22 14 23Q17 23 20 16Q13 12 18 7'));c.restore()
 txt('Finder',44,15,13,ink,700);txt('文件　 编辑　 显示　 前往　 窗口　 帮助',97,15,12)
 box(920,10,21,10,3,'transparent',ink);if(data.battery)box(922,12,17*data.battery/100,6,2,ink);box(942,13,2,4,1,ink)
 for(let r of [3,7,11]){c.beginPath();c.arc(970,21,r,3.9,5.52);c.lineWidth=2;c.strokeStyle=ink;c.stroke()}
 box(998,9,10,10,5,'transparent',ink);line([[1007,18],[1011,22]],ink,2);txt(data.month+'月'+data.day+'日 周'+'日一二三四五六'[new Date(data.year,data.month-1,data.day).getDay()]+'　'+data.time,1182,15,13,ink,500,'right')
 if(data.pure){pureGrid()}else{
 zone(0)
 group(0)
 glass(18,44,364,135);slot('头像',31,58,60,60,'',30)
 txt(data.nick,105,77,22,ink,700,'left',257);txt(data.sub,105,100,12,mut,500,'left',257)
 let sig=Array.from(data.sig||''),mid=sig.length>26?Math.ceil(sig.length/2):sig.length
 txt(sig.slice(0,mid).join(''),31,sig.length>26?135:145,12,ink,500,'left',336)
 if(sig.length>26)txt(sig.slice(mid).join(''),31,155,12,ink,500,'left',336)
 glass(18,191,364,191);txt('一 二 三 四 五 六 七 八 九 十 十一 十二'.split(' ')[data.month-1]+'月',32,210,13,rose,700);txt(data.year,364,210,11,mut,500,'right')
 ;[...'一二三四五六日',...Array((new Date(data.year,data.month-1,1).getDay()+6)%7).fill(''),...Array.from({length:new Date(data.year,data.month,0).getDate()},(_,i)=>i+1)].forEach((n,i)=>{let x=53+i%7*49,y=226+Math.floor(i/7)*13.6;if(n===data.day)box(x-8,y-8,16,16,8,rose);txt(n,x,y,10.5,n===data.day?white:i%7>=5?mut:ink,500,'center')})
 line([[31,314],[369,314]],'#77639433')
 txt(data.year+' '+data.titles[10],31,329,11,ink,650,'left',206)
 let colors=['#a28aeb','#f3a1bf','#78b6ee','#ffc28d','#83d4c6','#c7c5da'],x=31
 c.save();box(x,342,338,10,5,white);c.clip();let total=weights().reduce((a,b)=>a+b,0);weights().forEach((v,i)=>{let w=v*338/total;if(w)box(x,342,Math.max(1,w-1),10,0,colors[i]);x+=w});c.restore()
 data.bar.forEach((v,i)=>{let x=31+57*i;box(x,364,5,5,3,colors[i]);txt(v,x+8,367,10,mut,500,"left",46)})

 zone(1)
 pane(418,44,364,338,data.titles[0])
 if(data.layout[0][2])album(0,430,84,340,286)
 else [[3,1],[4,5],[2,6],[8,7,51]].forEach((ids,col)=>ids.forEach((id,row)=>{
   group(id)
   if(col<3)slot('自拍',430+82*col,84+147*row,74,139,'',10)
   else slot('自拍',676,[84,168,294][row],94,[76,118,76][row],'',10)
 }))
 zone(2)
 glass(818,44,364,338);dots(832,59);txt(data.titles[9],880,60,11,mut,600,'left',230)
 group(9);slot('年度专辑',830,76,88,88,'',10)
 txt(data.titles[8],933,91,11,rose,700,'left',230);txt(data.titles[7],933,116,22,ink,700,'left',230);txt('▶ 播放　　 ⇄ 随机',933,146,12,rose)
 data.songs.slice(0,4).forEach(([t,a],i)=>{
   let y=173+i*43
   slot('歌曲封面',830,y,36,36,'',6)
   txt(t||'歌曲名称',877,y+18,14,ink,550,'left',138)
   txt(a||'歌手',1024,y+18,13,mut,500,'left',114)
   txt('♡',1153,y+18,15,rose)
   if(i<3)line([[876,y+39.5],[1167,y+39.5]],'#8a78a32b')
 })
 txt('◀◀    Ⅱ    ▶▶',830,367,11);box(905,365,260,4,2,'#ffffffaa');box(905,365,91,4,2,rose)
 zone(3)
 atlas()
 zone(4)
 pane(418,418,364,364,data.titles[1])
 if(data.layout[1][2])album(1,430,458,340,312);else{
 group(21);slot('演唱会 LIVE',430,458,240,135,'',10)
 box(430,608,3,12,1,ink);box(436,608,3,12,1,ink)
 box(449,612,221,4,2,'#ffffffda');box(449,612,83,4,2,rose);box(527,609,10,10,5,rose,white)
 ;[[430,635,75,135],[513,635,75,135],[596,635,74,135],[678,458,92,99],[678,565,92,98],[678,671,92,99]].forEach(p=>slot('演唱会 LIVE',...p,'',9))
 }
 zone(5)
 pane(818,418,364,364,data.titles[2]);txt('♥',1156,438,14,rose)
 if(data.layout[2][2])album(2,830,458,340,312);else{group(28);[[830,458,108,152],[946,458,108,152],[1062,458,108,152],[830,618,108,152],[946,618,108,152],[1062,618,108,152]].forEach(p=>slot('个人收藏',...p,'',10))
 }
 const panels=[
  ['LIFE','日常',[35,36,37,38,52,53,54,55,34]],
  ['US','朋友合照',[39,40,41,42,43,44]],
  ['YUM','年度美食',[45,46,47,48,49,50]]
 ]
 panels.forEach(([title,name,ids],j)=>{
 zone(6+j)
   let x=18+400*j
   pane(x,818,364,299,data.titles[j+3])
   if(data.layout[j+3][2])return album(j+3,x+12,858,340,247)
   if(j===0){
     const daily=[[0,0,79,111],[87,0,79,111],[174,0,79,111],[261,0,79,111],
       [0,119,72,128],[80,119,72,128],[160,119,100,60],[160,187,100,60],[268,119,72,128]]
     daily.forEach(([dx,dy,w,h],i)=>{group(ids[i]);slot(name,x+12+dx,858+dy,w,h,'',10)})
     return
   }
   const widths=[
     [[162,81,81],[81,81,162]],
     [[108,108,108],[108,108,108]]
   ][j-1]
   const height=(247-8*(widths.length-1))/widths.length
   ids.forEach((id,i)=>{
     const row=Math.floor(i/3), col=i%3
     const left=widths[row].slice(0,col).reduce((sum,w)=>sum+w+8,x+12)
     group(id);slot(name,left,858+(height+8)*row,widths[row][col],height,'',10)
   })
 })
 endZone()
 }
 if(data.dock)drawDock()
 if(grid && canvas===art)splitPreview()
 if(canvas===art){
   syncModes();updateConcert()
   const old=Object.keys(pics).filter(k=>slots[k]&&!pics[k].original)
   $('quality').hidden=!old.length
   $('legacy').textContent=markOld?'隐藏标记':old.length+' 张旧照片仅有预览图 · 查看位置'
   if(markOld)for(const k of old){if(!slots[k])continue;let {x,y,w,h,rad}=slots[k];box(x,y,w,h,rad,'#f5934820','#fc782c');box(x+2,y+2,17,17,9,'#d6561a');txt('旧',x+10.5,y+10,10,white,600,'center')}
 }
 $('count').textContent=data.year+'　·　'+slots.filter((s,i)=>pics[i]).length+' / '+slots.filter(Boolean).length+' 张照片'
}
let markOld=false,importing=false,exporting=false,refill=false
$('legacy').onclick=()=>{markOld=!markOld;draw()}
let pending=0;function requestPreview(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;draw()})}
$('gap').oninput=e=>{data.gap=+e.target.value;requestPreview()}
$('gap').onchange=()=>save()

$('closePanel').onclick=()=>modal.close()
function openPanel(t,html,editing=false){
 modal.classList.toggle('editing',editing)
 $('done').hidden=!editing
 $('done').onclick=null
 $('closePanel').textContent=editing?'取消调整':'关闭'
 $('title').textContent=t;panel.innerHTML=html;if(!modal.open){modal.showModal();if(document.activeElement?.tagName==='INPUT')document.activeElement.blur()}panel.scrollTop=0;modal.scrollTop=0}
$('guide').onclick=()=>{guides=!guides;$('guide').classList.toggle('on',guides);$('guide').setAttribute('aria-pressed',guides);$('guide').textContent=guides?'返回整张':'九宫格预览';document.body.classList.toggle('preview',guides);draw()}
function storageWarning(){status('自动保存失败，请备份');
 $('status').textContent='草稿未能保存，请在离开前导出。'
 say('当前修改仅在本页保留，请先导出')
}
function load(src){return new Promise((ok,no)=>{let i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src})}
const icons=['访达','Safari','信息','照片','FaceTime','备忘录','音乐','Pages','App Store','YouTube','Chrome','KakaoTalk',...brands.map(a=>a[0])]
const presetDock=Array.from({length:12},(_,i)=>i)
const defaults={month:12,day:31,time:'23:59',battery:86,apps:presetDock.slice(),blur:6,wallOn:false}
Object.assign(data,defaults)
const initial=JSON.parse(JSON.stringify(data))
data.labelVersion=2
const seq=()=>Array.from({length:9},(_,i)=>i)
const baseTitles=['个人资料','今年的我','年度歌单','我的足迹','演出现场','我的喜欢','日常','朋友','美食']
const validOrder=a=>Array.isArray(a)&&a.slice().sort().join(',')==='0,1,2,3,4,5,6,7,8'&&a.every(Number.isInteger)
function initModes(o){
 for(let k of ['order','photoOrder'])if(!validOrder(o[k]))o[k]=seq()
 if(!Array.isArray(o.counts)||o.counts.length!==9||o.counts.some(n=>!Number.isInteger(n)||n<1||n>9))o.counts=Array(9).fill(1)
 if(!Array.isArray(o.turns)||o.turns.length!==9||o.turns.some(n=>![0,1].includes(n)))o.turns=Array(9).fill(0)
 if(!Array.isArray(o.photoTitles)||o.photoTitles.length!==9||o.photoTitles.some(t=>typeof t!=='string'||t.length>50))o.photoTitles=['日常','今年的我','风景','旅行','最爱的一张','我的喜欢','美食','朋友','随手拍']
 o.pure=o.pure===true
}
initModes(data)
const active=()=>data.pure?data.photoOrder:data.order
function tileName(id){return data.pure?(data.photoTitles[id]||'相册 '+(id+1)):data.titles[[-1,0,7,6,1,2,3,4,5][id]]||baseTitles[id]}
let trans=null
function endZone(){if(trans){c.restore();trans=null}}
function zone(id){
 endZone()
 const pos=data.order.indexOf(id),a=Math.floor(id/3),b=Math.floor(pos/3),ys=[44,418,818],hs=[338,364,299],sy=hs[b]/hs[a]
 trans={dx:400*(pos%3-id%3),dy:ys[b]-sy*ys[a],sy}
 c.save();c.translate(trans.dx,trans.dy);c.scale(1,sy)
}
function setMode(pure){
 if(importing||exporting||wallBusy)return say('请等照片处理完成')
 data.pure=pure;commit()
}
function syncModes(){
 const pure=data.pure
 document.body.classList.toggle('photosOnly',pure)
 $('desktopMode').setAttribute('aria-pressed',String(!pure));$('photoMode').setAttribute('aria-pressed',String(pure))
 $('settingsLabel').textContent=pure?'修改相册标题':'昵称、日期与标题'
 $('intro').textContent=pure?'纯照片九宫格':'我的年度桌面'
}
function miniCell(a,pos){
 const m=guides?cuts():cuts(0),k=art.width/1200
 a.width=a.height=240
 a.getContext('2d').drawImage(art,(pos%3)*m.step*k,Math.floor(pos/3)*m.step*k,m.size*k,m.size*k,0,0,240,240)
}
function arrange(){
 if(importing||exporting||wallBusy)return say('请等照片处理完成')
 openPanel('交换九格位置','<p id=instruction role=status></p><div id=orderGrid></div><div class=row><button id=undo>撤销</button><button id=resetOrder>默认顺序</button><button class=on onclick="modal.close()">完成</button></div>')
 const list=active(),stack=[]
 let first=-1
 function paint(){
 $('instruction').textContent=first<0?'先点想移动的一格，再点目标位置，两格就会互换。':'已选「'+tileName(list[first])+'」，点另一格交换，再点自己取消。'
 $('orderGrid').replaceChildren()
 list.forEach((id,pos)=>{
 const b=document.createElement('button'),a=document.createElement('canvas'),label=document.createElement('span')
 miniCell(a,pos);label.textContent=tileName(id);b.setAttribute('aria-pressed',String(first===pos))
 b.setAttribute('aria-label','第'+(pos+1)+'格 '+label.textContent);b.append(a,label)
 b.onclick=()=>{
 if(first<0){first=pos;paint();return}
 if(first!==pos){stack.push(list.slice());[list[first],list[pos]]=[list[pos],list[first]];commit()}
 first=-1;paint()
 }
 $('orderGrid').append(b)
 })
 $('undo').disabled=!stack.length
 }
 $('undo').onclick=()=>{if(stack.length){list.splice(0,9,...stack.pop());first=-1;commit();paint()}}
 $('resetOrder').onclick=()=>{stack.push(list.slice());list.splice(0,9,...seq());first=-1;commit();paint()}
 paint()
}
 function pane(x,y,w,h,title){glass(x,y,w,h,18);dots(x+14,y+15);txt(title,x+w/2,y+20,14,ink,650,'center',w-115)}
function pureGrid(){
 for(const [pos,id] of data.photoOrder.entries()){
 const band=Math.floor(pos/3),x=18+400*(pos%3),y=[44,418,818][band],height=[338,364,299][band]
 pane(x,y,364,height,data.photoTitles[id])
 group(67+id*9)
 const n=data.counts[id],turn=data.turns[id],rows=Math.ceil(n/Math.ceil(Math.sqrt(n))),g=8
 const W=turn?height-52:340,H=turn?340:height-52,h=(H-g*(rows-1))/rows
 for(let row=0;row<rows;row++){
 const count=Math.floor(n/rows)+(row<n%rows?1:0),w=(W-g*(count-1))/count
 for(let col=0;col<count;col++){
 const u=(w+g)*col,v=(h+g)*row
 slot('第 '+(pos+1)+' 格',x+12+(turn?v:u),y+40+(turn?u:v),turn?h:w,turn?w:h,'',10)
 }}
 }
}
function purePanel(pos=0){
 openPanel('调整相册排版','<select id=which aria-label="选择位置"></select><canvas id=pureMini></canvas><label>这格放 <b id=quantity></b> 张照片<input id=num type=range min=1 max=9></label><div class=row><button id=flip>横竖互换</button><button id=allCount>九格用相同排版</button></div><p>减少张数会收起多出的照片，调回原张数即可恢复。</p><button class=on onclick="modal.close()">完成</button>')
 const ids=data.photoOrder
 ids.forEach((id,i)=>$('which').add(new Option('第 '+(i+1)+' 格 · '+tileName(id),i)))
 $('which').value=pos
 function paint(){
 const n=data.counts[ids[pos]]
 $('quantity').textContent=$('num').value=n;$('flip').disabled=[1,4,9].includes(n)
 miniCell($('pureMini'),pos)
 }
 $('which').onchange=e=>{pos=+e.target.value;paint()}
 $('num').oninput=e=>{data.counts[ids[pos]]=+e.target.value;commit();paint()}
 $('flip').onclick=()=>{data.turns[ids[pos]]^=1;commit();paint()}
 $('allCount').onclick=()=>{data.counts.fill(data.counts[ids[pos]]);data.turns.fill(data.turns[ids[pos]]);commit();paint()}
 paint()
}


function updateTitles(draft){
 initModes(draft)
 if(draft.labelVersion===2)return draft
 const old=['ME','LIVE','LOVE','LIFE','US','YUM','PLACES']
 draft.titles=draft.titles.map((t,i)=>t===old[i]?initial.titles[i]:t)
 draft.labelVersion=2
 return draft
}
let wallpaper=null,backdrop=null,lastBlur,wallBusy=false
function icon(ctx,id,x,y,d,custom){
 ctx.save();ctx.beginPath();rounded(ctx,x,y,d,d,d*.26);ctx.clip()
 if(custom)ctx.drawImage(custom,x,y,d,d);else if(id<12)vector(ctx,id,x,y,d)
 else{
 const [name,bg,path]=brands[id-12];ctx.fillStyle=bg
 if(name==='Instagram'){let g=ctx.createLinearGradient(x,y+d,x+d,y);['#ffbc48','#f83256','#8238da'].forEach((v,i)=>g.addColorStop(i/2,v));ctx.fillStyle=g}
 ctx.fillRect(x,y,d,d);ctx.translate(x+d*.14,y+d*.14);ctx.scale(d*.03,d*.03)
 ctx.fillStyle=['#FFCD00','#FFFC00','#FAE100','#FFFFFF'].includes(bg.toUpperCase())?'#221f22':'white';ctx.fill(new Path2D(path))
 }
 ctx.restore()
}
let applied=false
async function metric(...events){
 try{
 const q=new URLSearchParams();events.forEach(e=>q.append('e',e))
 return (await fetch('/api/count?'+q,{method:'POST',headers:{'X-Yearboard':'1'},keepalive:true})).ok
 }catch{return false}
}
async function visit(){
 const day=new Date(Date.now()+28800000).toISOString().slice(0,10),ev=['view']
 if(/^#yb1-/.test(location.hash))ev.push('template_open')
 try{
 const last=localStorage.getItem('yb-public-view-v1')
 if(!last)ev.push('new_browser')
 if(last!==day)ev.push('daily_browser')
 if(await metric(...ev))localStorage.setItem('yb-public-view-v1',day)
 }catch{await metric(...ev.slice(0,ev.includes('template_open')?2:1))}
}
function vector(t,i,x,y,d){
 if(i===9||i===11){icon(t,i===9?21:24,x,y,d);return}
 t.save();t.translate(x,y);t.scale(d/100,d/100)
 const fill=(col)=>{t.fillStyle=col;t.fill()}
 const draw=(str,col)=>{t.fillStyle=col;t.fill(new Path2D(str))}
 const stroke=(str,col,w)=>{t.strokeStyle=col;t.lineWidth=w;t.lineCap='round';t.stroke(new Path2D(str))}
 function disc(a,b,r,col){t.beginPath();t.arc(a,b,r,0,Math.PI*2);fill(col)}
 function bg(a,b){let g=t.createLinearGradient(0,0,0,100);g.addColorStop(0,a);g.addColorStop(1,b);t.fillStyle=g;t.fillRect(0,0,100,100)}
 bg('#fff','#ececf4')
 if(i===0){
 bg('#8edbff','#1385fa');draw('M57 0H100V100H61Q50 79 53 56H38Q40 28 57 0','#eef6ff')
 stroke('M24 28v9M74 28v9M18 62Q49 87 82 62','#152950',5)
 }else if(i===1){
 disc(50,50,45,'#0ba6fb');disc(50,50,42,'#1886f6')
 for(let j=0;j<48;j++){t.save();t.translate(50,50);t.rotate(j*Math.PI/24);stroke('M0 -42V-'+(j%2?39:34),'#fff',1.35);t.restore()}
 draw('M17 83L44 44L56 56Z','#fff');draw('M83 17L44 44L56 56Z','#ff384d')
 }else if(i===2||i===4){
 bg('#72f878','#0ac044')
 if(i===2)draw('M24 84L31 72C-5 53 15 17 50 17C100 17 103 78 50 78L43 77Z','#fff')
 else draw('M21 25H53Q65 25 65 37V63Q65 75 53 75H21Q10 75 10 64V36Q10 25 21 25M70 41L90 28V72L70 59Z','#fff')
 }else if(i===3){
 for(let j=0;j<8;j++){t.save();t.translate(50,50);t.rotate(j*Math.PI/4);t.beginPath();t.ellipse(0,-23,12,21,0,0,Math.PI*2);t.globalAlpha=.82;fill(['#ff9d00','#ff492b','#ef1663','#a044c3','#3b79ff','#00babe','#78ce0b','#ffdc00'][j]);t.restore()}
 }else if(i===5){
 t.fillStyle='#ffcb25';t.fillRect(0,0,100,29);for(let y of [34,54,74])stroke('M0 '+y+'h100','#c3c4d0',1.5)
 }else if(i===6){
 bg('#ff6577','#fb174b');draw('M36 28L75 20V67C75 83 49 84 53 71Q55 65 68 64V36L43 41V76C43 90 17 90 21 77Q23 71 36 70Z','#fff')
 }else if(i===7){
 bg('#ffb13b','#f36b00');draw('M22 72L68 18Q80 9 82 24L30 78L18 82Z','#fff');stroke('M35 83H81','#fff',3)
 }else if(i===8){
 bg('#47caff','#006afa');stroke('M42 19L50 33M59 19L23 81M59 48L78 81M17 63H55M67 63H83','#fff',9)
 }else if(i===10){
 for(let j=0;j<3;j++){t.save();t.translate(50,50);t.rotate(j*2*Math.PI/3);draw('M0 -20H40A45 45 0 0 0 -40 -20L-17 10Z',['#ed4135','#ffcb37','#25a95b'][j]);t.restore()}
 disc(50,50,23,'#fff');disc(50,50,19,'#4285f4')
 }
 t.restore()
}
let customs=Array(12).fill(null)
function appName(j){return data.appNames?.[j]||icons[data.apps[j]]}
async function hydrate(o){
 const a=o.customIcons||Array(12).fill('')
 if(!Array.isArray(a)||a.length!==12||!a.every(v=>typeof v==='string'&&(!v||/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v))))throw Error()
 if(o.appNames&&(!Array.isArray(o.appNames)||o.appNames.length!==12||o.appNames.some(v=>typeof v!=='string'||v.length>20)))throw Error()
 return Promise.all(a.map(src=>src?load(src):null))
}
function drawDock(){
 glass(295,1131,610,57,18)
 const show=data.showNames===true
 ;[305,346,414,460,506,552,598,644,690,747,820,861].forEach((x,i)=>{
 icon(c,data.apps[i],x,show?1135:1142,34,customs[i])
 if(show)txt(appName(i),x+17,1179,10,ink,600,'center',39)
 })
}
function dockPanel(){
 openPanel('程序坞','<p>先点上方要换的图标，再点下方喜欢的图标就可以啦～</p><div id=chosen class=iconset></div><div class=row><label class=upload>上传图标<input hidden id=localLogo type=file accept="image/*"></label><input id=appTitle maxlength=16 aria-label="App 名字" placeholder="App 名字"></div><label><input type=checkbox style="width:auto" id=names> 在桌面图标下显示名称</label><small id=dockMsg>上传的图标和名称只保存在草稿中，模板链接不会带走。</small><div id=available class=iconset></div><div class=row><button id=original>恢复默认</button><button class=on onclick="stylePanel()">完成</button></div>')
 let pos=0
 data.appNames=data.appNames||Array(12).fill('');data.customIcons=data.customIcons||Array(12).fill('')
 function tile(parent,id,caption,fn,highlight,img){
 const btn=document.createElement('button'),a=document.createElement('canvas');a.width=a.height=144;icon(a.getContext('2d'),id,0,0,144,img)
 btn.classList.toggle('picked',highlight);btn.append(a,caption);btn.onclick=fn;btn.title=caption;$(parent).append(btn)
 }
 function paint(){
 if(!$('chosen'))return
 $('chosen').replaceChildren();data.apps.forEach((id,i)=>tile('chosen',id,appName(i),()=>{pos=i;paint()},pos===i,customs[i]))
 $('appTitle').value=data.appNames[pos];$('appTitle').placeholder=icons[data.apps[pos]];$('names').checked=!!data.showNames
 }
 $('appTitle').oninput=e=>{data.appNames[pos]=e.target.value;$('chosen').children[pos].lastChild.textContent=appName(pos);commit()}
 $('names').onchange=e=>{data.showNames=e.target.checked;commit()}
 $('localLogo').onchange=async e=>{
 const file=e.target.files[0],j=pos;if(!file||wallBusy)return
 wallBusy=true;let im
 try{
 im=await decodeOriginal(file);const a=document.createElement('canvas'),side=Math.min(im.width,im.height);a.width=a.height=192
 a.getContext('2d').drawImage(im,(im.width-side)/2,(im.height-side)/2,side,side,0,0,192,192)
 data.customIcons[j]=a.toDataURL('image/png');customs[j]=await load(data.customIcons[j])
 if(!data.appNames[j])data.appNames[j]=Array.from(file.name.replace(/\.[^.]+$/,'')).slice(0,10).join('')
 data.dock=true;commit();paint()
 }catch{if($('dockMsg'))$('dockMsg').textContent='未能读取，请试试 JPG 或 PNG。'}finally{wallBusy=false;e.target.value='';im?.close?.()}
 }
 paint();icons.forEach((name,i)=>tile('available',i,name,()=>{data.apps[pos]=i;data.dock=true;data.appNames[pos]=data.customIcons[pos]='';customs[pos]=null;commit();paint()},false))
 $('original').onclick=()=>{data.apps=presetDock.slice();data.appNames.fill('');data.customIcons.fill('');customs.fill(null);commit();paint()}
}
function calendar(w){
 w.insertAdjacentHTML('beforeend','<label>日历高亮日期<input id=datePick type=date min="2000-01-01" max="2035-12-31"></label><label>菜单栏时间<input id=clock type=time></label><label>电量 <output id=percent></output><input id=battery type=range min=0 max=100></label>')
 const day=$('datePick')
 day.value=[data.year,data.month,data.day].map(x=>String(x).padStart(2,'0')).join('-')
 day.onchange=()=>{if(!day.value||!day.validity.valid)return;const prev=data.year;[data.year,data.month,data.day]=day.value.split('-').map(Number)
 if(prev!==data.year){if(data.sub===prev+'  /  Recap')data.sub=data.year+'  /  Recap';if(data.titles[8]==='REPLAY '+prev)data.titles[8]='REPLAY '+data.year;settings()}
 commit()}
 $('clock').value=data.time;$('clock').onchange=e=>{if(e.target.value){data.time=e.target.value;commit()}}
 $('battery').value=data.battery;$('percent').textContent=data.battery+'%';$('battery').oninput=e=>{data.battery=+e.target.value;$('percent').textContent=data.battery+'%';commit()}
}
function wallDraw(){
 if(!data.wallOn||!wallpaper)return
 if(!backdrop||lastBlur!==data.blur){
 const a=document.createElement('canvas'),img=wallpaper.img
 const size=data.blur?Math.round(1000/(1+data.blur*1.3)):Math.min(2400,img.width)
 a.width=a.height=size;let ctx=a.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,size,size)
 if(data.blur){let step=Math.min(5,data.blur*.36)
 for(let axis of [0,1]){
 let tmp=document.createElement('canvas');tmp.width=tmp.height=size;let t=tmp.getContext('2d')
 for(let v=-5;v<=5;v++){t.globalAlpha=1/(v+6);t.drawImage(a,axis?v*step/5:0,axis?0:v*step/5)}
 ctx.drawImage(tmp,0,0)
 }}
 backdrop=a;lastBlur=data.blur
 }
 c.drawImage(backdrop,0,0,1200,1200);c.fillStyle='#ffffff32';c.fillRect(0,0,1200,1200)
}
function extract(){
 let images=slots.map((s,i)=>pics[i]?.img).filter(Boolean)
 if(!images.length&&wallpaper)images=[wallpaper.img]
 if(!images.length){$('palMsg').textContent='先添加一张照片或壁纸，就能从中取色。';return}
 let a=document.createElement('canvas');a.width=a.height=24;const t=a.getContext('2d'),bins=new Map()
 for(let img of images){
 t.drawImage(img,0,0,24,24);let bytes=t.getImageData(0,0,24,24).data
 for(let i=0;i<bytes.length;i+=4){
 const rgb=Array.from(bytes.slice(i,i+3)),hi=Math.max(...rgb),lo=Math.min(...rgb),key=rgb.map(n=>n>>5).join()
 const sample=bins.get(key)||{sum:[0,0,0],n:0,score:0};sample.n++;sample.score+=.04+((hi-lo)/100)**2;rgb.forEach((v,j)=>sample.sum[j]+=v);bins.set(key,sample)
 }}
 const top=Array.from(bins.values()).sort((a,b)=>b.score-a.score).map(v=>v.sum.map(n=>n/v.n)),first=top[0],second=top.find(v=>Math.hypot(...v.map((n,j)=>first[j]-n))>115)||top[1]||first
 data.colors=[first,second].map((rgb,i)=>'#'+rgb.map(n=>Math.round(n*(i?.53:.28)+255*(i?.47:.72)).toString(16).padStart(2,'0')).join(''))
 data.wallOn=false;commit();stylePanel();$('palMsg').textContent='已从照片中提取两种颜色，调亮后用作背景。'
}
function wallControls(){
 $('autoColor').onclick=extract
 $('wallFile').onchange=async e=>{
 const file=e.target.files[0];if(!file||wallBusy)return
 wallBusy=true;let img
 try{
 $('palMsg').textContent='正在读取壁纸…';img=await decodeOriginal(file)
 const side=Math.min(img.width,img.height),a=document.createElement('canvas');a.width=a.height=Math.min(2400,side)
 a.getContext('2d').drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,a.width,a.height)
 const b=await blob(a);wallpaper={blob:b,img:await decodeOriginal(b)};backdrop=null;data.wallOn=true;save('wall');commit();if(modal.open&&$('wallFile'))stylePanel()
 }catch{if($('palMsg'))$('palMsg').textContent='无法读取壁纸，请试试 JPG 或 PNG。'}finally{img?.close?.();wallBusy=false}
 }
 $('wallTools').hidden=!wallpaper;$('toggleWall').textContent=data.wallOn?'切回配色':'启用壁纸'
 $('toggleWall').onclick=()=>{data.wallOn=!data.wallOn;commit();stylePanel()}
 $('dropWall').onclick=()=>{wallpaper=backdrop=null;data.wallOn=false;save('wall');commit();stylePanel()}
 $('blur').value=data.blur;$('blur').oninput=e=>{data.blur=+e.target.value;data.wallOn=true;commit();$('toggleWall').textContent='切回配色'}
}
let pendingSaves=0,failedKeys=new Set(),ready=false
function status(msg){$('saved').textContent=msg}
function save(k='info',second){
 const keys=second===undefined?[k]:[k,second]
 let tx
 try{
 if(!db)throw Error()
 tx=db.transaction('draft','readwrite');const s=tx.objectStore('draft')
 status('正在自动保存…');pendingSaves++
 tx.onabort=()=>{pendingSaves--;keys.forEach(key=>failedKeys.add(key));storageWarning()}
 tx.oncomplete=()=>{pendingSaves--;keys.forEach(key=>failedKeys.delete(key));if(!pendingSaves&&!failedKeys.size){$('status').textContent='';status('已自动保存到本机')}}
 for(const k of keys){
 if(k==='info')s.put(data,k)
 else if(k==='wall'){if(wallpaper)s.put(wallpaper.blob,k);else s.delete(k)}
 else if(!pics[k])s.delete(k)
 else{const {img,...o}=pics[k];s.put(o,k)}
 }
 }catch{if(tx)tx.abort();keys.forEach(key=>failedKeys.add(key));storageWarning()}
}
async function restore(){
 document.querySelector('main').inert=true;status('读取本机草稿…')
 try{
 db=await new Promise((ok,no)=>{let r=indexedDB.open('yearboard01',1);r.onupgradeneeded=()=>r.result.createObjectStore('draft');r.onerror=no;r.onsuccess=()=>ok(r.result)})
 let list=await new Promise((ok,no)=>{let a=[],r=db.transaction('draft').objectStore('draft').openCursor();r.onerror=no;r.onsuccess=()=>{const v=r.result;if(!v)return ok(a);a.push([v.key,v.value]);v.continue()}})
 for(let [k,v] of list){
 try{
 if(k==='info'){data={...data,...updateTitles(v)};customs=await hydrate(data)}
 else if(k==='wall')wallpaper={blob:v,img:await decodeOriginal(v)}
 else pics[k]={...v,img:await decodeOriginal(v.blob)}
 }catch{failedKeys.add(k)}
 }
 status(failedKeys.size?'部分照片未能恢复，请检查草稿':list.length?'已恢复本机草稿':'自动保存已开启')
 }catch{storageWarning()}finally{ready=true;document.querySelector('main').inert=false;draw();offerTemplate()}
}
function backup(){
 const parts=[],items=[]
 function add(b){parts.push(b);return [b.size,b.type]}
 for(let [i,p] of Object.entries(pics))items.push([Number(i),p.z,p.u,p.v,!!p.fit,add(p.blob),p.original?add(p.original):null])
 let wall=wallpaper?add(wallpaper.blob):null
 const head=new Blob([JSON.stringify({data,items,wall})])
 return new File(['YB01'+String(head.size).padStart(8,'0'),head,...parts],'Yearboard-'+data.year+'-'+Date.now()+'.yearboard',{type:'application/octet-stream'})
}
const validLayout=a=>Array.isArray(a)&&a.length===6&&a.every(l=>Array.isArray(l)&&[2,3].includes(l.length)&&Number.isInteger(l[0])&&Number.isInteger(l[1])&&l[0]>=1&&l[0]<=9&&l[1]>=0&&l[1]<=l[0]&&(l[2]===true||l.length===2))
const validApps=a=>Array.isArray(a)&&a.length===12&&a.every(id=>Number.isInteger(id)&&icons[id])
function validate(o){
 function matches(a,b){
 if(Array.isArray(b))return Array.isArray(a)&&a.length===b.length&&b.every((v,i)=>matches(a[i],v))
 return typeof a===typeof b&&(typeof a!=='string'||a.length<512)
 }
 if(!o||!Object.keys(initial).every(k=>k==='layout'?validLayout(o[k]):k==='songs'?Array.isArray(o.songs)&&[4,5].includes(o.songs.length)&&o.songs.every(row=>matches(row,initial.songs[0])):matches(o[k],initial[k]))||!validApps(o.apps)||!o.colors.every(v=>/^#[a-f0-9]{6}$/i.test(v))||!o.pins.every(id=>Number.isInteger(id)&&places[id])||!Number.isInteger(o.pinCount)||o.pinCount<1||o.pinCount>6||o.blur<0||o.blur>25||o.month<1||o.month>12||o.year<2000||o.year>2035||!(o.gap===undefined||typeof o.gap==='number'&&o.gap>=0&&o.gap<=6)||o.parts!==undefined&&!matches(o.parts,defaultParts))throw Error()
}
async function parseDraft(f){
 const tag=await f.slice(0,12).text();if(!/^YB01\d{8}$/.test(tag))throw Error()
 let offset=12+Number(tag.slice(4));if(offset>6000000)throw Error()
 const {data:o,items,wall}=JSON.parse(await f.slice(12,offset).text());validate(o);updateTitles(o)
 function read([size,type]){
 if(!Number.isSafeInteger(size)||size<1||typeof type!=='string'||offset+size>f.size)throw Error()
 const b=f.slice(offset,offset+size,type);offset+=size;return b
 }
 const photos={}
 if(!Array.isArray(items)||items.length>148)throw Error()
 for(let [i,z,u,v,fit,b,a] of items){
 if(!Number.isInteger(i)||i<0||i>147||photos[i]||![z,u,v].every(Number.isFinite)||z<1||z>4||u<0||u>1||v<0||v>1)throw Error()
 const blob=read(b);photos[i]={z,u,v,fit:!!fit,blob,original:a?read(a):null,img:await decodeOriginal(blob)}
 }
 const bg=wall?{blob:read(wall)}:null;if(bg)bg.img=await decodeOriginal(bg.blob)
 if(offset!==f.size)throw Error()
 return {o,photos,bg,logos:await hydrate(o)}
}
async function replaceDraft({o,photos,bg,logos}){
 if(!db)throw Error()
 await new Promise((ok,no)=>{
 let tx=db.transaction('draft','readwrite'),s=tx.objectStore('draft')
 tx.onabort=no;tx.oncomplete=ok
 try{s.clear();s.put(o,'info');if(bg)s.put(bg.blob,'wall')
 for(let [i,{img,...p}] of Object.entries(photos))s.put(p,Number(i))}catch(e){tx.abort();no(e)}
 })
 customs=logos;data=o;pics=photos;wallpaper=bg;backdrop=null;failedKeys.clear();$('status').textContent='';status('已恢复并保存草稿');draw()
}
let resource
function linkFile(el,f){
 if(resource)URL.revokeObjectURL(resource);resource=URL.createObjectURL(f);el.href=resource;el.download=f.name
}
function drafts(){
 if(importing||exporting||wallBusy)return say('请等照片处理完成')
 openPanel('我的草稿','<p>编辑后会自动保存到当前浏览器。换设备前请下载备份，文件包含两种模式的照片、壁纸和已收起的照片，仅供自己保管。</p><div class=row><a class=on id=backup>下载草稿</a><button id=saveFile>存到文件</button></div><p id=weight></p><hr><label>恢复 .yearboard 文件<input id=restore type=file></label><p id=readMsg></p><button hidden id=useDraft class=on>确认替换当前草稿</button>')
 const f=backup();linkFile($('backup'),f);$('weight').textContent='备份大小 '+(f.size/1048576).toFixed(1)+' MB'
 $('saveFile').onclick=async()=>{try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')$('weight').textContent='浏览器不支持系统分享，请点「下载草稿」。'}}
 $('restore').onchange=async e=>{
 let f=e.target.files[0],msg=$('readMsg'),btn=$('useDraft');btn.hidden=true;if(!f)return
 e.target.disabled=true;msg.textContent='正在核对照片和排版…'
 try{let d=await parseDraft(f);msg.textContent=d.o.year+' 年 · '+Object.keys(d.photos).length+' 张照片。恢复将替换本机草稿，建议先备份。';btn.hidden=false
 btn.onclick=async()=>{btn.disabled=true;$('closePanel').disabled=true;modal.oncancel=e=>e.preventDefault()
 try{await replaceDraft(d);modal.close()}catch{msg.textContent='无法保存，原草稿已保留。请检查浏览器储存空间。'}finally{$('closePanel').disabled=false;modal.oncancel=null;btn.disabled=false}}
 }catch{msg.textContent='文件不完整或格式不对，原草稿没有改变。'}finally{e.target.disabled=false}
 }
}
function templateURL(){
 let token=data.colors.join('').replace(/#/g,'')+data.layout.map(([n,h,b])=>''+n+h+Number(!!b)).join('')+data.apps.map((id,i)=>(customs[i]?i:id).toString(36)).join('')+data.glass+Number(data.dock)
 token+='-'+Number(data.pure)+active().join('')+(data.pure?data.counts.join('')+data.turns.join(''):'')
 return 'https://yearboard-studio.sunsetlotus9.chatgpt.site/#yb1-'+token
}
function offerTemplate(){
 if(!ready||!/^#yb1-[a-f0-9]{12}\d{18}[a-z0-9]{12}\d{2}[01](?:-(?:0[0-8]{9}|1[0-8]{9}[1-9]{9}[01]{9}))?$/i.test(location.hash))return
 const [v,extra]=location.hash.slice(5).split('-'),layout=v.slice(12,30).match(/.../g).map(([n,h,b],i)=>b==='1'?[+n,+h,true]:initial.layout[i]),apps=[...v.slice(30,42)].map(k=>parseInt(k,36))
 if(!validLayout(layout)||!validApps(apps))return
 const target={colors:['#'+v.slice(0,6),'#'+v.slice(6,12)],layout,apps,glass:+v.slice(42,44),dock:v.endsWith('1'),wallOn:false}
 const pure=extra?.[0]==='1',order=extra?[...extra.slice(1,10)].map(Number):seq()
 if(!validOrder(order))return
 if(pure){delete target.layout;Object.assign(target,{pure,photoOrder:order,counts:[...extra.slice(10,19)].map(Number),turns:[...extra.slice(19)].map(Number)})}
 else Object.assign(target,{pure,order})
 $('invite').querySelector('p').textContent=pure?'收到纯照片模板。套用后切换到纯照片模式，保留你的照片。':'收到桌面模板。套用后更新桌面排版、配色和程序坞，保留照片和文字。'
 $('invite').hidden=false
 $('accept').onclick=()=>{Object.assign(data,target);{customs.forEach((im,i)=>{if(im)data.apps[i]=i});customs.fill(null);delete data.appNames;delete data.customIcons}applied=true;metric('apply');commit();dismiss()}
 function dismiss(){$('invite').hidden=true;history.replaceState(null,'',location.pathname+location.search)}
 $('decline').onclick=dismiss
}
window.addEventListener('hashchange',offerTemplate)
function shareCard(){
 if(importing||exporting||wallBusy)return say('请等照片处理完成')
 const url=templateURL(),q=qrcode(0,'M');q.addData(url);q.make()
 let a=document.createElement('canvas'),p=document.createElement('canvas')
 a.width=1440;a.height=1800;p.width=p.height=1320
 try{
 draw(p,false,cuts(0))
 let t=a.getContext('2d'),g=t.createLinearGradient(0,0,1440,1800)
 g.addColorStop(0,data.colors[0]);g.addColorStop(1,data.colors[1]);t.fillStyle=g;t.fillRect(0,0,1440,1800);t.fillStyle='#ffffffcd';t.fillRect(0,0,1440,1800)
 t.save();t.beginPath();rounded(t,60,60,1320,1320,38);t.clip();t.drawImage(p,60,60);t.restore()
 t.fillStyle=ink;t.font='bold 78px '+font;t.fillText('Yearboard',69,1545)
 t.font='500 36px '+font;t.fillText(data.year+'  /  扫码做你的同款九宫格',72,1626)
 t.fillStyle=mut;t.font='bold 61px '+font;t.fillText('Design by',72,1721,320);t.font='26px '+font;t.fillText('Threads：imyouryeon913',408,1694);t.fillText('小红书：霹雳小猫',408,1730)
 let n=q.getModuleCount(),unit=Math.floor(330/(n+8)),size=unit*(n+8),x=1380-size,y=1590-Math.floor(size/2)
 t.fillStyle='white';t.fillRect(x,y,size,size);t.fillStyle='#19192a'
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))t.fillRect(x+(j+4)*unit,y+(i+4)*unit,unit,unit)
 }finally{draw()}
 return a
}
async function shareTemplate(){
 let a=shareCard();if(!a)return
 openPanel('生成模板分享图','<img id=poster alt="点击查看完整分享图"><p>请确认预览中没有不想公开的内容。扫码可套用排版，不会传送原图或私人文字。</p><div class=row><button class=on id=sendPic disabled>分享图片</button><button id=savePic disabled>保存图片</button></div><p id=tip>正在准备高清图片…</p>')
 const el=$('poster')
 try{
 const f=new File([await blob(a,.98)],'Yearboard-card.jpg',{type:'image/jpeg'})
 if(!el.isConnected)return
 const src=a.toDataURL('image/jpeg',.98)
 el.src=src;metric('card');$('tip').textContent='点图片可放大，也可以长按存到相册。'
 function full(){
 openPanel('保存分享图','<p id=tip>长按下方原图，选择「存储图像」。</p><img id=fullCard alt="高清分享图"><div class=row><button class=on id=sendPic>系统分享</button><a id=saveJpg>下载 JPG</a></div>')
 $('fullCard').src=src;linkFile($('saveJpg'),f)
 $('saveJpg').onclick=()=>{$('tip').textContent='若没有弹出下载，请长按原图，或点系统分享。';modal.scrollTop=0}
 $('sendPic').onclick=send
 }
 async function send(){
 try{if(!navigator.share||navigator.canShare&&!navigator.canShare({files:[f]}))throw Error()
 await navigator.share({files:[f]});metric('system_share')
 }catch(e){if(e.name!=='AbortError'){if(el.isConnected)full();if($('tip'))$('tip').textContent='当前窗口不支持系统分享，请长按原图保存。'}}
 }
 el.onclick=full;$('savePic').disabled=$('sendPic').disabled=false;$('sendPic').onclick=send
 $('savePic').onclick=()=>{full();if(/iPhone|iPad|Android/i.test(navigator.userAgent))send();else $('saveJpg').click()}
 }catch{if(el.isConnected)panel.textContent='分享图生成失败，请关闭其他页面后重试。'}
}
function profile(){
 openPanel('个签与储存空间','<label>个性签名<input id=sig maxlength=32 placeholder="写一句想留给今年的话"></label><p>拖动调整每一项的相对占比，桌面只显示色块。</p>'+categories.map((name,i)=>'<label style="display:grid;align-items:center;grid-template-columns:52px 1fr">'+name+'<input type=range min=0 max=100 id=part'+i+'></label>').join('')+'<div class=row><button id=resetParts>默认配色占比</button><button class=on onclick="modal.close()">完成</button></div>')
 $('sig').value=data.sig||'';$('sig').oninput=()=>{data.sig=$('sig').value;save();draw()}
 const bars=document.createElement("div");bars.className="fields";panel.prepend(bars);data.bar.forEach((_,i)=>field(bars,"分类 "+(i+1),data.bar,i,5));
 function sync(){categories.forEach((_,i)=>{let el=$('part'+i);el.parentElement.firstChild.textContent=data.bar[i]||i+1;el.value=weights()[i];el.oninput=()=>{let a=weights().slice();a[i]=+el.value;if(!a.some(Boolean)){el.parentElement.firstChild.textContent=data.bar[i]||i+1;el.value=weights()[i];return}data.parts=a;save();draw()}})}
 $('resetParts').onclick=()=>{data.parts=defaultParts.slice();sync();save();draw()};sync()
}
function music(){
 openPanel('年度歌单','<p>点左边选封面，四张会自动拼成歌单大图。也可以在桌面上单独换大图。</p><div id=tracks></div><button class=on onclick="modal.close()">完成</button>')
 data.songs.slice(0,4).forEach((song,i)=>{
 const row=document.createElement('div'),id=10+i
 row.className='song'
 row.innerHTML='<button aria-label="第'+(i+1)+'首歌的封面"></button><div><input placeholder="歌曲名称" aria-label="歌曲名称"><input placeholder="歌手" aria-label="歌手"></div>'
 const b=row.querySelector('button')
 if(pics[id]){
 const a=document.createElement('canvas');a.width=a.height=160
 const prev=c;c=a.getContext('2d');try{photo(pics[id],0,0,160,160)}finally{c=prev}
 b.append(a);b.onclick=()=>edit(id)
 }else{b.textContent='＋';b.onclick=()=>choose(id)}
 Array.from(row.querySelectorAll('input')).forEach((el,j)=>{el.value=song[j];el.oninput=()=>{song[j]=el.value;save();draw()}})
 $('tracks').append(row)
 })
 if(data.songs[4]?.some(Boolean)||pics[14]){
 const wrap=document.createElement('details')
 wrap.innerHTML='<summary>旧草稿中还保留了第 5 首</summary><p></p><select aria-label="与哪首互换"><option value="0">第 1 首</option><option value="1">第 2 首</option><option value="2">第 3 首</option><option value="3">第 4 首</option></select><button>互换歌曲和封面</button>'
 wrap.querySelector('p').textContent=(data.songs[4]||[]).filter(Boolean).join(' · ')||'已保留旧封面'
 wrap.querySelector('button').onclick=()=>{
 const k=Number(wrap.querySelector('select').value),i=k+10,other=data.songs[4]||['','']
 data.songs[4]=data.songs[k];data.songs[k]=other
 const old=pics[i];if(pics[14])pics[i]=pics[14];else delete pics[i]
 if(old)pics[14]=old;else delete pics[14]
 save(i);save(14);commit();music()
 }
 $('tracks').append(wrap)
 }
}
art.onclick=e=>{let r=art.getBoundingClientRect(),x=(e.clientX-r.left)*1200/r.width,y=(e.clientY-r.top)*1200/r.height;if(guides){let m=cuts();if(x%m.step>m.size||y%m.step>m.size)return}let i=slots.findIndex(s=>s&&x>=s.x&&x<s.x+s.w&&y>=s.y&&y<s.y+s.h);if(i>=10&&i<=13&&!pics[i])music();else if(i>=0){if(pics[i])edit(i);else choose(i)}else{
 const pos=Math.min(2,Math.floor(y/400))*3+Math.min(2,Math.floor(x/400)),id=data.order[pos]
 if(data.pure)return purePanel(pos)
 if(y<35||y>1122)return
 if(id===0)settings();else if(id===2)music();else if(id===3)mapPanel();else layoutPanel([-1,0,-1,-1,1,2,3,4,5][id])
 }}
function albumCells(i){
 if(i>=67){const base=67+Math.floor((i-67)/9)*9;return seq().map(j=>base+j)}
 if(i>=10&&i<=13)return [10,11,12,13]
 if(i>=15&&i<=20)return [15,16,17,18,19,20]
 return sets.find(ids=>ids.includes(i))||[i]
}
function available(i){
 return albumCells(i).filter(j=>slots[j]&&!pics[j]).sort((a,b)=>slots[a].y-slots[b].y||slots[a].x-slots[b].x)
}
function pickAlbum(){
 if(importing||exporting||wallBusy)return say('请等照片处理完成')
 openPanel('想把照片放在哪儿？','<p>点一个相册选照片，只填这个相册的空位。</p><div id=orderGrid class=targets></div>')
 active().forEach((id,pos)=>{
 const index=[0,1,10,15,21,28,35,39,45][id]
 const free=available(data.pure?67+id*9:index)
 const b=document.createElement('button'),a=document.createElement('canvas'),name=document.createElement('span'),amount=document.createElement('small')
 miniCell(a,pos)
 name.textContent=!data.pure&&id===0?'头像':!data.pure&&id===2?'歌曲封面':tileName(id)
 amount.textContent=free.length?'可放 '+free.length+' 张':'已满'
 b.disabled=!free.length;b.append(a,name,amount);b.onclick=()=>choose(free[0]);$('orderGrid').append(b)
 })
}

function choose(i,keep=false){if(importing||exporting||wallBusy)return say('请稍等，照片正在处理');refill=keep;selected=i;files.multiple=!keep&&!pics[i]&&available(i).length>1;files.value='';(modal.open?modal:document.body).append(files);files.click();clearTimeout(choose.timer);choose.timer=setTimeout(()=>{if(!files.files.length&&!importing&&document.visibilityState==='visible')pickerHelp()},2200)}
const blob=(can,q=.95)=>new Promise((ok,no)=>can.toBlob(b=>b?ok(b):no(Error('图片生成失败')),'image/jpeg',q))
let heifReady
async function readHeif(file){
 const bytes=new Uint8Array(await file.arrayBuffer())
 if(!/heic|heix|heif|mif1|hevc|msf1/.test(String.fromCharCode(...bytes.slice(8,36))))throw Error('unsupported')
 heifReady=heifReady||import('./heif.mjs').then(m=>m.default())
 const lib=await heifReady,decoder=new lib.HeifDecoder(),images=decoder.decode(bytes)
 try{
   const frame=images[0],width=frame.get_width(),height=frame.get_height()
   if(!width||!height||width*height>52000000)throw Error('dimensions')
   const rgba=await new Promise((yes,no)=>frame.display({width,height,data:new Uint8ClampedArray(width*height*4)},v=>v?yes(v.data):no(Error('HEIC'))))
   return await createImageBitmap(new ImageData(rgba,width,height))
 }finally{images.forEach(img=>img.free());decoder.decoder?.delete?.()}
}
async function preparePhoto(file,i,keep){
 const canvas=document.createElement('canvas')
 let image,previewURL
 try{
   image=await decodeOriginal(file)
   const s=slots[i],scale=Math.min(1,Math.min(navigator.deviceMemory<=3?520:820,Math.max(320,3*Math.max(s.w,s.h)))/Math.max(image.width,image.height))
   canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale))
   const ctx=canvas.getContext('2d')
   if(!ctx)throw Error('memory')
   ctx.drawImage(image,0,0,canvas.width,canvas.height)
   const preview=await blob(canvas)
   previewURL=URL.createObjectURL(preview)
   const crop=keep&&pics[i]?pics[i]:{fit:i===21,z:1,u:.5,v:.5}
   return {img:await load(previewURL),blob:preview,original:file.slice(0,file.size,file.type),fit:crop.fit,z:crop.z,u:crop.u,v:crop.v}
 }finally{canvas.width=canvas.height=1;image?.close?.();image?.removeAttribute?.('src');if(previewURL)URL.revokeObjectURL(previewURL)}
}
async function readInput(input,start,keep=false,single=false){
 const list=Array.from(input.files||[])
 if(!list.length)return
 if(importing||exporting){input.value='';return say('照片处理中，请稍等')}
 if(start==null||!slots[start]){input.value='';pickAlbum();return}
 const order=keep||single||pics[start]?[start]:available(start)
 const at=order.indexOf(start)
 if(at>0)order.push(...order.splice(0,at))
 importing=true
 if(modal.open)modal.close()
 let n=0,failed=0
 try{
   for(const f of list){
     if(!order.length)break
     const i=order[0]
     $('progress').textContent='正在读取 '+(n+failed+1)+' / '+list.length
     try{
       const photo=await preparePhoto(f,i,keep)
       pics[i]=photo;save(i);order.shift();n++;draw()
     }catch(e){failed++;console.warn('Image import failed',e.name)}
   }
 }finally{input.value='';importing=false;$('progress').textContent='';updateConcert()}
 if(n&&start>=9&&start<=13){metric('import');music();if(failed||n<list.length)$('tracks').insertAdjacentHTML('beforebegin','<p>已放入 '+n+' 张，还有 '+(list.length-n)+' 张未放入。</p>');return}if(n)metric('import');if(failed||n<list.length){
   const error='已导入 '+n+' 张。'+(failed?failed+' 张无法读取，请试试原图或 JPG、PNG 格式。':'')+(n+failed<list.length?'这个相册已满，另有 '+(list.length-n-failed)+' 张未放入。':'')
   $('progress').textContent=error;say(error)
 }else if(n===1&&start!=null)edit(start)
 else say('已导入 '+n+' 张照片')
}
files.onchange=()=>{clearTimeout(choose.timer);return readInput(files,selected,refill)}
function positionFor(s){
 return 3*Math.floor((s.y+s.h/2)/400)+Math.floor((s.x+s.w/2)/400)
}
function photoPositions(source,draft,move){
 const home=positionFor(slots[source]),old=Array.from(panel.childNodes),heading=$('title').textContent
 const cancel=$('closePanel'),original=cancel.onclick,oldScroll=panel.scrollTop
 const restoreHeader=()=>{cancel.onclick=original;modal.removeEventListener('close',restoreHeader)}
 modal.addEventListener('close',restoreHeader)
 function back(){
   restoreHeader();modal.classList.add('editing');$('title').textContent=heading
   $('done').hidden=false;cancel.textContent='取消调整';panel.replaceChildren(...old);panel.scrollTop=oldScroll
 }
 function frame(title,html){
   modal.classList.remove('editing');$('done').hidden=true;$('title').textContent=title
   cancel.textContent='返回编辑';cancel.onclick=back;panel.innerHTML=html;modal.scrollTop=0
 }
 function albums(){
   frame('选一个相册','<div id=orderGrid></div>')
   active().forEach((id,pos)=>{
     const b=document.createElement('button'),a=document.createElement('canvas'),label=document.createElement('span')
     miniCell(a,pos);label.textContent=tileName(id);b.append(a,label);b.onclick=()=>show(pos)
     b.setAttribute('aria-pressed',String(pos===home));$('orderGrid').append(b)
   })
 }
 function show(pos){
   const cells=slots.map((s,i)=>({...s,i})).filter(s=>positionFor(s)===pos).sort((a,b)=>a.y-b.y||a.x-b.x)
   const id=active()[pos],song=!data.pure&&id===2,map=!data.pure&&id===3
   frame('照片换位','<div class="row swapHead"><b id=targetName></b><button id=otherAlbum>换个相册 ›</button></div><p id=moveHelp></p><div id=positions></div>')
   $('targetName').textContent=tileName(id)
   $('moveHelp').textContent='点照片互换，点空位移过去。'
   $('otherAlbum').onclick=albums
   const board=$('positions')
   const x=Math.min(...cells.map(s=>s.x)),y=Math.min(...cells.map(s=>s.y))
   const w=Math.max(...cells.map(s=>s.x+s.w))-x,h=Math.max(...cells.map(s=>s.y+s.h))-y
   const flat=song||map||cells.length===1||cells.some(s=>s.w/w<.16||s.h/h<.14)
   if(flat){board.classList.add('simple');board.style.gridTemplateColumns='repeat('+Math.min(cells.length,song?2:3)+',1fr)'}
   else board.style.aspectRatio=w+' / '+h
   for(const s of cells){
     const b=document.createElement('button'),i=s.i,p=i===source?draft:pics[i]
     b.dataset.cell=i;b.setAttribute('aria-label',i===source?'当前位置':(p?'互换照片':'移到空位')+' · '+s.name)
     if(!flat)Object.assign(b.style,{left:(s.x-x)*100/w+'%',top:(s.y-y)*100/h+'%',width:s.w*100/w+'%',height:s.h*100/h+'%'})
     if(p){
       const a=document.createElement('canvas'),factor=360/Math.max(s.w,s.h)
       a.width=Math.round(s.w*factor);a.height=Math.round(s.h*factor)
       const prev=c;c=a.getContext('2d');try{photo(p,0,0,a.width,a.height)}finally{c=prev}
       b.append(a)
     }else{b.textContent='＋';b.classList.add('vacant')}
     if(i===source||song||map){
       const badge=document.createElement('span')
       badge.textContent=i===source?'当前':song?(i===9?'歌单大封面':(i-9)+' · '+(data.songs[i-10][0]||'歌曲封面')):s.name
       b.append(badge)
     }
     if(i===source){b.disabled=true;b.classList.add('origin')}
     else b.onclick=()=>{restoreHeader();move(i)}
     board.append(b)
   }
 }
 if(slots.filter(s=>positionFor(s)===home).length===1)albums();else show(home)
}
function clearPhotos(){
 if(!ready||importing||exporting||wallBusy)return say('请等照片处理完成')
 const pure=data.pure,mode=pure?'纯照片模式':'桌面模式'
 const ids=Object.keys(pics).map(Number).filter(k=>(k>=67)===pure)
 if(!ids.length)return say('当前模式没有可清空的照片')
 const hidden=ids.filter(k=>!slots[k]).length
 openPanel('清空这 '+ids.length+' 张照片？','<p id=clearDesc></p><p>保留排版、文字、壁纸和图标。另一个模式的照片和手机相册都不会受影响。</p><div class=row><button id=cancelClear>取消</button><button id=confirmClear>确认清空</button></div>')
 $('clearDesc').textContent='将从'+mode+'的本机草稿中清空全部照片'+(hidden?'，含已收起的 '+hidden+' 张':'')+(pure?'':'（包括已添加的头像和封面）')+'。清空后无法撤销。'
 $('cancelClear').onclick=()=>modal.close()
 $('confirmClear').onclick=async()=>{
   $('confirmClear').disabled=$('cancelClear').disabled=$('closePanel').disabled=true
   modal.oncancel=e=>e.preventDefault()
   try{
     if(db)await new Promise((resolve,reject)=>{
       const tx=db.transaction('draft','readwrite')
       tx.oncomplete=resolve;tx.onabort=reject
       try{const store=tx.objectStore('draft');ids.forEach(i=>store.delete(i))}
       catch(e){tx.abort();reject(e)}
     })
     ids.forEach(i=>{delete pics[i];failedKeys.delete(i)})
     files.value='';$('progress').textContent=''
     urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
     if(resource){URL.revokeObjectURL(resource);resource=null}
     if(db&&!failedKeys.size){status('已自动保存到本机');$('status').textContent=''}
     modal.close();panel.replaceChildren();draw();say('已清空'+mode+'的照片')
   }catch{ $('clearDesc').textContent='清空失败，照片已保留。请再试一次。' }
   finally{modal.oncancel=null;$('closePanel').disabled=false;if($('confirmClear'))$('confirmClear').disabled=$('cancelClear').disabled=false}
 }
}

function edit(i){if(importing||exporting||wallBusy)return;let s=slots[i],v={...pics[i]};openPanel(data.titles[sets.findIndex(g=>g.includes(i))]||s.name,'<canvas id=crop></canvas><div class=row style="margin-top:12px"><button id=fit>显示整张</button><button id=fill>铺满画框</button></div><input id=zoom type=range min=1 max=4 step=.01><small>拖动照片调整位置，滑动调节大小。</small><button id=swap>移动或互换照片<span>›</span></button><div class=row><button id=del>移除</button><button id=replace>换照片</button><button type=button class=on id=applyBottom>确认</button></div>',true)
if(!v.original){
 const btn=document.createElement('button');btn.textContent='补原图 · 保留裁切';btn.className='on';btn.style.marginBottom='10px';btn.onclick=()=>choose(i,true);panel.prepend(btn)
}
const apply=(target=i)=>{
 const other=pics[target]
 if(target!==i){
   if(other)pics[i]=other;else delete pics[i]
 }
 pics[target]=v
 modal.close();draw()
 save(i,target===i?undefined:target)
 if(target!==i){say(other?'两张照片已互换':'照片已移到空位')}
}
$('done').onclick=$('applyBottom').onclick=()=>apply()
$('swap').onclick=()=>photoPositions(i,v,apply)
$('del').onclick=()=>{delete pics[i];modal.close();draw();save(i)}
$('replace').onclick=()=>choose(i)
let cv=$('crop'),ctx=cv.getContext('2d'),p;
if(!ctx){cv.hidden=true;$('zoom').hidden=true;return}
cv.width=s.w*3;cv.height=s.h*3;cv.style.width='min(100%, '+(38*s.w/s.h)+'dvh)';function show(){$('fit').classList.toggle('on',!!v.fit);$('fill').classList.toggle('on',!v.fit);$('zoom').disabled=!!v.fit;const previous=c;c=ctx;try{photo(v,0,0,cv.width,cv.height)}finally{c=previous}}$('fit').onclick=()=>{v.fit=true;show()};$('fill').onclick=()=>{v.fit=false;show()};show();$('zoom').value=v.z;$('zoom').oninput=e=>{v.z=+e.target.value;show()};cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch{};p=[e.clientX,e.clientY,v.u,v.v]};cv.onpointerup=cv.onpointercancel=()=>p=null;cv.onpointermove=e=>{if(!p||v.fit)return;let w=cv.clientWidth,h=cv.clientHeight,k=Math.max(w/v.img.width,h/v.img.height)*v.z;let clamp=t=>Math.max(0,Math.min(1,t));v.u=clamp(p[2]-(e.clientX-p[0])/Math.max(1,v.img.width*k-w));v.v=clamp(p[3]-(e.clientY-p[1])/Math.max(1,v.img.height*k-h));show()}
}
let urls=[],cancelHD=false
async function decodeOriginal(file){
 if(typeof createImageBitmap==='function'){
   try{return await createImageBitmap(file,{imageOrientation:'from-image'})}catch{}
 }
 const url=URL.createObjectURL(file)
 try{return await load(url)}catch{return await readHeif(file)}finally{URL.revokeObjectURL(url)}
}
async function renderHD(canvas,model,index,fallback){
 draw(canvas,false,model,index)
 const layout=slots.slice(),ctx=canvas.getContext('2d')
 ctx.imageSmoothingEnabled=true
 ctx.imageSmoothingQuality='high'
 const left=index<0?0:index%3*model.step,top=index<0?0:Math.floor(index/3)*model.step
 const side=index<0?1200:model.size
 for(let i=0;i<layout.length;i++){
   const item=pics[i]
   if(!item||!layout[i])continue
   const {x,y,w,h,rad}=layout[i]
   if(x+w<=left||x>=left+side||y+h<=top||y>=top+side)continue
   if(!item.original){fallback.add(i);continue}
   if(!modal.open||cancelHD)throw Error('closed')
   let img
   try{
     img=await decodeOriginal(item.original)
     const prev=c
     ctx.save()
     try{
       c=ctx
       const ids=data.pure?[]:coverIds();if(ids.length===4&&ids.includes(i))coverPart({...item,img},ids.indexOf(i))
       c.beginPath();rounded(c,x,y,w,h,rad);c.clip()
       photo({...item,img},x,y,w,h)
     }finally{ctx.restore();c=prev}
   }catch{fallback.add(i)}
   finally{img?.close?.();img?.removeAttribute?.('src')}
 }
 return blob(canvas,.98)
}
function coverIds(){return pics[9]?[]:[10,11,12,13].filter(i=>pics[i])}
function coverPart(item,k){
 const {x,y,w,h,rad}=slots[9],u=x+k%2*w/2,v=y+Math.floor(k/2)*h/2
 c.save()
 try{c.beginPath();rounded(c,x,y,w,h,rad);c.clip();c.beginPath();c.rect(u,v,w/2,h/2);c.clip();photo(item,u,v,w/2,h/2)}finally{c.restore()}
}
function gallery(images,zip,notice,model,wholeSize,tileSize,thumbs){
 const links=[...images,zip].map(f=>{const url=URL.createObjectURL(f);urls.push(url);return url})
 function download(i){
   const a=document.createElement('a')
   a.href=links[i];a.download=i===10?zip.name:images[i].name
   panel.append(a);a.click();a.remove()
   $('saveHint').textContent=i===10?'如果没有弹出下载，请点下方分图，长按大图逐张保存。':'如果没有弹出下载，请直接长按大图保存。'
 }
 async function share(i){
   const files=i===-1?images.slice(1):[images[i]]
   const hint=$('saveHint')
   try{
     if(!navigator.share||navigator.canShare&&!navigator.canShare({files}))throw Error()
     await navigator.share({files})
   }catch(e){
     if(!hint.isConnected)return
     if(e.name==='AbortError'){hint.textContent='已取消分享，可以长按大图保存。';return}
     if(i===-1)single(1,'当前窗口无法批量分享，请长按大图保存，再点下一张。')
     else hint.textContent='当前窗口无法分享，请长按下方大图保存。'
   }
 }
 function single(i,message='长按大图存到相册，也可以点下载或分享。'){
   openPanel(i?'分图 '+i+' / 9':'整张桌面','<div class=row><button id=back>九宫格</button><button id=send class=on>分享此图</button><button id=dl>下载</button></div><p role=status id=saveHint></p><img id=large alt="高清图片">'+(i?'<div class=row style="margin-top:12px"><button id=prev>上一张</button><button id=next>下一张</button></div>':''))
   $('saveHint').textContent=message
   $('large').src=links[i]
   $('back').onclick=grid
   $('send').onclick=()=>share(i)
   $('dl').onclick=()=>download(i)
   if(i){
     $('prev').disabled=i===1;$('next').disabled=i===9
     $('prev').onclick=()=>single(i-1);$('next').onclick=()=>single(i+1)
   }
 }
 function grid(){
   openPanel('高清导出',notice+'<div class=row><button id=whole>查看整张</button><button class=on id=allNine>分享九张</button></div><p id=saveHint role=status>点分图看大图，长按保存。也可以点「分享九张」选择保存方式。</p><div id=out></div><div class=row style="margin-top:12px"><small>整张 '+wholeSize+' × '+wholeSize+'<br>分图 '+tileSize+' × '+tileSize+' · 间距 '+model.p+'%</small><button id=zipNine>下载九张 ZIP</button></div>')
   $('whole').onclick=()=>single(0)
   $('allNine').onclick=()=>share(-1)
   $('zipNine').onclick=()=>download(10)
   $('out').style.gap=model.gap/12+'%'
   for(let i=1;i<=9;i++){
     const btn=document.createElement('button'),img=document.createElement('img')
     img.src=thumbs[i-1]||links[i];img.alt='查看分图 '+i;btn.append(img);btn.onclick=()=>single(i);$('out').append(btn)
   }
 }
 grid()
}
async function exportsView(light=navigator.deviceMemory<=2){
 if(importing||exporting||wallBusy)return say('正在处理图片，请稍等')
 exporting=true;cancelHD=false;modal.onclose=()=>{if(exporting)cancelHD=true}
 const canvas=document.createElement('canvas'),model=cuts(),fallback=new Set()
 try{
   openPanel('高清导出','正在读取原图，生成整张桌面…')
   urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
   const parts={},images=[],thumbs=[],wholeSize=light?2400:3600,tileSize=light?1080:1600
   canvas.width=canvas.height=wholeSize
   images.push(new File([await renderHD(canvas,cuts(0),-1,fallback)],'Yearboard-'+data.year+'.jpg',{type:'image/jpeg'}))
   canvas.width=canvas.height=1
   canvas.width=canvas.height=tileSize
   for(let i=0;i<9;i++){
     if(!modal.open||cancelHD)return
     panel.textContent='正在生成第 '+(i+1)+' / 9 张…'
     const name='Yearboard-0'+(i+1)+'.jpg',b=await renderHD(canvas,model,i,fallback)
     const thumb=document.createElement('canvas');thumb.width=thumb.height=240
     thumb.getContext('2d').drawImage(canvas,0,0,240,240)
     thumbs.push(thumb.toDataURL('image/jpeg',.91));thumb.width=thumb.height=1
     parts[name]=new Uint8Array(await b.arrayBuffer());images.push(new File([b],name,{type:'image/jpeg'}))
   }
   canvas.width=canvas.height=1
   const zip=new File([fflate.zipSync(parts,{level:0})],'Yearboard-'+data.year+'.zip',{type:'application/zip'})
   const notice=fallback.size?'<p style="color:#a94a21">'+fallback.size+' 张照片未能读取原图，使用了预览图。</p>':''
   if(modal.open&&!cancelHD){gallery(images,zip,notice,model,wholeSize,tileSize,thumbs);metric('export',...(applied?['template_export']:[]))}
 }catch{if(modal.open&&!cancelHD){
 if(!light){panel.innerHTML='<p>高清图片生成失败，草稿还在。可以降低导出尺寸后再试。</p><button class=on id=retrySmall>重新导出 · 分图 1080 像素</button>';$('retrySmall').onclick=()=>exportsView(true)}
 else panel.textContent='生成失败，照片仍在当前页面。请关闭其他页面释放内存后重试。'
 }}
 finally{canvas.width=canvas.height=1;exporting=false;modal.onclose=null;draw()}
}
draw();restore();visit()
