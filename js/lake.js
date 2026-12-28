'use strict';
/* ───────── 日月潭的夜景 ─────────
   露台外面的湖：岸線和深淺先畫在一塊一塊的畫布上，看到了才畫；水波、星星和月亮的倒影每一格重畫。
   晚上的光線（nightLight）只算一次：屋裡偏暖，外面偏藍，燈的附近比較亮，用 overlay 疊在畫好的畫面上 */
const PIER={x:35,y:23,w:2,h:3}; /* 露台下面的碼頭 */
const lakeDice=(x,y,n=0)=>chance(x*131+n*17+3,y*57+n); /* 每格固定的亂數 */
/* 湖的輪廓：一個大圓，邊緣有幾個小灣。算法和原本的遊戲一樣，這裡只看得到西邊這一角 */
for(let y=1;y<MH;y++)for(let x=HOUSE;x<MW;x++){if(floor[at(x,y)])continue;const u=(x-74.5)/31,v=(y-37)/34,a=Math.atan2(v,u),d=(Math.abs(u)**2.5+Math.abs(v)**2.5)**.4;
 if(d<.97+.05*Math.sin(a*3+1)+.045*Math.sin(a*5+2.4)+.025*Math.sin(a*9)||x<50&&y>21&&y<31)floor[at(x,y)]=6}
const lakeWet=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&floor[at(x,y)]===6;
/* 1 是岸、0 是水。碼頭底下算水；屋子的牆邊不畫成沙灘，所以也算水 */
const lakeBank=(x,y)=>{x=clamp(x,0,MW-1);y=clamp(y,0,MH-1);return lakeWet(x,y)||floor[at(x,y)]===10?0:x<HOUSE?+(y>29||y<23&&x>39):1};
/* 每格離岸（from 1）或離水（from 0）幾格 */
function lakeFar(from,most){const d=new Uint8Array(MW*MH).fill(most),q=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(lakeBank(x,y)===from){d[at(x,y)]=0;q.push(at(x,y))}
 for(let n=0;n<q.length;n++){const i=q[n],x=i%MW,y=i/MW|0;if(d[i]+1<most)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<MW&&Y<MH&&d[at(X,Y)]>d[i]+1){d[at(X,Y)]=d[i]+1;q.push(at(X,Y))}}}return d}
const lakeDeep=lakeFar(1,8),lakeInland=lakeFar(0,8);
const lakeSoft=(x,y)=>{let n=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)n+=lakeBank(x+a,y+b);return n/9}; /* 岸線磨圓 */
const lakeMine=(x,y)=>x>=HOUSE||x===HOUSE-1&&y<23||floor[at(x,y)]===6||floor[at(x,y)]===10; /* 這格地面歸這裡畫 */
const DEPTH=['#34748c','#2b6482','#235473','#1d4766','#193d5b','#163551'],PLOT=128,lakePlots={};
const landDice=(x,y)=>{let s=(x*7919+y*104729+77)%2147483647;s=s*16807%2147483647;return()=>(s=s*16807%2147483647)/2147483647};
function lakePlot(i,j){return lakePlots[i+'_'+j]??=(()=>{const[c,g]=mk(PLOT,PLOT),r=rect(g),N=PLOT/T;g.translate(-i*PLOT,-j*PLOT);
 for(let y=j*N;y<Math.min(MH,(j+1)*N);y++)for(let x=i*N;x<Math.min(MW,(i+1)*N);x++){if(!lakeMine(x,y))continue;
  const land=lakeBank(x,y),X=x*T,Y=y*T,soft=[],deep=[],f=floor[at(x,y)],paved=land&&f>8;if(land)groundTile(r,landDice(x,y),f||(lakeInland[at(x,y)]>2?0:8),x,y);
  if(paved)continue; /* 鋪好的路邊緣是直的，不磨圓 */
  for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){soft.push(lakeSoft(x+a,y+b));deep.push(lakeDeep[at(clamp(x+a,0,MW-1),clamp(y+b,0,MH-1))])}
  if(soft.every(v=>v===1))continue;
  const mix=(m,u,v)=>{const a=u<.5?0:1,b=v<.5?0:1,p=u+.5-a,q=v+.5-b,k=b*3+a;return(m[k]*(1-p)+m[k+1]*p)*(1-q)+(m[k+3]*(1-p)+m[k+4]*p)*q};
  for(let b=0;b<T;b++){let was=null,from=0;const flush=to=>{if(was){r(X+from,Y+b,to-from,1,was)}};
   for(let a=0;a<T;a++){const px=X+a,py=Y+b,u=(a+.5)/T,v=(b+.5)/T;let f=mix(soft,u,v);if(f>.15&&f<.85)f+=.045*(Math.sin(px*.23+py*.11)+Math.sin(py*.31-px*.07));
    let k;if(f>.72)k=null;else if(f>.66)k='#8f8a62';else if(f>.57)k='#b7a57c';else if(f>.52)k='#3a4654';else if(f>.485)k='#a9cbd8';else if(f>.4)k='#4b8ea0';
    else k=DEPTH[clamp(Math.floor(mix(deep,u,v)*.85-.5+.35*Math.sin(px*.06+Math.sin(py*.05)*2)+((px+py)&1)*.22),0,5)];
    if(land===0&&k===null)k='#b7a57c';if(k!==was){flush(a);was=k;from=a}}flush(T)}}
 return c})()}
