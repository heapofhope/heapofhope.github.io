// Articulated foreground and distant scenery. Units are pixels in the source painting.
function livingShore(layer){
 const g=layer.getContext('2d'),{sin,cos,exp,max,min}=Math
 let source,parts,angle=0,v=0,paper=0,u=0,lastRing=0
 function surface(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el.getContext('2d')
 }
 // Cache each joint's texture and soft boundary just once per time of day.
 function cut(x,y,w,h,path,soft=4,sx=x,sy=y,sw=w){
  const a=surface(w,h)
  a.save();a.shadowColor='black';a.shadowBlur=soft;a.shadowOffsetX=2048
  a.translate(-2048-x,-y);a.fill(new Path2D(path));a.restore()
  a.globalCompositeOperation='source-in'
  a.drawImage(source,sx,sy,sw,h,0,0,w,h)
  return ()=>g.drawImage(a.canvas,x,y)
 }
 function joint(x,y,r,draw){
  g.save();g.translate(x,y);g.rotate(r);g.translate(-x,-y);draw();g.restore()
 }
 function rig(night){
  const leaves=[
   // branch pivot, crown centre, radii and flexibility
   [1215,-6,1154,24,65,47,.058],[1350,-6,1270,24,70,58,.041],
   [1440,6,1357,79,66,53,.053],[1492,128,1396,167,76,51,.039],
   [1510,74,1477,61,41,55,.034],[1555,10,1564,41,48,37,.04],
   [72,570,23,515,61,44,.048],[46,633,41,585,68,59,.041],
   [57,737,32,662,50,41,.064],[111,794,86,716,44,45,.062],
   [24,797,18,719,45,36,.073],[48,899,39,812,63,58,.075],
   [158,860,142,778,55,38,.072],[185,916,170,831,55,44,.086],
   [248,832,222,785,42,47,.063],[258,955,246,892,40,39,.083],
   [315,925,302,860,42,33,.062],[359,872,358,806,55,45,.049],
   [1440,664,1411,647,30,16,.082],[1515,647,1475,606,57,29,.073],
   [1541,625,1534,567,28,39,.064],[1583,627,1608,578,35,25,.094],
   [1639,608,1653,552,30,43,.079]
  ].map(([px,py,x,y,a,b,k])=>{
   const d=cut(x-a-16,y-b-16,2*a+32,2*b+32,
    `M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0`,10)
   return (t,wind)=>{
    const f=t-x*.00085+y*.00032
    const gust=sin(1.9*f)+.44*sin(3.3*f+x*.013)+.19*sin(6*f+y)
    joint(px,py,k*(.28*wind+(.44+wind*.26)*gust),d)
   }
  })
  const head=cut(1146,406,216,188,'M1165 436L1324 420L1342 548L1289 570L1215 564L1161 555Z',10)
  const chest=cut(1191,540,200,170,'M1218 554L1305 556L1383 642L1376 682L1209 689Z',11)
  const left=cut(1170,430,83,89,'M1181 445L1232 453L1238 482L1202 503Z',5)
  const right=cut(1260,411,83,92,'M1277 462L1314 423L1326 476L1283 477Z',5)
  const tip=cut(1155,666,105,98,'M1160 714Q1169 662 1204 683L1218 696L1245 714L1232 748L1195 742Z',4)
  const underTail=cut(1155,666,105,98,'M1165 722L1171 679L1202 677L1219 701L1213 728L1198 741Z',6,1065,687)
  // Sample the unobstructed ridge on the right, keeping the horizon at its original height.
  const domeBack=cut(1442,322,102,100,'M1487 334H1500V344L1532 353V411H1455V354L1487 344Z',6,1367,322)
  const ridge=cut(1457,392,78,137,'M1485 399H1505V420L1520 421L1518 487L1509 522H1461L1474 433L1484 422Z',6,1516,392,43)
  const sky=()=>{domeBack();ridge()}
  const glass=cut(1455,340,78,72,'M1490 343H1498V351C1527 354 1532 397 1512 401Q1494 406 1470 401C1454 381 1467 355 1490 351Z',1)
  const tag=cut(1462,419,59,103,'M1481 429L1511 427Q1515 461 1501 514L1468 509Q1484 474 1481 429Z',1)
  const clouds=surface(1200,440),mask=surface(1200,440)
  mask.shadowColor='black';mask.shadowBlur=32;mask.shadowOffsetX=2048
  mask.translate(-2048-160,-115)
  mask.fill(new Path2D('M293 256L808 146L1100 191L1160 247L1172 367L1064 415L1060 508L420 524L302 402Z'))
  if(night){
   mask.globalCompositeOperation='destination-out'
   mask.beginPath();mask.arc(939,327,93,0,Math.PI*2);mask.fill()
  }
  function skyDrift(offset){
   const p=offset%132
   clouds.globalCompositeOperation='source-over'
   clouds.drawImage(source,160-p,115,1200,440,0,0,1200,440)
   clouds.globalAlpha=.5-.5*cos(Math.PI*p/132)
   clouds.drawImage(source,292-p,115,1200,440,0,0,1200,440)
   clouds.globalAlpha=1;clouds.globalCompositeOperation='destination-in'
   clouds.drawImage(mask.canvas,0,0);g.drawImage(clouds.canvas,160,115)
  }
  return {leaves,head,chest,left,right,tip,underTail,sky,glass,tag,skyDrift}
 }

 function kitten(t,pet,looking){
  const breath=sin(t*1.84+.3*sin(t*.83)), lift=-2.3*breath
  const wave=.5+.5*sin(2.24*t+.78*sin(t*.68))
  parts.underTail()
  joint(1225,726,.035+(.19+(pet>t?.16:0))*wave,parts.tip)
  g.save();g.translate(-breath*1.6,lift*.65)
  parts.chest();g.restore()
  if(looking)return
  const twitch=p=>exp(-p*p*13)*sin(19*p)
  const flick=twitch(t%7.7-2)+.74*twitch(t%11.9-5.5)
  g.save();g.translate(0,lift)
  joint(1259,554,.024*sin(t*.98)+.036*sin(t*.45),()=>{
   parts.head()
   joint(1217,481,.17*flick,parts.left)
   joint(1295,470,-.18*twitch(t%8.7-2.24)+.018*sin(t*2),parts.right)
  })
  g.restore()
 }
 function bell(t,dt,wind,ring){
  if(ring>lastRing){v+=1.26;u-=.85;lastRing=ring}
  // Substeps keep the coupled pendulums stable at low frame rates.
  for(let left=dt;left>0;left-=1/90){
   const h=min(left,1/90)
   const gust=wind*(.54+.67*sin(2.8*t)+.31*sin(4.7*t))
   const acc=-34*angle-2*v-2.1*gust
   v+=acc*h;angle+=v*h
   u+=(-19*paper-2.4*u-3*gust-.62*acc)*h;paper+=u*h
  }
  parts.sky()
  g.save();g.translate(1493,333);g.rotate(angle)
  g.strokeStyle='#4b3526';g.lineWidth=2.4
  g.beginPath();g.moveTo(0,-2);g.lineTo(0,18);g.stroke()
  g.translate(-1493,-333);parts.glass()
  joint(1494,397,paper-angle,()=>{
   g.beginPath();g.moveTo(1494,396);g.lineTo(1496,435);g.stroke();parts.tag()
  })
  g.restore()
  return 1493-47*sin(angle)
 }
 function water(t,wind,night){
  g.save()
  g.clip(new Path2D('M569 646L812 635L858 623H1070L1110 628H1195V672L1150 703L968 745L880 772L747 733L707 706H595Z'))
  // Opposing wave trains approach the viewer in perspective.
  for(let j=0;j<52;j++){
   const z=((j+t*1.52)%52)/52, y=624+154*z*z
   const x=560+((j*137+12*t)%690), span=28+z*109
   g.globalAlpha=.22*sin(Math.PI*z)*(.75+.23*wind)
   g.lineWidth=.6+z*1.65
   for(const sign of [-1,1]){
    g.strokeStyle=sign<0?'#12285e':night?'#b6dfff':'#fffbe8'
    g.beginPath()
    for(let i=0;i<=20;i++){
     const X=x+span*i/20
     const Y=y+z*(2*sin(.059*X+2*t+j)+sin(.11*X-3*t)+sign)
     if(i)g.lineTo(X,Y);else g.moveTo(X,Y)
    }
    g.stroke()
   }
  }
  g.restore()
 }
 return (img,{t,dt,phase,wind,ring,pet,drift,looking,ratio,ox,oy,s,fade})=>{
  if(source!==img){source=img;parts=rig(phase==='night')}
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,layer.width,layer.height)
  g.setTransform(ratio*s,0,0,ratio*s,ox*ratio,oy*ratio)
  layer.style.opacity=String(fade)
  parts.skyDrift(drift*.21)
  water(t,wind,phase==='night')
  for(const sway of parts.leaves)sway(t,wind)
  kitten(t,pet,looking)
  return bell(t,dt,wind,ring)
 }
}
