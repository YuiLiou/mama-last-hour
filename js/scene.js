'use strict';
/* ───────── NPC 和畫面 ───────── NPC 只是畫出來的，不擋路。有哪些人、站在哪裡、能做什麼都問 story.js 的 eveMen、eveTask */
const faceOf=r=>{const i=new Image;i.src=FACE[r].src;i.alt='';i.className='px';return i};
const npcMan=r=>eveMen().find(m=>m.r===r)||null;
/* 離面前那一點最近的人。減 12 是讓人比旁邊的東西優先 */
function npcNear(px,py){let best=null;for(const m of eveMen()){if(m.gone||Math.hypot(m.x-S.x,m.y-S.y)>=30)continue;const d=Math.hypot(m.x-px,m.y-py)-12;if(!best||d<best.d)best={npc:m.r,x:m.x,y:m.y,d}}
 if(best){const q=eveTask(best.npc),m=best;m.word=q.word;m.mark=q.mark;m.use=()=>{const x=m.x-S.x,y=m.y-S.y;S.dir=Math.abs(x)>Math.abs(y)?(x<0?1:2):(y<0?3:0);q.run()}}return best}

function person(g,role,x,y,dir,f){g.fillStyle='#00000055';g.fillRect(x-7,y-1,14,3);g.drawImage(IMG[role],f*32,dir*32,32,32,x-16,y-30,32,32)}
/* NPC 站著，偶爾往旁邊看；茶哥靠近就轉過去 */
function npcItems(g,r,cx,cy,t){return eveMen().flatMap((m,i)=>{const x=Math.round(m.x-cx),y=Math.round(m.y-cy);if(x<-20||y<-4||x>VW+20||y>VH+36)return[];const a=S.x-m.x,b=S.y-m.y;
 return[{y:m.y,d(){if(eveAsleep(m.r))return eveNap(g,r,x,y,t);if(m.still||m.path.length)return person(g,m.r,x,y,m.path.length?m.dir:0,(m.walk|0)%4);
  person(g,m.r,x,y,Math.hypot(a,b)<40?Math.abs(a)>Math.abs(b)?(a<0?1:2):(b<0?3:0):[0,0,1,0,0,2][((t/2|0)+i*2)%6],0)}}]})}

/* ── 頭上的名字 ── 疊在一起時往上錯開，最多往上 5 行。茶哥的先排，再來是站得比較前面的人 */
const TAG_H=19,TAG={};
function tags(cx,cy){const men=eveMen();for(const r in TAG)if(r!==HERO&&!men.some(m=>m.r===r))TAG[r].hidden=true;const list=[{r:HERO,x:S.x,y:S.y},...men].flatMap(m=>{const e=TAG[m.r]??=(()=>{const e=el('span',{textContent:CAST[m.r].n,className:m.r===HERO?'me':''});$('tags').append(e);return e})(),x=m.x-cx,y=m.y-31-cy;
  return(e.hidden=x<-40||y<0||x>VW+40||y>VH+40)?[]:[{e,x:x*scale,y:y*scale,first:m.r===HERO}]}),done=[];
 for(const a of list.sort((a,b)=>b.first-a.first||b.y-a.y)){const w=a.e.w||=a.e.offsetWidth,low=a.y;for(let hit;low-a.y<TAG_H*5&&(hit=done.find(b=>Math.abs(a.x-b.x)<(w+b.w)/2+2&&Math.abs(a.y-b.y)<TAG_H));)a.y=hit.y-TAG_H;
  a.w=w;done.push(a);a.e.style.transform=`translate(${Math.round(a.x)}px,${Math.round(a.y)}px) translate(-50%,-100%)`}}

/* 放大鏡：還有新問題的人、還沒檢查的東西。正對著的那一個已經有箭頭，就不畫 */
function marks(g,r,cx,cy,t){const up=33+Math.ceil(20/scale),all=[...(eveFree()?eveThings().filter(q=>q.mark&&!(near&&near.eve===q.id)).map(q=>[q.x,q.y-24]):[]),...eveMen().filter(m=>!m.gone&&!(near&&near.npc===m.r)&&eveTask(m.r).mark).map(m=>[m.x,m.y-up])];
 for(const[X,Y]of all){const x=Math.round(X-cx)-6,y=Math.round(Y-cy)-15+(Math.sin(t*3+X)>0?1:0);if(x<-12||y<-14||x>VW||y>VH)continue;
  r(x+2,y,6,1,INK);r(x+1,y+1,8,1,INK);r(x,y+2,10,6,INK);r(x+1,y+8,8,1,INK);r(x+2,y+9,6,1,INK);r(x+8,y+8,3,3,INK);r(x+10,y+10,3,3,INK);
  r(x+2,y+1,6,8,'#f0c96d');r(x+1,y+2,8,6,'#f0c96d');r(x+3,y+2,4,6,'#d9f2ff');r(x+2,y+3,6,4,'#d9f2ff');r(x+3,y+3,2,1,'#fff');r(x+3,y+4,1,1,'#fff');r(x+9,y+9,1,1,'#c98f4a');r(x+10,y+10,2,2,'#c98f4a')}}
/* 箭頭：現在按按鈕會碰到的人或東西 */
function arrow(r,cx,cy,t){const x=Math.round(near.x-cx),y=Math.round(near.y-(near.npc?78:28)-cy)-8+(Math.sin(t*5)>0?1:0);r(x-4,y-1,9,3,INK);r(x-3,y+1,7,3,INK);r(x-2,y+3,5,3,INK);r(x-3,y,7,1,'#f0c96d');r(x-2,y+1,5,2,'#f0c96d');r(x-1,y+3,3,1,'#f0c96d');r(x,y+4,1,1,'#f0c96d')}

/* ── 一格畫面 ── 首頁也用同一間民宿當背景，只是沒有人 */
const BAR=56;
function render(){const g=cv,r=rect(g),t=REDUCED?0:clock,top=Math.ceil(BAR/scale),bot=touch?70:0,cx=clamp(Math.round(cam.x-VW/2),0,Math.max(0,MW*T-VW)),cy=clamp(Math.round(cam.y-12-VH/2),-top,Math.max(-top,MH*T-VH+bot));VX=cx;VY=cy;
 r(0,0,VW,VH,'#0a0f1a');g.drawImage(houseC,-cx,-cy);lakeUnder(g,r,cx,cy,t);nightSky(g,r,cx,cy,t);
 const list=[...FURN.map(f=>({y:(f.y+f.d/2)*T,d:()=>g.drawImage(f.img,f.x*T-cx,(f.y+f.d)*T-f.h-cy)})),...treeItems(g,r,cx,cy)];
 if(playing)list.push(...eveItems(g,r,cx,cy),...npcItems(g,r,cx,cy,t),{y:S.y,d:()=>person(g,HERO,Math.round(S.x-cx),Math.round(S.y-cy),S.dir,S.walk?(S.walk|0)%4:0)});
 for(const o of list.sort((a,b)=>a.y-b.y))o.d();
 drawLight(g,cx,cy);lakeLamps(g,r,cx,cy);if(!playing)return;
 marks(g,r,cx,cy,t);if(near&&!open())arrow(r,cx,cy,t);tags(cx,cy);eveOver(g)}
/* 先排好下一格再更新：某一格出錯時，遊戲才不會整個停住 */
let last=0;function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000||0);last=now;update(dt);render()}
