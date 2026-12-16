// All landscape coordinates use the original 1672 x 941 painting.
(()=>{
'use strict'
const canvas=$('#air'), c=canvas.getContext('2d'), cat=$('#kitten'), bell=$('#bell'), face=$('#look')
const settings=$('#studio'), button=$('#effects'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI,random,exp,min,max}=Math, tau=2*PI
const layer=$('#living'), animateShore=livingShore(layer)
let lit=0,bellX=1493,pixel=1
let quality, weather, level, phase, w,h,s,ox,oy,ratio,t=0,last=0,frame=0,pet=0,ring=0,wind=0
let curiosity=19+random()*24, nextMeteor=2,nextFlock=.3,  mx=0,my=0,dx=0,dy=0
const select=(id,items,fallback,apply)=>{
 const row=$('#'+id), key='seaside-'+id
 function use(value){
  for(const b of row.children)b.setAttribute('aria-pressed',b.value===value)
  apply(value)
 }
 for(const [value,name] of Object.entries(items)){
  const b=document.createElement('button');b.value=value;b.textContent=name
  b.onclick=()=>{use(value);try{localStorage.setItem(key,value)}catch{}}
  row.append(b)
 }
 let stored
 try{stored=localStorage.getItem(key)}catch{}
 use(Object.hasOwn(items,stored)?stored:fallback)
}
function open(on){settings.hidden=!on;button.setAttribute('aria-expanded',on)}
button.onclick=()=>open(settings.hidden)
document.addEventListener('click',e=>{if(!e.target.closest('#effects,#studio'))open(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!settings.hidden){open(false);button.focus()}})
function box(el,x,y,a,b){
 Object.assign(el.style,{left:(ox+s*x)+'px',top:(oy+s*y)+'px',width:a*s+'px',height:b*s+'px'})
}
function resize(){
 const r=current.getBoundingClientRect(), m=main.getBoundingClientRect()
 w=m.width;h=m.height;s=max(r.width/1672,r.height/941)
 const [x,y]=getComputedStyle(current).objectPosition.split(' ').map(v=>parseFloat(v)/100)
 ox=r.left-m.left+(r.width-1672*s)*x;oy=r.top-m.top+(r.height-941*s)*y
 box(face,1132,380,256,256);box(cat,1187,435,190,312);box(bell,1450,337,86,183)
 cat.hidden=ox+s*1255>w||oy+s*505>h
 bell.hidden=ox+s*1493>w||oy+s*380>h
 ratio=min(devicePixelRatio||1,[.6,.78,1,1.5][level],Math.sqrt(2500000/(w*h)))
 pixel=min(devicePixelRatio||1,level===3?1.5:1.15,Math.sqrt(3400000/(w*h)))
 layer.width=Math.round(w*pixel);layer.height=Math.round(h*pixel)
 layer.style.maskImage=w<=h?'linear-gradient(transparent '+oy+'px,black '+(oy+188*s)+'px)':'none'
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
}
function light(name){
 lit=t;phase=name;face.hidden=true;pet=0;face.src='cat-'+name+'.jpg'
 nextMeteor=t+1.6;nextFlock=t+.5;flock=null;meteor=null
 resize();start()
}
function dot(x,y,r,color,alpha=1){
 c.globalAlpha=min(1,max(0,alpha));c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function stroke(x,y,X,Y,width,color,a){
 c.globalAlpha=a;c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function halo(x,y,r,color,a){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent')
 dot(x,y,r,g,a)
}
const samples=Array.from({length:340},()=>[random(),random(),random(),random()])
const bay=new Path2D('M490 645 L790 634 L840 622 L1210 625 L1210 675 L1156 697 L1158 720 L874 780 L719 748 L680 705 L565 705 L522 671Z')
function sea(){
 const night=phase==='night',sunset=phase==='coast',tint=sunset?'#ffe79c':night?'#ceeaff':'#ffffec'
 c.save();c.clip(bay);c.globalCompositeOperation='lighter'
 if(phase==='dawn'||weather!=='clear'){
  for(let j=0;j<5;j++){
   c.save();c.translate(530+j*145+sin(t*.14+j)*68,637+j*3);c.scale(1,.1)
   halo(0,0,250,'#e1f4ff',.25);c.restore()
  }
 }
 const calm=weather==='clear'?1:.42
 for(let i=0;i<level*110;i++){
  const [a,b,d,e]=samples[i], depth=b*b, v=t*(1.5+e)+a*190
  const x=(i%2?914+(a-.5)*(110+depth*240):496+a*716)+sin(v*.47)*9
  const y=625+depth*154+sin(v)*1.7
  const q=(.5+.5*cos(v*1.4+y*.16))**4
  const len=(1+depth*2)*(2+8*d)*(.3+q)
  stroke(x-len/2,y,x+len/2,y-.4,.65+depth,tint,calm*(.025+q*(i%2?.55:.30)))
  if(q>.8&&i%4===1)halo(x,y,5+depth*5,tint,(q-.8)*calm)
  if(weather==='rain'&&i%5===0){
   const k=(t*1.7+d)%1;c.globalAlpha=(1-k)*.55;c.beginPath();c.ellipse(x,y,k*10,k*2,0,0,tau);c.stroke()
  }
 }
 c.restore()
}
let flock,meteor
function sky(){
 const night=phase==='night'
 if(weather!=='clear')return
 if(night||phase==='coast'){
  for(let i=0;i<level*(night?32:10);i++){
   const [a,b,d,e]=samples[i],x=a*w*.84,y=b*h*.34
   const k=(.5+.5*sin(t*(.8+e)+d*65))**3
   dot(x,y,.6+d,'#fff9d8',k*.86)
   if(k>.6&&d>.6)halo(x,y,6,'#e7edff',k*.38)
  }
 }
 if(night){
  if(t>nextMeteor){meteor=[t,w*(.52+random()*.25),h*(.08+random()*.14)];nextMeteor=t+24+random()*35}
  if(!meteor)return
  const [birth,x,y]=meteor,p=(t-birth)/1.18
  if(p>=1){meteor=null;return}
  const len=min(w*.37,h*.5),X=x-p*len,Y=y+p*len*.55,L=len*min(.55,p)
  const g=c.createLinearGradient(X,Y,X+L,Y-L*.55)
  g.addColorStop(0,'#fffcde');g.addColorStop(1,'#afdbff00')
  stroke(X,Y,X+L,Y-L*.55,1.6,g,sin(PI*p));halo(X,Y,9,'#d4efff',sin(PI*p))
 }else{
  if(t>nextFlock){flock=[t,random()>.5?1:-1];nextFlock=t+32+random()*26}
  if(!flock)return
  const [birth,dir]=flock,p=(t-birth)/16
  if(p>1){flock=null;return}
  for(let i=0;i<level+2;i++){
   const x=(dir===1?p:1-p)*(w+220)-110-dir*i*33
   const y=oy+s*(364+i%2*47+28*sin(p*6+i*.3)-p*94)+i*5
   c.save();c.translate(x,y);const size=min(1.55,max(.64,s))*(1-i*.09)
   c.scale(dir*size,size);c.rotate(.12*sin(t+i))
   const wing=sin(t*7+i*1.4)*min(1,max(0,2*sin(t*.93+i)+.7))
   c.globalAlpha=.84;c.fillStyle=phase==='day'?'#fffef5':'#303353'
   c.beginPath();c.moveTo(-6,0);c.lineTo(-12,-2);c.lineTo(-4,2);c.quadraticCurveTo(3,4,7,0);c.lineTo(11,0);c.lineTo(7,-1.5);c.lineTo(1,-1)
   c.fill()
   for(const side of [-1,1]){
    const end=-5-wing*8+side*3
    c.beginPath();c.moveTo(3,1);c.quadraticCurveTo(side*7,end-6,side*15-3,end);c.quadraticCurveTo(side*6,end-1,-3,2);c.fill()
   }
   c.restore()
  }
 }
}

function garden(){
 const night=phase==='night',dim=night||phase==='coast'
 if(weather!=='clear')return
 if(dim){
  for(let i=0;i<level*9;i++){
   const [a,b,d,e]=samples[i],right=i%2
   const x=(right?1480:192)+(a-.5)*335+sin(t*.63+d*40)*26+dx*8
   const y=(right?532:672)+(b-.5)*305+sin(t*.77+a*12)*24+dy*6
   const k=(.5+.5*sin(t*(1.3+d)+a*50))**2
   halo(x,y,9+e*12,'#ffd347',k*.55);dot(x,y,1.2+e*1.5,'#fff5a6',k)
  }
  for(const [x,y] of [[254,731],[291,725],[449,855],[539,810],[1645,462],[746,633],[697,631],[581,637]]){
   halo(x,y,x>550&&x<800?9:40,'#ffb23e',.15+.12*sin(t*.92+y)+.05*sin(t*3+x))
  }
 }
}
let drift=0
function breeze(){
 if(weather!=='clear'){
  c.globalAlpha=1;c.fillStyle=weather==='rain'?'#14294840':'#c7dbee20';c.fillRect(0,0,w,h)
 }
 const rain=weather==='rain',snow=weather==='snow'
 const count=level*(rain?110:snow?72:5)
 const ww=w+100
 for(let i=0;i<count;i++){
  const [a,b,d,e]=samples[i],z=.35+d*.75
  const fall=rain?840:snow?74:39
  const x=((a*ww+drift*z*(rain?6:1.8)+sin(t+e*31)*(rain?2:30)+dx*20*z)%ww+ww)%ww-50
  const y=(b*(h+100)+t*fall*z)%(h+100)-50
  if(rain)stroke(x,y,x+wind*z*3,y+22*z,.45+z*.6,'#e0f4ff',z*.39)
  else if(snow)dot(x,y,2.3*z,'#fff',.38+z*.5)
  else if(phase==='night'){
   if(y<h*.49)continue
   const k=(.5+.5*sin(t*1.65+i))**2
   halo(x,y,11,'#ffca56',k*.6);dot(x,y,1.7,'#fff295',k)
  }else{
   c.save();c.translate(x,y+dy*8*z);c.rotate(t*1.6+e*11)
   c.scale(z*1.1,z*(.18+.8*Math.abs(cos(t*2.6+e*8))))
   c.fillStyle=i%3?'#ffd5db':'#fff3bb';c.globalAlpha=.78
   c.beginPath();c.moveTo(-6,0);c.bezierCurveTo(-2,-4,5,-4,6,-1);c.lineTo(4,0);c.quadraticCurveTo(6,5,-6,0);c.fill()
   c.restore()
  }
 }
}
function response(){
 if(pet>t){
  for(let i=0;i<3;i++){
   const p=(t-pet+2.65-i*.29)/1.65
   if(p<0||p>1)continue
   c.save();c.translate(1230+i*33+sin(p*6+i)*10,435-69*p);c.scale(.72+.26*i,.72+.26*i)
   c.globalAlpha=sin(PI*p);c.fillStyle='#ffb7bd';c.strokeStyle='#fff1db';c.lineWidth=1.5
   c.beginPath();c.moveTo(0,9);c.bezierCurveTo(-22,-6,-6,-14,0,-6);c.bezierCurveTo(6,-14,22,-6,0,9);c.fill();c.stroke();c.restore()
  }
 }
 if(t<ring){
  const k=1-(ring-t)/1.8
  halo(bellX,380,64,'#ffeaad',.35*(1-k))
  c.strokeStyle='#fff4bf';c.lineWidth=1.65
  for(let i=0;i<3;i++){
   const p=(k-i*.14)*1.5;if(p<0||p>1)continue
   c.globalAlpha=.85*(1-p)
   for(const angle of [0,PI]){c.beginPath();c.arc(bellX,380,37+37*p,angle-.54,angle+.54);c.stroke()}
  }
 }
}
let audio,bed
function tone(freq,duration,gain,meow=false){
 if(!audio)return
 const now=audio.currentTime,o=audio.createOscillator(),vol=audio.createGain()
 o.frequency.setValueAtTime(freq,now)
 if(meow){
  o.type='triangle';o.frequency.exponentialRampToValueAtTime(freq*1.54,now+.14)
  o.frequency.exponentialRampToValueAtTime(freq*.9,now+duration)
 }
 vol.gain.setValueAtTime(0,now);vol.gain.linearRampToValueAtTime(gain,now+.04)
 vol.gain.exponentialRampToValueAtTime(.00001,now+duration)
 o.connect(vol).connect(audio.destination);o.start();o.stop(now+duration+.05)
}
function chime(){
 ring=t+1.8
 const note=[659.25,783.99,880,987.77,1174.66][Math.floor(random()*5)]
 tone(note,3,.047);tone(note*2.01,1.8,.009);tone(note*3.9,1,.003)
}
function mute(){
 if(audio)audio.close()
 audio=null;clearInterval(bed);label(sound,false,'开启海浪和风铃')
}
sound.onclick=()=>{
 if(audio){mute();return}
 audio=new AudioContext();audio.resume()
 const noise=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
 const buf=audio.createBuffer(1,audio.sampleRate*5,audio.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=random()*2-1
 noise.buffer=buf;noise.loop=true;filter.type='lowpass';filter.frequency.value=620
 gain.gain.value=.001;noise.connect(filter).connect(gain).connect(audio.destination);noise.start()
 chime();label(sound,true,'关闭声音')
 let due=audio.currentTime+8
 bed=setInterval(()=>{
  if(!audio)return
  const n=audio.currentTime,swell=.5+.5*sin(n*.92+.48*sin(n*.48))
  filter.frequency.setTargetAtTime(weather==='rain'?2600:420+560*swell,n,.32)
  gain.gain.setTargetAtTime(weather==='rain'?.051:.035+swell*.076,n,.3)
  if(n>due){chime();due=n+6+random()*8}
 },300)
}
let hideFace
function petCat(){
 clearTimeout(hideFace);face.hidden=false;pet=t+2.65;hideFace=setTimeout(()=>face.hidden=true,2650)
 if(audio)tone(465,.68,.057,true)
}
cat.onclick=petCat
let lastPet=0
cat.onpointermove=e=>{
 if(e.buttons===1&&performance.now()-lastPet>650){
  lastPet=performance.now();petCat();tone(72,.5,.05)
 }
}
bell.onclick=()=>{chime();if(!level&&!reduce.matches)bell.animate([{background:'#ffdf8a88'},{background:'transparent'}],450)}
main.addEventListener('pointermove',e=>{mx=e.clientX/w-.5;my=e.clientY/h-.5})

function render(now){
 frame=0
 if(document.hidden||!level||!phase)return
 frame=requestAnimationFrame(render)
 if(now-last<1000/[1,18,30,45][level]-1)return
 const dt=min(.1,(now-last)/1000);last=now;t+=dt
 wind=.85+.43*sin(.8*t)+.35*sin(t*.34)+.9*max(0,sin(t*.5))**6
 drift+=wind*24*dt;dx+=(mx-dx)*dt*3;dy+=(my-dy)*dt*3
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h)
 c.save();c.translate(ox,oy);c.scale(s,s)
 if(t>curiosity){
  curiosity=t+48+random()*68
  if(face.hidden&&!cat.hidden&&!main.classList.contains('quiet')&&!$('.intro').hidden){
   face.hidden=false;clearTimeout(hideFace);hideFace=setTimeout(()=>face.hidden=true,2100)
  }
 }
 bellX=animateShore(current,{t,dt,phase,wind,ring,pet,drift,looking:!face.hidden,
  ratio:pixel,ox,oy,s,fade:min(1,max(0,(t-lit-.65)*3))})
 sea();garden();response();c.restore();sky();breeze()
}
function start(){
 layer.hidden=!level||document.hidden
 cancelAnimationFrame(frame);last=0
 if(!level||document.hidden){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);return}
 if(phase)frame=requestAnimationFrame(render)
}
function configure(){
 level=quality==='auto'?(reduce.matches?0:(w<740?1:2)):Number(quality)
 main.toggleAttribute('data-still',level===0);resize();start()
}
select('weather',{clear:'晴朗',rain:'小雨',snow:'飘雪'},'clear',v=>{weather=v;main.dataset.weather=v})
w=main.clientWidth
select('quality',{auto:'自动',low:'低',mid:'中',high:'高',off:'静止'},'auto',v=>{quality=({low:1,mid:2,high:3,off:0})[v]??v;configure()})
reduce.addEventListener('change',configure)
new ResizeObserver(()=>{w=main.clientWidth;configure()}).observe(main)
window.addEventListener('resize',resize)
window.addEventListener('coastchange',e=>light(e.detail))
if(document.documentElement.dataset.time)light(document.documentElement.dataset.time)
document.addEventListener('visibilitychange',()=>{if(document.hidden)mute();start()})
window.addEventListener('pagehide',mute)
})()
