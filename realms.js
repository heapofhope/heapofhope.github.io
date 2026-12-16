(()=>{
'use strict'
const $=id=>document.getElementById(id),home=$('home'),drawer=$('drawer'),pages=$('pages')
const world=$('world'), input=$('timeSlider'), lamp=$('lamp'), sound=$('sound')
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b)), reduced=matchMedia('(prefers-reduced-motion:reduce)')
let level=2, weather='clear', mode='50', value=50, quality='auto', tween=0, wheelStart=null
// The requested stop stays fixed while the dial moves between paintings.
let destination=50, snow=0, neon=0, lastDirection=0
let surface, effects
const read=(k,f)=>{try{return localStorage.getItem('realms-'+k)||f}catch{return f}}
const keep=(k,v)=>{try{localStorage.setItem('realms-'+k,v)}catch{}}
function size(){
 const w=home.clientWidth,h=home.clientHeight,r=w/h, phone=r<=.8
 const height=phone?h*.61:r<=1.2?h*.9:Math.max(h,Math.min(w*.515,h*1.22))
 const width=Math.max(w,height*1.66)
 const x=(w-width)*(phone?.45:.49),y=phone?.221*h:r<=1.2?.094*h:(h-height)*.45
 Object.assign(world.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'})
 level=({high:3,mid:2,low:1,off:0})[quality]??(reduced.matches?0:w<760?1:2)
 surface={w,h,x,y,sx:width/1672,sy:height/941}
 effects?.resize(surface,level)
}
function mark(id,v){for(const b of $(id).children)b.setAttribute('aria-pressed',b.value===v)}
function select(id,v){
 if(id==='quality'){quality=v;size()}
 if(id==='weather'){weather=v;home.classList.toggle('rain',v==='rain')}
 mark(id,v);keep(id,v)
}
function group(id,fn){
 for(const b of $(id).children)b.onclick=()=>fn(b.value)
}
group('weather',v=>select('weather',v))
group('quality',v=>select('quality',v))
select('weather',read('weather','clear'))
select('quality',read('quality','auto'))
reduced.addEventListener('change',size)
new ResizeObserver(size).observe(home)
window.addEventListener('resize',size)
const model={get value(){return value},get snow(){return snow},get neon(){return neon},get weather(){return weather}}
effects=window.realmLight?.($('mist'),model)
size()
let ticks=''
for(let i=0;i<=80;i++){
 const t=i/80,x=8+t*384,y=42-124*t*(1-t)
 ticks+='M'+x+' '+y+'l'+(t-.5)*3+' -'+(i%10?i%5?4:7:10)
}
$('ticks').setAttribute('d',ticks)
function reveal(el,amount,direction){
 el.classList.toggle('live',amount>0)
 // The diagonal transition travels across the lake. Endpoint paintings stay pixel sharp.
 const p=amount*116-8
 el.style.maskImage=amount===1||!amount?'none':'linear-gradient('+direction+'deg, black '+(p-8)+'%, transparent '+(p+8)+'%)'
}
function paint(cold,city){
 snow=clamp(cold);neon=clamp(city)
 value=clamp(50*(1-snow+neon),0,100)
 // Snow enters from the left, neon from the right. On an end-to-end
 // transition the city wipes directly over snow, keeping the gate covered.
 const direct=snow+neon>=1-1e-9
 reveal($('snow'),direct&&snow>0?1:snow,70)
 reveal($('neon'),neon,250)
 home.classList.toggle('night',neon>.81)
 home.classList.toggle('day',snow>.81)
 const k=value/100
 input.value=Math.round(value)
 const slider=input.parentNode
 slider.style.setProperty('--px',(2+96*k)+'%')
 slider.style.setProperty('--py',(10.5-31*k*(1-k))+'cqw')
 input.setAttribute('aria-valuetext',value<25?'雪霁':value>75?'霓虹':'两界')
 mark('phases',mode)
}
function stop(){
 cancelAnimationFrame(tween);tween=0;lastDirection=0
}
function go(n,instant=false){
 if(!instant&&n===destination&&tween){mark('phases',mode);return}
 stop()
 destination=n
 const fromSnow=snow,fromNeon=neon,start=performance.now()
 const toSnow=clamp((50-n)/50),toNeon=clamp((n-50)/50)
 if(instant||!level||reduced.matches||(fromSnow===toSnow&&fromNeon===toNeon)){
  paint(toSnow,toNeon);return
 }
 mark('phases',mode)
 function step(now){
  const p=clamp((now-start)/1100)
  if(p>=1){tween=0;lastDirection=0;paint(toSnow,toNeon);return}
  const k=p*p*(3-2*p)
  paint(fromSnow+(toSnow-fromSnow)*k,fromNeon+(toNeon-fromNeon)*k)
  tween=requestAnimationFrame(step)
 }
 tween=requestAnimationFrame(step)
}
function clock(){
 const now=new Date(),h=now.getHours(),hours=h+now.getMinutes()/60
 $('clock').querySelector('time').textContent=now.toTimeString().slice(0,5)
 $('hour').textContent='子丑寅卯辰巳午未申酉戌亥'[Math.floor((h+1)/2)%12]+'时'
 $('dayIcon').textContent=h>=6&&h<18?'☼':'☾'
 if(mode==='auto'&&!wheelStart){
  // Visit both halves of the gate at dawn and dusk.
  const light=hours<5||hours>=21?100:hours<8?(8-hours)/3*100:hours<16?0:(hours-16)*20
  go(light)
 }
}
function manual(n,instant=false){
 if(mode==='auto')keep('auto','no')
 mode=String(Math.round(clamp(n,0,100)));go(+mode,instant)
}
function choose(v){
 if(v==='auto'){mode='auto';keep('auto','yes');clock();mark('phases','auto')}
 else manual(+v)
 if(drawer.open)drawer.close()
 tone(440,.08)
}
group('phases',choose)
paint(0,0)
if(read('auto','no')==='yes')mode='auto'
clock();setInterval(clock,15000)
function bump(d){
 if(tween&&lastDirection===d)return
 const pos=destination
 const n=d>0?(pos<48?50:pos<98?100:0):(pos>52?50:pos>2?0:100)
 manual(n);lastDirection=d;tone([392,523,659][n/50])
}
$('back').onclick=()=>bump(-1)
$('forward').onclick=$('cycle').onclick=()=>bump(1)
input.oninput=()=>manual(+input.value,true)
input.onchange=()=>tone(392+value*3)
const wheel=$('wheel')
// Only the exposed hour medallions are tappable. Their centres stay
// within a few pixels of these coordinates across all three paintings.
const hours=[
 [836,105,100], [996,149,100], [1089,246,100], [1128,371,50],
 [1118,492,0], [518,519,0], [579,249,50], [671,150,100]
]
function hourAt(e){
 const x=(e.clientX-surface.x)/surface.sx,y=(e.clientY-surface.y)/surface.sy
 return hours.find(([cx,cy])=>Math.hypot(x-cx,y-cy)<55)
}
wheel.onpointerdown=e=>{
 if(e.button!==0||wheelStart)return
 wheelStart={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}
 wheel.setPointerCapture(e.pointerId)
}
wheel.onpointermove=e=>{
 const start=wheelStart
 if(!start||start.id!==e.pointerId)return
 if(!start.drag){
  if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<6)return
  start.drag=true;start.value=value
 }
 const delta=(e.clientX-start.x)/Math.min(surface.w*.52,680)
 manual(start.value+delta*100,true)
}
wheel.onlostpointercapture=wheel.onpointercancel=e=>{
 if(wheelStart?.id===e.pointerId)wheelStart=null
}
wheel.onpointerup=e=>{
 const start=wheelStart
 if(!start||start.id!==e.pointerId)return
 wheelStart=null
 if(start.drag||Math.hypot(e.clientX-start.x,e.clientY-start.y)>=6)return
 const hour=hourAt(e)
 if(hour)choose(String(hour[2]))
}
function route(){
 home.scrollTop=home.scrollLeft=0
 const page=Array.from(pages.querySelectorAll('article')).find(a=>a.dataset.page===location.hash.slice(1))
 for(const p of pages.querySelectorAll('article'))p.hidden=p!==page
 if(!page){if(pages.open)pages.close();return}
 if(drawer.open)drawer.close()
 pages.setAttribute('aria-label',page.getAttribute('aria-label'))
 if(!pages.open)pages.showModal()
 pages.scrollTop=0;page.focus({preventScroll:true})
}
window.addEventListener('hashchange',route)
pages.onclose=()=>{home.scrollTop=home.scrollLeft=0;if(pages.querySelector('article:not([hidden])'))history.replaceState(null,'','#home')}
for(const dlg of [drawer,pages])dlg.addEventListener('click',e=>{
 if(e.target!==dlg)return
 const r=dlg.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
})
function panorama(on){
 if(drawer.open)drawer.close()
 home.classList.toggle('quiet',on);$('exit').hidden=!on
 if(on)$('exit').focus();else $('menu').focus()
}
$('menu').onclick=$('clock').onclick=()=>drawer.showModal()
$('view').onclick=()=>panorama(true)
$('exit').onclick=()=>panorama(false)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&home.classList.contains('quiet'))panorama(false)
})
route()
let audio,bed
function tone(freq,volume=.042,delay=0){
 if(!audio)return
 const t=audio.currentTime+delay
 const o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=freq
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.035)
 g.gain.exponentialRampToValueAtTime(.0001,t+2.6)
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+2.65)
}
function mute(){
 clearInterval(bed);audio?.close();audio=null
 sound.setAttribute('aria-pressed','false')
 sound.setAttribute('aria-label',sound.title='开启环境音')
}
sound.onclick=()=>{
 if(audio){mute();return}
 audio=new AudioContext();audio.resume()
 const src=audio.createBufferSource(),buf=audio.createBuffer(1,5*audio.sampleRate,audio.sampleRate)
 const samples=buf.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const filter=audio.createBiquadFilter(),g=audio.createGain()
 filter.type='lowpass';filter.frequency.value=600;g.gain.value=.065;src.buffer=buf;src.loop=true
 src.connect(filter).connect(g).connect(audio.destination);src.start()
 let due=0
 bed=setInterval(()=>{
  const now=audio.currentTime
  filter.frequency.setTargetAtTime(weather==='rain'?2200:520+175*Math.sin(now*.68),now,.28)
  if(now>due){tone([392,440,523,587,659][Math.floor(Math.random()*5)],.026);due=now+5+Math.random()*6}
 },350)
 sound.setAttribute('aria-pressed','true');sound.setAttribute('aria-label',sound.title='关闭环境音')
}
lamp.onclick=()=>{
 effects?.awaken()
 tone(392);tone(587,.035,.2);tone(784,.022,.54)
 if(!level&&!reduced.matches)lamp.animate([{background:'#ffcd7566'},{background:'transparent'}],600)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)mute()
 effects?.resume()
})
window.addEventListener('pagehide',mute)
})()
