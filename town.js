
const $=s=>document.querySelector(s), main=$('main'), view=$('#view'), sound=$('#sound');
for(let i=0;i<26;i++){
 const star=document.createElement('i');star.className='star';
 star.style.cssText='left:'+Math.random()*80+'%;top:'+Math.random()*25+'%;animation-delay:-'+Math.random()*10+'s';
 main.append(star)
}

const nav=$('#nav'),toggle=$('#toggle'),mode=$('#mode'),picker=$('#switcher');
function menu(open){nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',open)}
function options(open){picker.hidden=!open;mode.setAttribute('aria-expanded',open)}
toggle.onclick=()=>menu(!nav.classList.contains('open'));
mode.onclick=()=>options(picker.hidden);
document.addEventListener('click',e=>{
 if(!e.target.closest('#toggle'))menu(false);
 if(!e.target.closest('#mode'))options(false)
});
function route(){
 const id=location.hash.slice(1);
 const page=Array.from(document.querySelectorAll('.panel')).find(p=>p.dataset.page===id);
 document.querySelectorAll('.panel').forEach(p=>p.hidden=p!==page);
 $('.intro').hidden=!!page;
 nav.querySelectorAll('a').forEach(a=>{
  if(a.hash==='#'+(page?id:'home'))a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current')
 });
 document.title=(page?page.getAttribute('aria-label')+' · ':'')+'Heap of Hope · LixNova';
 if(page){page.scrollTop=0;page.focus({preventScroll:true})}
 menu(false);options(false)
}
window.addEventListener('hashchange',route);route();
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 if(!picker.hidden){options(false);mode.focus()}
 else if(nav.classList.contains('open')){menu(false);toggle.focus()}
 else if(main.classList.contains('quiet'))view.click();
 else if($('.intro').hidden)location.hash='home'
});
const phases={
 auto:['自动','跟随本地时间','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2'],
 dawn:['清晨','晨雾初散','M2 18h20M6 18a6 6 0 0 1 12 0M12 9V2m-3 3 3-3 3 3M3 10l2 2m16-2-2 2'],
 day:['白天','晴空海湾','M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2'],
 coast:['黄昏','暮色海岸','M2 16h20M5 20h14M6 16a6 6 0 0 1 12 0M12 3v3M3 7l2 2M21 7l-2 2'],
 night:['夜晚','月下星河','M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12ZM17 3v6m-3-3h6']
};
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
let pref='auto',target='',current=$('.scene');
try{const saved=localStorage.getItem('town-time');if(Object.hasOwn(phases,saved))pref=saved}catch{}
function localPhase(h){return h<5?'night':h<8?'dawn':h<17?'day':h<19?'coast':'night'}
function switchScene(t){
 target=t;
 const next=new Image();next.className='scene';next.alt=current.alt;
 next.onload=()=>{
  if(t!==target)return;
  const before=current;
  next.style.opacity=0;before.after(next);current=next;
  document.documentElement.dataset.time=t;
  $('.caption span').textContent=phases[t][1];
  next.getBoundingClientRect();next.style.opacity=1;
  setTimeout(()=>before.remove(),1050)
 };
 next.onerror=()=>{if(t===target&&t!=='coast')switchScene('coast')};
 next.src=t+'.jpg'
}
function tick(){
 const now=new Date(), t=pref==='auto'?localPhase(now.getHours()):pref;
 $('.caption time').textContent=now.toTimeString().slice(0,5);
 if(target!==t)switchScene(t);
 const title=pref==='auto'?'自动 · '+phases[t][0]:phases[t][0];
 if(mode.textContent!==title)mode.innerHTML=icon(phases[t][2])+title+icon('M5 9l7 7 7-7');
 for(const b of picker.children)b.setAttribute('aria-pressed',b.value===pref)
}
for(const [id,[title,note,path]] of Object.entries(phases)){
 const b=document.createElement('button');b.value=id;
 b.innerHTML=icon(path)+title+'<small>'+note+'</small>';
 b.onclick=()=>{pref=id;try{localStorage.setItem('town-time',id)}catch{}tick();options(false);mode.focus()};
 picker.append(b)
}
tick();setInterval(tick,15000);document.addEventListener('visibilitychange',tick);
function label(b,on,title){b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',title);b.title=title}
view.onclick=()=>{const q=main.classList.toggle('quiet');label(view,q,q?'恢复界面':'只看风景')};
let ctx,timer;
function ring(){
 const t=ctx.currentTime;
 const f=[659.25,783.99,880,987.77,1174.66][Math.floor(Math.random()*5)];
 for(const [multiple,amp] of [[1,.045],[2.01,.009],[3.92,.003]]){
 const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f*multiple;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.02);g.gain.exponentialRampToValueAtTime(.00001,t+4/multiple);
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+4.1)
 }
 timer=setTimeout(ring,1200+Math.random()*3500)
}
sound.onclick=()=>{if(ctx){clearTimeout(timer);ctx.close();ctx=null;label(sound,false,'听风铃')}else{ctx=new AudioContext();ctx.resume();ring();label(sound,true,'关闭风铃')}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ctx)sound.click()});