/* 光在水面的倒影：一條一條往下、左右晃。c 顏色，n 幾條，w 最寬，*/
function lakeGlint(r,x,y,c,n,w,t,s=0){for(let i=0;i<n;i++){const X=Math.round(x+Math.sin(t*1.7+i*1.9+s)*(1+i*.35)),Y=Math.round(y+i*3),q=Math.max(1,Math.round((w-i*w/n*.6)*(.65+.35*Math.sin(t*2.3+i*2.4+s))));if(lakeWet((X+VX)/T|0,(Y+VY)/T|0))r(X-(q>>1),Y,q,1,c)}}
/* 燈：[點x, 點y, 顏色, 種類, 倒影離燈多遠]。post 是立在岸邊的燈，bulb 是掛著的小燈泡 */
const LAMP_C='#ffd98a',LAMPS=[];
for(let x=30;x<40;x++)if(x!==35)LAMPS.push([x*T+(x>35?12:4),PIER.y*T-9,['#ffd98a','#ff9d7a','#ffe9b0','#9fe0c0'][x%4],'bulb',14]);
for(const y of[5,11,17])LAMPS.push([42*T+11,y*T,LAMP_C,'post',0]);

function lakeUnder(g,r,cx,cy,t){const x0=Math.max(28,Math.floor(cx/T)),y0=Math.max(0,Math.floor(cy/T)),x1=Math.min(MW-1,Math.floor((cx+VW)/T)),y1=Math.min(MH-1,Math.floor((cy+VH)/T));if(x1<28)return;
 for(let j=Math.floor(y0*T/PLOT);j<=Math.floor(y1*T/PLOT);j++)for(let i=Math.floor(x0*T/PLOT);i<=Math.floor(x1*T/PLOT);i++)g.drawImage(lakePlot(i,j),i*PLOT-cx,j*PLOT-cy);
 /* 水波、星星的倒影 */
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(floor[at(x,y)]!==6)continue;const q=lakeDice(x,y),deep=lakeDeep[at(x,y)],X=x*T-cx,Y=y*T-cy;
  if(q<.5&&deep>1){const s=Math.sin(t*1.1+q*40),w=Math.round(5+q*8+s*2);r(X+q*18+Math.sin(t*.5+q*9)*3|0,Y+(q*97%13|0),w,1,s>.2?'#3f7096':'#2f5b80')}
  else if(deep<2&&q<.8){const s=Math.sin(t*1.4+x*.9+y*1.3);if(s>0)r(X+3+s*4|0,Y+5+(q*7|0),6,1,'#6fa9b8')}
  const s=lakeDice(x,y,5);if(deep>2&&s<.25){g.globalAlpha=REDUCED?.8:.25+(.5+.5*Math.sin(t*(1.3+s*3)+s*60))*.75;r(X+(s*173%14|0),Y+(s*311%14|0),1,1,'#eaf2ff');g.globalAlpha=1}}
 /* 月亮的倒影跟著看的人走 */
 const X=Math.round(VW*.72-(cx/(140*T)-.4)*VW*.35),Y=Math.round(VH*.24);for(let i=0;i<22;i++){const h=Math.sqrt(Math.max(0,121-(i-10.5)**2)),gap=i===13||i===17||i===20,dx=Math.round(Math.sin(t*1.5+i*.8)*(i>11?1.4:.6));if(!gap&&lakeWet((X+cx)/T|0,(Y+i+cy)/T|0))r(X-Math.round(h)+dx,Y+i,Math.round(h)*2,1,i>14?'#e9dfae':'#f8f2d6')}
 for(const[a,b,w]of[[-5,5,4],[2,8,3],[-2,11,5]])if(lakeWet((X+cx)/T|0,(Y+b+cy)/T|0))r(X+a,Y+b,w,2,'#e0d7ae');
 g.globalAlpha=.75;lakeGlint(r,X,Y+25,'#e9dfae',13,20,t);g.globalAlpha=1;
 for(const[x,y,c,kind,off]of LAMPS){const X=x-cx,Y=y-cy;if(X>-20&&X<VW+20&&Y>-50&&Y<VH+10)lakeGlint(r,X,Y+(kind==='post'?6:off),c,kind==='bulb'?6:9,kind==='bulb'?6:9,t,x)}
 g.drawImage(houseC,28*T,22*T,12*T,T,28*T-cx,22*T-cy,12*T,T); /* 露台欄杆蓋在水上 */
 lakePier(r,cx,cy)}
