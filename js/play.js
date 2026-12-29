'use strict';
/* ───────── 狀態、視窗、操作、走路 ───────── */
let playing=false,S=null,near=null,clock=0; /* S：茶哥 {x,y 腳的位置（點）, dir 0 下 1 左 2 右 3 上, walk}；near：面前可以互動的人或東西；clock：打開網頁後經過的秒數 */

/* ── 視窗 ── */
let toastT;function toast(m){const e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}
const open=()=>!!document.querySelector('dialog[open]');
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
/* 點視窗外面就關掉 */
document.querySelectorAll('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});d.addEventListener('close',()=>{if(!open()&&document.activeElement)document.activeElement.blur();ui()})});
function show(d){keys.clear();stickOff();$(d).showModal();ui()}
const button=(text,fn,className='alt')=>el('button',{type:'button',className,textContent:text,onclick:fn});
const calm=()=>playing&&!open(); /* 在屋裡走動，沒有視窗開著 */
/* 玩的時候才有的按鈕，開視窗時收起來 */
function ui(){const p=calm();$('act').hidden=$('eveBtn').hidden=!p;$('stick').hidden=!p||!touch;if(joy.id===null)stickHome()}

/* ── 鍵盤 ── */
const keys=new Set(),MAP={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
let touch=matchMedia('(pointer: coarse)').matches;const joy={x:0,y:0,id:null,bx:0,by:0};
const isUse=e=>['Space','Enter','NumpadEnter','KeyE'].includes(e.code);
function interact(){if(calm()&&near)near.use()}
/* 用方向鍵選選項：左右照順序走，上下找隔壁那一排最近的，走到底就繞回另一頭。boxes 是每顆按鈕的位置，回傳要去第幾顆 */
const MENUS=[];
function menuNext(boxes,i,d){const n=boxes.length;if(i<0)return d==='u'||d==='l'?n-1:0;if(d==='l'||d==='r')return(i+(d==='r'?1:n-1))%n;
 const s=d==='d'?1:-1,mid=b=>b.left+b.width/2,a=boxes[i];let best=-1,score=1e9;boxes.forEach((b,j)=>{const y=(b.top-a.top)*s;if(y<a.height/2)return;const q=Math.round(y)*1e3+Math.abs(mid(b)-mid(a));if(q<score){score=q;best=j}});
 return best<0?(s>0?0:n-1):best}
function menuKey(e,d){const m=MENUS.map($).find(m=>m.open);if(!m)return false;if(d&&m===$('npcTalk')){if(d==='l'&&!e.repeat)npcBack();return true} /* 對話時 ← 是上一句，其他方向沒有作用 */
 const all=[...m.querySelectorAll('button:not([disabled])')],i=all.indexOf(document.activeElement);
 if(d&&all.length){all[menuNext(all.map(b=>b.getBoundingClientRect()),i,d)].focus();return true}
 if(isUse(e)&&e.repeat)return true; /* 按著不放打開選單時，不要馬上又選了第一個 */
 if(e.code==='KeyE'&&i>=0){all[i].click();return true}
 return false}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey){keys.clear();return}const d=MAP[e.code],on=e.target&&e.target.tagName==='BUTTON';
 if(e.code==='KeyP'&&!e.repeat&&playing)return toggleMusic();
 if(open()){if(eveKey(e)||menuKey(e,d))e.preventDefault();return}
 if(!playing)return;
 if(d){keys.add(d);e.preventDefault()}
 else if(isUse(e)&&(!on||e.target===$('act'))){e.preventDefault();if(!e.repeat)interact()}});
addEventListener('keyup',e=>keys.delete(MAP[e.code]));addEventListener('blur',()=>{keys.clear();stickOff()});

/* ── 手機的搖桿 ── 碰畫面的哪裡都可以，搖桿會跑到手指下面 */
const view=$('view');
function stickHome(){const s=$('stick');s.classList.add('idle');s.style.left='calc(88px + env(safe-area-inset-left))';s.style.top=innerHeight-90+'px';s.firstElementChild.style.transform=''}
function stickOff(){joy.id=null;joy.x=joy.y=0;stickHome()}
view.addEventListener('pointerdown',e=>{if(!calm())return;if(e.pointerType!=='mouse'&&!touch){touch=true;ui()}
 if(e.pointerType==='mouse'||joy.id!==null)return;joy.id=e.pointerId;joy.bx=e.clientX;joy.by=e.clientY;try{view.setPointerCapture(e.pointerId)}catch{}const s=$('stick');s.classList.remove('idle');s.style.left=e.clientX+'px';s.style.top=e.clientY+'px'});
