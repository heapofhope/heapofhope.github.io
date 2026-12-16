// All moving lights share the painting's coordinates, including after a portrait crop.
window.realmLight=function(canvas,scene){
 const c=canvas.getContext('2d')
 if(!c)return
 const {cos,sin,PI,min,max,random,pow}=Math, tau=2*PI
 let frame,t=0,last=0,pulse=-10,box,dpr,q
 const seeds=Array.from({length:360},()=>[random(),random(),random(),random()])
 const glowTexture=document.createElement('canvas')
 glowTexture.width=glowTexture.height=96
 const tc=glowTexture.getContext('2d'),g=tc.createRadialGradient(48,48,0,48,48,48)
 g.addColorStop(0,'#fff7d0');g.addColorStop(.22,'#ffbd57b0');g.addColorStop(1,'#ff641400')
 tc.fillStyle=g;tc.fillRect(0,0,96,96)
 function glow(x,y,r,a){
  c.globalAlpha=min(1,max(0,a))
  c.drawImage(glowTexture,x-r,y-r,r*2,r*2)
 }
 function dot(x,y,r,color,a){
  c.fillStyle=color;c.globalAlpha=a;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function line(x,y,X,Y,r,color,a){
  c.strokeStyle=color;c.lineWidth=r;c.globalAlpha=a
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function lake(){
  for(let i=0;i<q*86;i++){
   const [a,b,d,e]=seeds[i],depth=b*b,y=712+225*depth
   const x=(i%3===0?723+(a-.5)*(64+depth*185):a*1672)+sin(2*t+e*100)*8
   const f=pow(.5+.5*cos(t*(1.3+e)+a*22+b*117),4)
   const w=(2+d*18)*(.6+depth)*(.3+f)
   line(x-w,y,x+w,y-.65,.7+depth,i%3===0?'#ffca78':'#d3f5ff',.03+f*.39)
   if(scene.weather==='rain'&&i%4===0){
    const k=(t*1.4+d)%1
    c.globalAlpha=(1-k)*.42;c.beginPath();c.ellipse(x,y,k*15,k*3,0,0,tau);c.stroke()
   }
  }
  const age=t-pulse
  if(age>0&&age<3.5){
   for(let j=0;j<3;j++){
    const a=age-j*.23
    if(a<=0)continue
    c.strokeStyle='#ffd896';c.lineWidth=1.6;c.globalAlpha=.62*max(0,1-a/3)
    c.beginPath();c.ellipse(727,742,120*a,19*a,0,0,tau);c.stroke()
   }
  }
 }
 function gate(){
  const v=scene.value,night=scene.neon>.61,day=scene.snow>.38,age=t-pulse
  const surge=age<3.2?sin(PI*age/3.2):0
  const lantern=night?720:731
  glow(lantern,518,63+9*sin(t*2)+75*surge,.36+.08*sin(t*3.9)+.5*surge)
  glow(lantern,763,42+6*sin(t*2),.21+.4*surge)
  if(!day||surge)glow(night?605:609,night?398:405,19+surge*38,day?surge*.7:.24+.15*sin(t*2.2)+surge)
  // Orbital sparks and a traveling pointer along the inner half of the clock.
  const R=night?266:day?262:251
  const theta=PI*(1.06+.88*v/100)+.038*sin(t*.66)
  for(let j=0;j<64;j++){
   const a=theta-j*.004,fade=1-j/64
   if(a<3.29||a>6.17)continue
   const x=836+cos(a)*R,y=391+sin(a)*R
   if(j===0)glow(x,y,27,.86)
   dot(x,y,j===0?3.6:1.22,'#fff9ca',fade*.87)
  }
  if(v>0&&v<100){
   const u=scene.neon||1-scene.snow
   if(u>.01&&u<.99){
    // Follow the same 250-degree sweep used by the scene's CSS mask.
    const x=1672-(u*1.16-.08)*2014
    for(let j=0;j<100;j++){
     const [a,b,d]=seeds[j],y=b*940
     glow(x+(.364*y)+(a-.5)*56,y,2+d*7,.36+.24*sin(t*3+a*8))
    }
   }
  }
  for(let i=0;i<42;i++){
   const [a,b,d,e]=seeds[i]
   const k=(a+t*(.04+d*.09))%1
   const x=lantern+(b-.5)*(39+k*130)+175*k+sin(k*9+t)*21
   const y=514-328*k+sin(t*1.1+i)*9
   const f=sin(k*PI)*(.4+.6*d)
   glow(x,y,4+e*5,f*.42);dot(x,y,1.1+e,'#ffe8a2',f*.9)
  }
  if(surge>0){
   for(let i=0;i<90;i++){
    const [a,b,d,e]=seeds[i]
    const k=min(1,age/(2.3+d)),angle=a*tau,r=k*(116+b*310)
    const x=lantern+cos(angle)*r,y=515+sin(angle)*r*.65-77*k*k
    glow(x,y,6+9*e,(1-k)*.92);dot(x,y,2,'#ffe5ad',1-k)
   }
  }
 }
 function sky(){
  const {w,h}=box,rain=scene.weather==='rain', snow=scene.weather==='snow'
  const count=q*(rain?116:snow?71:22)
  for(let i=0;i<count;i++){
   const [a,b,d,e]=seeds[i],z=.34+d*.83
   const x=(a*(w+80)+t*z*(rain?110:11)+sin(t+e*25)*z*13)%(w+80)-40
   const y=(b*(h+80)+z*t*(rain?745:34))%(h+80)-40
   if(rain)line(x,y,x+4*z,y+25*z,z,'#e1f3ff',z*.45)
   else if(!snow&&(scene.value>88||(x>w*.51&&scene.value>38))){
    if(b>.45)continue
    dot(w*a,b*h,.8*z+1,'#daf6ff',.75*pow(.5+.5*sin(t*(1+e)+i),3))
   }else dot(x,y,z*2.05,'#fff',z*.69)
  }
 }
 function draw(now){
  frame=requestAnimationFrame(draw)
  if(now-last<1000/[0,18,30,45][q]-1)return
  t+=min(.09,(now-last)/1000);last=now
  const {w,h,x,y,sx,sy}=box
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
  c.save();c.translate(x,y);c.scale(sx,sy)
  c.globalCompositeOperation='lighter'
  lake();gate();c.restore();sky()
 }
 function resume(){
  cancelAnimationFrame(frame)
  if(q&&!document.hidden){last=performance.now();frame=requestAnimationFrame(draw)}
 }
 function resize(bounds,level){
  box=bounds;q=level
  dpr=min(devicePixelRatio||1,[.5,1,1.35,1.75][q],Math.sqrt(3100000/(box.w*box.h)))
  canvas.width=Math.round(box.w*dpr);canvas.height=Math.round(box.h*dpr);resume()
 }
 return {resize,resume,awaken(){pulse=t}}
}