/* 木棧碼頭：底下有影子，兩邊有木樁 */
function lakePier(r,cx,cy){const x=PIER.x*T-cx,y=PIER.y*T-cy-10,w=PIER.w*T,h=PIER.h*T+10;if(x>VW+20||y>VH+20||x+w<-20||y+h<-20)return;
 r(x-1,y+h,w+2,5,'#0f2438');r(x-1,y,w+2,h+1,INK);for(let i=0;i<h;i+=4)r(x,y+i,w,3,i%12?'#9a7750':'#8a6a47');r(x,y,1,h,'#c9a87a');
 const post=(a,b)=>{r(a-1,b-9,5,14,INK);r(a,b-8,3,12,'#7a5638');r(a,b-8,1,12,'#a97e54')};for(let i=9;i<=h;i+=25){post(x-3,y+i+2);post(x+w,y+i+2)}}

/* 湖岸兩三格寬的一排樹，再往裡面稀疏一點 */
const LAKE_TREES=[];for(let y=2;y<MH;y++)for(let x=HOUSE;x<MW;x++){const d=lakeInland[at(x,y)],q=lakeDice(x,y,9);if(floor[at(x,y)]||[1,2].some(n=>walk(x,y-n))||walk(x-1,y-1)||walk(x+1,y-1))continue;if(d>0&&d<8&&q<(d<4?.3:.16)&&(x>43||y<3))LAKE_TREES.push([x,y])}
const treeItems=(g,r,cx,cy)=>[...TREES,...LAKE_TREES].flatMap(([x,y])=>{const X=x*T-7-cx,Y=(y+1)*T-44-cy;return X<-30||Y<-44||X>VW||Y>VH?[]:[{y:(y+.8)*T,d(){g.globalAlpha=.3;r(X+6,Y+41,18,3,'#000');g.globalAlpha=1;g.drawImage(treeC,X,Y)}}]});
/* 燈和光暈，畫在最上面 */
const glowC=(()=>{const[c,g]=mk(64,64),q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'rgba(255,218,130,.42)');q.addColorStop(.35,'rgba(255,205,110,.17)');q.addColorStop(1,'rgba(255,200,100,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return c})();
const lakeGlow=(g,x,y,z)=>g.drawImage(glowC,Math.round(x-z/2),Math.round(y-z/2),z,z);
function lakeLamps(g,r,cx,cy){for(const[x,y,c,kind]of LAMPS){const X=x-cx,Y=y-cy;if(X<-40||Y<-40||X>VW+40||Y>VH+60)continue;
 if(kind==='bulb'){r(X-1,Y-1,3,4,INK);r(X,Y,1,2,c);r(X-1,Y,3,1,c);lakeGlow(g,X,Y,22)}
 else{r(X-1,Y-17,4,24,INK);r(X,Y-16,2,22,'#5d6875');r(X-3,Y-23,8,9,INK);r(X-2,Y-22,6,7,c);r(X-1,Y-21,4,3,'#fff3cf');lakeGlow(g,X+1,Y-18,64)}}}

/* ───────── 天空和光線 ───────── */
/* 民宿北邊露出來的一條天空，有星星 */
function nightSky(g,r,cx,cy,t){const low=T-cy,w=(HOUSE-1)*T-cx;if(low<=0)return;r(0,0,VW,-cy,'#16294a');if(w>0)r(0,0,w,low,'#16294a');
 for(let i=0;i<40;i++){const x=i*53%746-cx,y=low-3-i*29%44;if(x>0&&x<Math.min(VW,w)){g.globalAlpha=.35+.65*Math.abs(Math.sin(t*(.6+i%5*.2)+i));r(x,y,i%7?1:2,i%7?1:2,'#eaf2ff')}}g.globalAlpha=1}
const nightLight=(()=>{const near=new Float32Array(MW*MH),add=(px,py,far)=>{const x=px/T,y=py/T;for(let b=0;b<MH;b++)for(let a=0;a<MW;a++)near[at(a,b)]=Math.max(near[at(a,b)],1-Math.hypot(a+.5-x,b+.5-y)/far)};
 for(const[x,y,,kind]of LAMPS)if(kind==='post')add(x,y,3);for(const x of[4,8,12,16,26])add(x*T,29.5*T,2.2);add(21*T,29.6*T,3);
 const open=(x,y)=>x>=HOUSE-1||y>=YARD||look[at(x,y)]===6||floor[at(x,y)]===6||floor[at(x,y)]===10,[c,g]=mk(MW,MH),ink=g.createImageData(MW,MH);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=at(x,y),out=open(x,y),base=out?[107,120,149]:[126,120,117],v=out?near[i]:0;[163,140,112].forEach((w,n)=>{ink.data[i*4+n]=base[n]+(w-base[n])*v});ink.data[i*4+3]=255}
 g.putImageData(ink,0,0);return c})();
function drawLight(g,cx,cy){g.globalCompositeOperation='overlay';g.imageSmoothingEnabled=true;g.drawImage(nightLight,-cx,-cy,MW*T,MH*T);g.imageSmoothingEnabled=false;g.globalCompositeOperation='source-over'}