view.addEventListener('pointermove',e=>{if(e.pointerId!==joy.id)return;let x=e.clientX-joy.bx,y=e.clientY-joy.by;const d=Math.hypot(x,y),m=44;if(d>m){x*=m/d;y*=m/d}$('stick').firstElementChild.style.transform=`translate(${x}px,${y}px)`;joy.x=d<8?0:x/m;joy.y=d<8?0:y/m});
for(const t of['pointerup','pointercancel'])view.addEventListener(t,e=>{if(e.pointerId===joy.id)stickOff()});
$('act').onclick=interact;

/* ── 鏡頭和走路 ── */
let VX=0,VY=0; /* 畫面左上角在地圖的哪一點 */
const cam={x:20.5*T,y:9*T},cv=view.getContext('2d');let VW=320,VH=200,scale=2; /* VW、VH：畫面看得到幾點；scale：一點放大幾倍 */
/* 鏡頭跟著茶哥走，一次大約看到一個房間 */
function resize(){if(!innerWidth||!innerHeight)return;scale=clamp(Math.round(Math.min(innerWidth,innerHeight)/190),2,6);VW=Math.ceil(innerWidth/scale);VH=Math.ceil(innerHeight/scale);view.width=VW;view.height=VH;view.style.width=VW*scale+'px';view.style.height=VH*scale+'px';cv.imageSmoothingEnabled=false;ui()}
addEventListener('resize',resize);
const block=(x,y)=>[[-5,-6],[4,-6],[-5,0],[4,0]].some(([a,b])=>{const i=Math.floor((x+a)/T),j=Math.floor((y+b)/T);return i<0||j<0||i>=MW||j>=MH||!!solid[at(i,j)]});
function moveHero(dt){const s=S;let mx=0,my=0;if(!open()){mx=(keys.has('r')?1:0)-(keys.has('l')?1:0)+joy.x;my=(keys.has('d')?1:0)-(keys.has('u')?1:0)+joy.y}
 const m=Math.hypot(mx,my);if(m<=.15){s.walk=0;return}if(m>1){mx/=m;my/=m}
 const v=92*dt,nx=s.x+mx*v;let ny=s.y;
 /* 被轉角擋住時，自動往旁邊滑進開口 */
 const slide=axis=>{for(let o=1;o<=10;o++)for(const q of[o,-o])if(axis==='x'?!block(nx,s.y+q)&&!block(s.x,s.y+Math.sign(q)):!block(s.x+q,ny)&&!block(s.x+Math.sign(q),s.y)){const z=Math.sign(q)*Math.min(o,v);if(axis==='x'){if(!block(s.x,s.y+z))s.y+=z}else if(!block(s.x+z,s.y))s.x+=z;return}};
 if(!block(nx,s.y))s.x=nx;else if(Math.abs(my)<.35)slide('x');ny=s.y+my*v;if(!block(s.x,ny))s.y=ny;else if(Math.abs(mx)<.35)slide('y');
 s.dir=Math.abs(mx)>=Math.abs(my)?(mx<0?1:2):(my<0?3:0);s.walk+=dt*8}
function update(dt){clock+=dt;if(!playing){eveTick(dt);return}
 moveHero(dt);const[fx,fy]=[[0,8],[-8,0],[8,0],[0,-8]][S.dir];near=eveNear(S.x+fx,S.y+fy);
 const a=$('act'),w=near?near.word:eveFree()&&eveNoMore()?'去找 LuLu':'找人問話';if(a.textContent!==w)a.textContent=w;a.classList.toggle('on',!!near);
 cam.x+=(S.x-cam.x)*Math.min(1,dt*10);cam.y+=(S.y-cam.y)*Math.min(1,dt*10);
 npcTick(dt);eveTick(dt)}
