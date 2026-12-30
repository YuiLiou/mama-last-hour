'use strict';
/* ───────── 最後一小時：故事的流程 ─────────
   一個人玩的劇本殺：玩家是茶哥，其他人是 NPC，LuLu 是主持人。設計見 docs/story.md，線索和台詞在 story-lines.js。
   ・四輪，每一輪都是 23:00 到 23:59。第一輪是第 7 次，玩家以為是普通的跨年夜，拍完合照才發現時間重來
   ・**程式裡的 round 從 0 開始**：0 是第一輪，3 是第四輪。第一輪是後來加的，這樣舊進度的 1～3 不用改
   ・時間只在問話和檢查時前進，走路不花時間；時間一到，NPC 會自己走到下一個地方
   ・不連網路，進度只留在這支裝置（store 的 eve），關掉網頁再回來會接著玩
   ・流程寫在 step：故事段落（EVE_STEP）在沒有視窗開著時自動往下跑，free 是自由調查 */
const EVE_ASK_MIN=3,EVE_LOOK_MIN=1,EVE_LATE=35,EVE_LAST=59; /* 問一次、檢查一次過幾分；第四輪幾分開始排除輪；幾分結束 */
const EVE_BELL={20:'阿甫的無人機起飛了',30:'宵夜送到了！',40:'花醬開始直播洗碗',45:'安哥拿藥給呱呱',50:'呱呱昏睡了，大家往客廳走'},EVE_BELL_LATE={30:'宵夜送到了！',40:'大家都在客廳，沒有新的字條',50:'呱呱昏睡了，叫不醒'}; /* 排除輪大家都在客廳，沒有人能偷偷寫字條。30 只有猜錯重來那一輪會用到，那時候從頭就是排除輪 */
const EVE_BELL_FROM={45:1}; /* 第幾輪才開始提醒。第一輪不說拿藥，不然緊接著呱呱昏睡，等於直接說出是藥；第二輪起「今晚流程」本來就寫了 */
const EVE_IDS=[...Object.keys(EVE_CLUE),...EVE_WHO.flatMap(r=>EVE_ASK[r].map(q=>q.id))],EVE_RANKS=['luck','part','near','again','star']; /* 結局由差到好 */
const EVE_TICKS=EVE_GRID.flatMap(q=>EVE_WHO.map(r=>q.id+'-'+r)); /* 推理表的每一格 */

/* ───────── 進度 ───────── {round 第幾輪（從 0 開始）, lap 今晚第幾次, min 23 點幾分, step 演到哪裡, late 排除輪開始了沒, got 有哪些線索和證詞,
   off 劃掉誰, tick 推理表勾了哪幾格, act 第三輪做了什麼 [提案, 結果], says 第三輪的討論選誰, fear 紫柔替我問了誰, vote [錨點, 共犯], proof 指認用的證物 [錨點, 錨點, 共犯], why 動機的兩半說對了沒 [想要什麼, 怕什麼], tries 說錯人幾次, end 這次的結局, best 最好的結局, top 最高的完成度} */
let eveBook; /* undefined 是還沒讀，null 是沒有進度 */
function eveLoad(){const o=obj(store.get().eve),int=(v,a,b)=>Number.isInteger(v)?clamp(v,a,b):a,who=v=>EVE_WHO.includes(v)?v:'',list=(v,ok)=>Array.isArray(v)?ok.filter(id=>v.includes(id)):[],vote=Array.isArray(o.vote)?o.vote:[];
 /* 只有三輪的那一版（2026-12-29 以前）：還停在最開頭的，從新的第一輪開始。其他的 round 是 1～3，照樣接著玩 */
 if(o.step==='open'){o.round=0;o.lap=7}
 const round=int(o.round,0,3);
 return typeof o.step==='string'&&(o.step==='free'||o.step==='done'||Object.hasOwn(EVE_STEP,o.step))?{round,lap:int(o.lap,7+round,999),min:int(o.min,0,EVE_LAST),step:o.step,late:o.late===true,got:list(o.got,EVE_IDS),off:list(o.off,EVE_WHO),tick:list(o.tick,EVE_TICKS),
  act:Array.isArray(o.act)&&o.act.length===2&&o.act.every(s=>typeof s==='string')?o.act:null,says:who(o.says),fear:who(o.fear),vote:[who(vote[0]),who(vote[1])],proof:Array.isArray(o.proof)?o.proof.filter(id=>EVE_IDS.includes(id)).slice(0,3):[],why:[0,1].map(i=>o.why===true||Array.isArray(o.why)&&o.why[i]===true),tries:int(o.tries,0,999),end:Object.hasOwn(EVE_END,o.end)?o.end:'',best:Object.hasOwn(EVE_END,o.best)?o.best:'',top:Object.hasOwn(EVE_END,o.best)?int(o.top,EVE_END[o.best].min,100):0}:null}
const eveNow=()=>eveBook===undefined?eveBook=eveLoad():eveBook;
const eveOn=()=>playing&&!!eveNow(); /* 正在故事裡（不是停在首頁） */
const eveGoing=()=>{const o=eveNow();return!!o&&o.step!=='done'}; /* 有演到一半的進度 */
const eveFree=()=>eveOn()&&eveNow().step==='free';
function eveSave(){store.set({eve:eveBook})}
function eveGo(step){eveNow().step=step;eveSave()}
function eveGet(...ids){const o=eveNow();for(const id of ids)if(!o.got.includes(id))o.got.push(id)}
const eveHas=id=>eveNow().got.includes(id),eveClock=m=>['wish','fin'].includes(eveNow().step)?'00:00':`23:${String(m).padStart(2,'0')}`,eveRound=o=>`第${'一二三四'[o.round]}輪`;
/* 現在在哪一段：r0 到 r3，排除輪是 late。目標（EVE_AIM）和提示（EVE_HINT）都用它查 */
const evePart=o=>o.round===3&&o.late?'late':'r'+o.round;

/* ───────── 開始和離開 ───────── */
/* 從首頁進到屋裡。fresh 是從頭開始 */
function eveBegin(fresh){if(playing)return;const old=eveNow();
 if(fresh||!eveGoing())eveBook={round:0,lap:7,min:0,step:'open',late:false,got:[],off:[],tick:[],act:null,says:'',fear:'',vote:['',''],proof:[],why:[false,false],tries:0,end:'',best:old?old.best:'',top:old?old.top:0};
 S={x:DOOR[0]*T+8,y:DOOR[1]*T+10,dir:0,walk:0};cam.x=S.x;cam.y=S.y;eveMenAt=eveShown=eveBack='';eveFlash=eveHold=-9;eveAfter=null;eveNight=eveIntro=null;eveSave();MUSIC.play(eveSong(eveNow()));playing=true;titleShow()}
/* 回首頁，進度留著 */
function eveLeave(){if(!playing)return;eveSave();playing=false;near=null;eveCast={};eveMenAt='';npcTalk=npcPast=null;eveAfter=null;eveNight=eveIntro=null;for(const id of['eve','eveOpen','npcTalk'])if($(id).open)$(id).close();titleShow()}

/* ───────── NPC 和東西的位置 ───────── */
const evePosing=['photo','back','last','fear','sigh','vote','proof','proof2','hit','why','weak','miss','numb','half','end','truth'];
/* 現在大家應該站在哪裡：[代號, 位置]。代號變了，大家就走過去 */
function evePlan(o){if(['wish','fin'].includes(o.step))return['final',EVE_FINAL];if(evePosing.includes(o.step))return['photo',EVE_POSE];
 if(o.late)return['late',EVE_STAND_LATE];const[m,stand]=EVE_STAND.filter(([m])=>m===0||m<=o.min).at(-1);return[String(m),stand]}
let eveCast={},eveMenAt='',eveSpots=null;
const EVE_DESK=[17,22]; /* 登記櫃檯後面，留空 */
function eveProps(){if(eveSpots)return eveSpots;const stand={camera:[20,11]};for(const id in EVE_CLUE)if(EVE_CLUE[id].at&&!Object.values(stand).some(p=>p.join()===EVE_CLUE[id].at.join()))stand[id]=EVE_CLUE[id].at;
 return eveSpots=npcSpots({lulu:EVE_LULU,...stand},[EVE_DESK],1.5)}
/* 現在找不到的人。會先走到走廊離茶哥比較遠的那一頭才不見，回來也從那裡走出來 */
const eveAway=r=>evePlan(eveNow())[1][r]===null,EVE_EXIT=[[4,15],[37,15]],eveExit=()=>EVE_EXIT.reduce((a,b)=>Math.abs(a[0]*T-S.x)>=Math.abs(b[0]*T-S.x)?a:b);
/* 大家現在在哪裡。snap 是直接就定位（剛進來、時間重來），不然就用走的 */
function eveMen(snap){const o=eveNow(),[at0,stand]=evePlan(o),pose=at0==='photo'||at0==='final',spots=eveProps(),key=at0+o.lap;if(!snap&&eveMenAt===key)return Object.values(eveCast);
 const props=Object.values(spots),to=npcSpots(Object.fromEntries(Object.entries(stand).filter(([,p])=>p)),pose?[EVE_ME,spots.lulu]:props,pose?1:1.4);snap=snap||!eveMenAt||REDUCED;eveMenAt=key;
 const seat=(r,[x,y],gone=false)=>{const from=eveExit(),m=eveCast[r]??={r,x:(from[0]+.5)*T,y:from[1]*T+14,dir:0,walk:0},px=(x+.5)*T,py=y*T+14;m.still=pose;m.gone=gone;m.path=snap?[]:evePath([m.x/T|0,m.y/T|0],[x,y]);if(!m.path.length){m.x=px;m.y=py}};
 seat('lulu',spots.lulu);for(const r in to)seat(r,to[r]);for(const r of EVE_WHO)if(!stand[r]&&eveCast[r]){if(snap)delete eveCast[r];else seat(r,eveExit(),true)}return Object.values(eveCast)}
/* 在民宿裡走得到的最短路，每一步是一格；走不到就是空的 */
function evePath([ax,ay],[bx,by]){const from=new Map([[at(bx,by),-1]]),q=[[bx,by]];for(let n=0;n<q.length&&!from.has(at(ax,ay));n++)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=q[n][0]+a,y=q[n][1]+b;if(!solid[at(x,y)]&&!from.has(at(x,y))){from.set(at(x,y),at(...q[n]));q.push([x,y])}}
 const out=[];for(let i=from.get(at(ax,ay));i!==undefined&&i>=0;i=from.get(i))out.push([i%MW,i/MW|0]);return out}
function eveWalk(dt){for(const m of eveMen()){let left=78*dt;while(m.path.length&&left>0){const[x,y]=m.path[0],dx=(x+.5)*T-m.x,dy=y*T+14-m.y,d=Math.hypot(dx,dy);if(d<=left){m.x+=dx;m.y+=dy;left-=d;m.path.shift();continue}
  m.x+=dx/d*left;m.y+=dy/d*left;left=0;m.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0)}m.walk=m.path.length?m.walk+dt*8:0;
  if(m.gone&&!m.path.length){delete eveCast[m.r];if(Math.hypot(m.x-S.x,m.y-S.y)<100)toast(`${CAST[m.r].n}走得好快，跟丟了`)}}}
/* 呱呱 23:50 之後睡著，討論和合照時也在睡 */
const EVE_NAP=50;
const eveAsleep=r=>{const o=eveNow();return r==='guagua'&&(['act','table','photo','back'].includes(o.step)||o.step==='free'&&o.min>=EVE_NAP)};
const eveWhere=r=>{const m=eveMen().find(m=>m.r===r);if(!m||m.gone)return'';const p=m.path.at(-1)||[m.x/T|0,m.y/T|0];return ROOMS[look[at(...p)]]?.[0]||'門口'};

/* ───────── 走過去、按按鈕 ───────── */
/* 這個人現在問得到的問題 */
const eveTopics=r=>{const o=eveNow();return EVE_ASK[r].filter(q=>!eveHas(q.id)&&q.r<=o.round&&(!q.late||o.late)&&(o.round>q.r||!q.at||o.min>=q.at)&&(q.need||[]).every(eveHas))};
/* 第二輪起分成重點和閒聊：閒聊不花時間、不算證詞，但是頭上一樣有放大鏡（專案主人要的）。第一輪不分 */
const eveChat=q=>!!q.chat&&eveNow().round>0,eveKeys=r=>eveTopics(r).filter(q=>!eveChat(q));
/* 這一輪的重點和能看的都做完了，就提醒玩家去找 LuLu；閒聊不用聊完 */
const eveNoMore=()=>!eveThings().some(q=>q.mark)&&!EVE_WHO.some(r=>!eveAsleep(r)&&!eveAway(r)&&eveKeys(r).length);
/* 現在沒事可做時，這一輪之後最早幾分會有新的事：有人回來、東西出現、有新問題可以問。0 是沒有了 */
function eveNext(){const o=eveNow(),end=o.round===3&&!o.late?EVE_LATE:EVE_LAST,ask=EVE_WHO.flatMap(r=>EVE_ASK[r]).filter(q=>!eveHas(q.id)&&!eveChat(q)),list=[...(o.late?[]:EVE_STAND.filter(([,s])=>EVE_WHO.some(r=>eveAway(r)&&s[r]&&eveKeys(r).length)).map(([m])=>m)),
  ...Object.keys(EVE_CLUE).filter(id=>EVE_CLUE[id].r<=o.round&&!eveHas(id)).map(id=>EVE_CLUE[id].from||0),...ask.filter(q=>q.r===o.round&&q.at&&(q.need||[]).every(eveHas)).map(q=>q.at)].filter(m=>m>o.min&&m<end);return list.length?Math.min(...list):0}
function eveWait(m){const o=eveNow(),was=o.min;if(!eveFree()||m<=was)return;eveSpend(m-was);if(eveFree()&&!eveBell(was))toast(eveClock(o.min))}
/* 某個 NPC 現在能做什麼：{word 按鈕上的字, mark 頭上要不要畫放大鏡, run} */
function eveTask(r){const o=eveNow();if(r==='lulu')return{word:'找 LuLu',mark:eveFree()&&(o.round===2&&!o.act||eveNoMore()),run:()=>evePage('lulu')};
 return{word:eveAsleep(r)?'叫醒':'問話',mark:eveFree()&&!eveAsleep(r)&&eveTopics(r).length>0,run:()=>{eveWith=r;evePage('npc')}}}
/* 現在看得到的東西：同一個位置只留最新的那一件（字條每一輪多一行）。排除輪大家都在客廳，所以只有開始之前就在的東西；猜錯重來是整輪都在客廳，平板和字條都不會出現 */
function eveThings(){const o=eveNow(),spots=eveProps(),all={};for(const id in EVE_CLUE){const q=EVE_CLUE[id];if(!q.at||q.r>o.round||(q.from||0)>(o.late?Math.min(o.min,o.tries?0:EVE_LATE):o.min))continue;const p=spots[id]||spots[Object.keys(EVE_CLUE).find(j=>spots[j]&&EVE_CLUE[j].at.join()===q.at.join())];all[p.join()]={id,p,art:q.art,n:q.n,mark:!eveHas(id)}}
 return[...Object.values(all),{id:'camera',p:spots.camera,art:'camera',n:'茶哥的相機',mark:false}].map(q=>({...q,x:(q.p[0]+.5)*T,y:q.p[1]*T+14}))}
/* 面前最近的人或東西，(px,py) 是面前的那一點 */
function eveNear(px,py){if(!eveFree())return null;let best=npcNear(px,py);for(const q of eveThings()){if(Math.hypot(q.x-S.x,q.y-S.y)>=26)continue;const d=Math.hypot(q.x-px,q.y-py)-6;if(!best||d<best.d)best={eve:q.id,x:q.x,y:q.y,d,mark:q.mark,word:q.id==='camera'?'看相機':q.mark?'檢查':'再看一次',use:()=>eveLook(q.id)}}
 if(best&&best.mark)return best;const f=thingNear(px,py);return f&&(!best||f.d<best.d)?f:best} /* 有新線索的人和東西優先，再來才是家具 */

/* ───────── 問話和檢查 ───────── */
const eveLines=(list,r)=>list.map(s=>s.startsWith('p:')?eveSpeak('kucha',s.slice(2)):s[0]==='-'?eveSpeak(null,s.slice(1)):eveSpeak(r,s)),eveSpeak=(r,s)=>[r,r?CAST[r].n:'　',eveFill(s)];
/* 台詞裡的 {lap} 是今晚第幾次、{past} 是前面有幾次：猜錯重來會一直增加，不能寫死 */
const eveFill=s=>s.replaceAll('{lap}',eveNow().lap).replaceAll('{past}',eveNow().lap-1);
/* 聽完最後一句才算問過，也才花時間 */
function eveAsk(r,q){if(!eveFree()||!eveTopics(r).includes(q))return;if($('eve').open)$('eve').close();
 npcSay(eveLines(q.a,r),()=>{npcPast.page='npc'+r;if(!eveFree()||eveHas(q.id))return;eveGet(q.id);const was=eveNow().min,chat=eveChat(q);eveSpend(q.free||chat?0:EVE_ASK_MIN);if(!chat)sfx('note');if(!eveFree())return;const bell=eveBell(was);if(eveAway(r)){if(!bell)toast(`${CAST[r].n}說要離開一下`);return}if(bell)return;if(eveNoMore())toast(EVE_WHO.some(k=>eveTask(k).mark)?'重點都查過了，可以去找 LuLu':'都查過了，去找 LuLu');else if(!chat)toast('記在線索本了');if(eveTopics(r).length&&!eveAsleep(r))evePage('npc')})}
function eveLook(id){if(!eveFree()||!calm())return;if(id==='camera')return evePage(eveNow().round<3?'shoot':'lens');
 const was=eveNow().min;eveClueAt=id;if(!eveHas(id)){eveGet(id);sfx('clue');eveSpend(EVE_LOOK_MIN);eveBell(was)}evePage('clue')}
/* 時間往前走。到了就換下一段：第四輪先進排除輪，其他的收尾 */
function eveSpend(n){const o=eveNow();o.min=Math.min(EVE_LAST,o.min+n);if(o.round===3&&!o.late&&o.min>=EVE_LATE)o.step='late';else if(o.min>=EVE_LAST)eveClose();eveSave()}
/* 一次跨過好幾個時段（例如從 23:26 等到 23:40），照順序一則一則出現，不會漏掉宵夜 */
function eveBell(was){const o=eveNow(),bell=o.late?EVE_BELL_LATE:EVE_BELL,list=Object.keys(bell).filter(m=>was<m&&o.min>=m&&o.round>=(EVE_BELL_FROM[m]||0));if(list.length)eveHour=list.reduceRight((next,m)=>({o,time:eveClock(+m),text:bell[m],at:0,next}),null);return!!list.length}
/* 時段的橫幅：跟一般小提示分開，才不會被當成普通訊息。有視窗開著就等關掉才出現（看到一半打開視窗也停著等），不用按、照樣可以走動。
   左上角的時間一起亮；茶哥站在畫面上半部時橫幅改放下面，不蓋住自己（專案主人選的樣子，2026-12-29） */
let eveHour=null;const EVE_HOUR=3.5;
/* 茶哥在畫面上半部就放下面。呱呱昏睡的提醒也不能蓋住呱呱要躺的地方，只要放下面不會換成蓋到茶哥 */
function eveHourLow(q){const y=v=>(v-VY)*scale/innerHeight,me=y(S.y),m=q.time===eveClock(EVE_NAP)&&eveMen().find(m=>m.r==='guagua'),nap=m?y(m.path.length?m.path.at(-1)[1]*T+14:m.y):0;return me<.45||me<.58&&nap>0&&nap<.45}
function eveHourTick(dt){const q=eveHour,box=$('eveHour');if(!q)return;const end=()=>{eveHour=null;box.hidden=true;$('eveBtn').className=''};if(!eveFree()&&!(q.close&&clock<eveHold)||q.o!==eveNow())return end();if(!calm()||eveNight){if(q.at)q.at+=dt;if(q.close)eveHold+=dt;return}
 if(!q.at){q.at=clock;$('eveHourTime').textContent=q.time;$('eveHourText').textContent=q.text;box.className=eveHourLow(q)?'low':'';box.hidden=false;$('eveBtn').className='ring';sfx('bell')}
 const d=clock-q.at;if(d>=EVE_HOUR){end();eveHour=q.next||null;return}box.style.opacity=String(clamp(Math.min(d/.2,(EVE_HOUR-d)/.4),0,1))}
/* 這一輪結束。還沒到 23:50 就提早拍合照，也要先提醒呱呱昏睡了，不然會看到呱呱突然躺著；提醒完時間才跳到 23:59 */
function eveClose(){const o=eveNow(),nap=o.round<3&&o.min<EVE_NAP;o.min=nap?EVE_NAP:EVE_LAST;if(nap){eveHour={o,time:eveClock(EVE_NAP),text:EVE_BELL[EVE_NAP],at:0,close:true};eveHold=clock+EVE_HOUR}eveGo(o.round===3?o.late?'last':'late':o.round===2&&!o.act?'act':o.round?'table':'photo')}
/* 這一輪還沒看的東西，LuLu 會先收進線索本，所以重要的線索不會錯過。第一輪不收，下一輪還看得到 */
const eveSweep=(min=EVE_LAST)=>eveGet(...Object.keys(EVE_CLUE).filter(id=>EVE_CLUE[id].r<=eveNow().round&&(EVE_CLUE[id].from||0)<=min));

/* ───────── 流程 ───────── 沒有視窗開著時，eveTick 會照 step 往下演。演到一半按 Esc 就跳過這一段；重新整理會從這一段的開頭再來 */
let eveAfter=null,eveHold=0,eveFlash=-9,eveShown='';
function eveRun(list,next){eveAfter=next;npcSay(list.map(([r,s])=>eveSpeak(r,s)),eveTold)}
/* 說完了，往下演。記住接著是哪一頁，那一頁才會有「上一句」 */
function eveTold(){const f=eveAfter;eveAfter=null;if(f){f();npcPast.page=eveNow().step}}
/* 只要看過就往下走的頁面，關掉就是看完了 */
function eveRead(page,next){const id=page+eveNow().lap;if(eveShown===id)return eveGo(next);eveShown=id;evePage(page)}
function eveSnap(hold){eveFlash=clock;sfx('shutter');eveHold=clock+hold;eveMen(true);S.x=(EVE_ME[0]+.5)*T;S.y=EVE_ME[1]*T+14;S.dir=0;if(block(S.x,S.y))[S.x,S.y]=[DOOR[0]*T+8,DOOR[1]*T+10]}
/* 時間重來的轉場：畫面變黑，時鐘從 23:59 倒轉到 23:00，再亮起來。reset 在全黑的時候執行，大家換位置就不會被看到。wait 是先等幾秒，讓快門的閃光演完。
   還沒全黑就關掉網頁的話，進度還是重來之前，回來會再演一次。then 是停在 23:00 之後不亮起來，直接接著演下一個黑畫面 */
const EVE_FADE=.5,EVE_SPIN=3.2,EVE_BLACK=4.6,EVE_WAKE=.7; /* 變黑、時鐘倒轉、整段全黑（倒轉加上停在 23:00 的時間）、亮起來，各幾秒 */
let eveNight=null;
function eveRewind(wait,reset,then=null){eveNight={at:clock+wait,reset,then,lap:eveNow().lap+1};eveNightTick()}
function eveNightTick(){const q=eveNight,box=$('eveDark'),d=q?clock-q.at:-1;if(box.hidden!==d<0)box.hidden=d<0;if(d<0)return;
 const end=EVE_FADE+EVE_BLACK;if(q.then&&d>=end){eveNight=null;box.hidden=true;return q.then()}if(d>=end+EVE_WAKE){eveNight=null;box.hidden=true;return}
 box.style.opacity=String(d<EVE_FADE?d/EVE_FADE:d<end?1:1-(d-end)/EVE_WAKE);
 const back=clamp((d-EVE_FADE)/EVE_SPIN,0,1),m=REDUCED?back<1?EVE_LAST:0:Math.round(EVE_LAST*(1-back)**2),now=`23:${String(m).padStart(2,'0')}`,lap=m?'':`第 ${q.lap} 次`;
 if($('eveDarkTime').textContent!==now)$('eveDarkTime').textContent=now;if($('eveDarkLap').textContent!==lap)$('eveDarkLap').textContent=lap;
 if(q.reset&&d>=EVE_FADE){const f=q.reset;q.reset=null;f();sfx('rewind',eveSong(eveNow()))}}
/* 有字的黑畫面（故事開頭、每一輪結束的回顧）：變黑之後，rows 一列一列浮出來，全部跑完才出現往下走的按鈕（go），畫面上不放提示（專案主人決定的）。點畫面或按空白鍵，字直接全部出來（eveRush）；按 Esc 可以直接跳過。
   gap 是隔幾秒出來一列，某一列要停久一點就給它 hold；有 solo 的列輪流出現在同一個位置，換下一列就收起來；after 是看完後馬上要做的事，畫面會留著黑的；沒有 after 就慢慢亮起來。skip 是按 Esc 時做的事，平常跟 after 一樣，有下一頁時要另外給，才會連下一頁一起跳過；jump 是第幾列，有給就在右上角放「略過」，按了直接看那一列（只有人物介紹有，專案主人要的）；dark 是接著上一頁，一開始就是黑的 */
const EVE_LEAD=.5,EVE_LINE=1.1,EVE_ROW=.3; /* 變黑之後，隔幾秒出來第一句；一句話、回顧的一列，各隔幾秒。專案主人試過 0.65 和 0.2，說要放慢，趕時間的人點畫面或按空白鍵（2026-12-29） */
let eveIntro=null;
function eveCurtain({name,time,rows,gap,go,cls='',after=null,skip=after,jump=0,dark=false}){const box=$('eveOpen');eveIntro={at:clock-(dark?EVE_FADE:0),out:0,gap,after,skip};box.className=cls;box.setAttribute('aria-label',name);$('eveOpenTime').textContent=time;let sum=0;for(const e of rows){e.base=e.className;e.from=sum;sum+=e.hold||gap}eveIntro.total=sum;eveIntro.jump=jump?rows[jump].from:0;$('eveOpenText').replaceChildren(...rows);$('eveOpenNext').textContent=go;$('eveOpenNext').disabled=true;if(!box.open)show('eveOpen');eveIntroTick();box.scrollTop=0}
const eveIntroAll=q=>clock-q.at>=EVE_FADE+EVE_LEAD+q.total;
function eveIntroTick(){const q=eveIntro,box=$('eveOpen');if(!q)return;if(q.at<clock&&!box.open){eveIntro=null;if(q.skip)q.skip();return}
 const d=clock-q.at,all=eveIntroAll(q),no=!q.jump||d<EVE_FADE+.6||d>=EVE_FADE+EVE_LEAD+q.jump;if($('eveOpenSkip').hidden!==no)$('eveOpenSkip').hidden=no;[...$('eveOpenText').children].forEach(e=>{const on=(e.base+(d-EVE_FADE-EVE_LEAD>=e.from&&!(e.solo&&d-EVE_FADE-EVE_LEAD>=e.from+e.hold)?' on':'')).trim();if(e.className!==on)e.className=on});const b=$('eveOpenNext');if(all&&b.disabled&&!q.out){b.disabled=false;b.focus({preventScroll:true})}
 box.style.opacity=String(q.out?Math.max(0,1-(clock-q.out)/EVE_WAKE):Math.min(1,d/EVE_FADE));if(q.out&&clock-q.out>=EVE_WAKE){eveIntro=null;box.close()}}
/* 黑畫面點一下或按空白鍵：字還沒出完就直接出完。人物介紹是第一下讓這個人的字全部出來，再一下才換人（專案主人要的）；已經看得到全部的字，就直接換人。都出完了，空白鍵等於按下面的按鈕，點畫面沒有作用。剛換頁的一瞬間不算，按著不放也不算，才不會連按就漏看。回傳 true 代表這一下已經用掉了 */
function eveRush(){const q=eveIntro;if(!q||q.out||eveIntroAll(q)||clock-q.at<EVE_FADE+.3)return;const d=clock-q.at-EVE_FADE-EVE_LEAD,now=[...$('eveOpenText').children].find(e=>e.solo&&d<e.from+e.hold);if(now&&d>=now.from&&d-now.from<EVE_MUG_SAY&&!now.base.includes('full')){now.base+=' full';return eveIntroTick()}
 q.at-=(now?d<now.from?now.from:now.from+now.hold:q.total)-d;eveIntroTick()}
/* 點完字全部出來，按鈕可能剛好冒在手指下面，所以 0.3 秒內不能按 */
$('eveOpen').onclick=e=>{if(e.target===$('eveOpenNext')||e.target===$('eveOpenSkip'))return;const q=eveIntro,was=q&&eveIntroAll(q);eveRush();if(q&&!was&&eveIntroAll(q))q.tap=clock};
let eveKeyUp=false; /* 這一下已經用掉了，放開時不要再按到剛出現的按鈕 */
function eveKey(e){if(e.code!=='Space'||!$('eveOpen').open||e.target===$('eveOpenSkip'))return false;const q=eveIntro;if(!e.repeat){if(q&&!q.out&&eveIntroAll(q)){if(e.target===$('eveOpenNext'))return false;$('eveOpenNext').click()}else eveRush()}return eveKeyUp=true}
addEventListener('keyup',e=>{if(e.code==='Space'&&eveKeyUp){eveKeyUp=false;e.preventDefault()}});
$('eveOpenSkip').onclick=()=>{const q=eveIntro;if(!q||!q.jump||$('eveOpenSkip').hidden)return;q.at=clock-EVE_FADE-EVE_LEAD-q.jump;eveIntroTick()};
$('eveOpenNext').onclick=()=>{const q=eveIntro;if(!q||q.out||!eveIntroAll(q)||clock-q.tap<.3)return;if(q.after){eveIntro=null;q.after();if(!eveIntro)$('eveOpen').close();return}else q.out=clock;eveIntroTick()};
/* 故事開頭：從第一句到信封一都是黑畫面，一頁接一頁，中間不亮起來。情境 → 嫌疑人 → 你是誰 → 信封一，收好信封才亮。
   進度記在 open、card（你是誰）、env（信封一），重新整理會從那一頁接著說。電腦按 Esc 跳到下一段。
   第一輪拍完合照，時鐘倒轉之後也接著黑畫面：LuLu 開口（wake）→ 要查的三件事（card），看完才亮 */
const eveRows=(a,key=-1)=>a.map((s,i)=>el('p',{textContent:s,className:i===key?'eveKey':''}));
const eveTurn=step=>()=>{eveGo(step);EVE_STEP[step](eveNow(),true)};
const evePrologue=()=>eveCurtain({name:'故事開頭',time:'23:00',rows:eveRows(EVE_PROLOGUE),gap:EVE_LINE,go:'今晚有誰？',skip:()=>eveGo('card'),after:eveWhoIsWho});
const eveTellLulu=dark=>eveCurtain({name:'LuLu 開口',time:'',rows:[...eveRows(EVE_TELL.lulu.slice(0,2)),el('div',{className:'eveFaceBig'},faceOf('lulu')),...eveRows(EVE_TELL.lulu.slice(2),EVE_TELL.lulu.length-3)],gap:EVE_LINE,go:'第 8 次？',cls:'eveTell eveLulu',dark,skip:()=>eveGo('card'),after:eveTurn('card')});
const eveTellYou=dark=>eveCurtain({name:'你是誰',time:'',rows:eveRows(EVE_TELL.you),gap:EVE_LINE,go:'拆信封一',cls:'eveTell',dark,skip:()=>eveGo('env'),after:eveTurn('env')});
const eveTellGoal=dark=>{eveShown='card'+eveNow().lap;eveCurtain({name:'要查出三件事',time:'',rows:[...eveRows([EVE_TELL.goal]),...EVE_GOAL.map(([a,b])=>el('div',{className:'eveGoal'},el('b',{textContent:a}),el('span',{textContent:b}))),...eveRows([EVE_TELL.care])],gap:EVE_LINE,go:'開始調查',cls:'eveTell',dark})};
const eveTellLetter=dark=>{eveShown='env'+eveNow().lap;eveCurtain({name:'信封一',time:'',rows:[el('h2',{textContent:'信封一'}),...eveRows([...EVE_ENVELOPE[0].split(/(?<=。)|\n+/).filter(s=>s.trim()),EVE_TELL.letter],-1)],gap:EVE_LINE,go:'收好了',cls:'eveTell eveLetter',dark})};
/* 開頭第二頁：像指認嫌疑人，一次一個。先是黑影，亮了才看到臉，再浮出一句話（EVE_SUSPECT）。最後九個人排在一起。稱號用 EVE_ALIAS，一個人一個 */
const EVE_MUG=3.2,EVE_MUG_SAY=1.8; /* 每個人停幾秒；名字和那句話浮完要幾秒，跟 css 的 .eveMug.on 一樣 */
const eveMug=(r,i)=>Object.assign(el('div',{className:'eveMug'},el('small',{textContent:`嫌疑人 ${i+1}／${EVE_WHO.length}`}),el('i',{},faceOf(r)),el('div',{},el('b',{textContent:CAST[r].n}),el('span',{textContent:EVE_ALIAS[r]}),el('q',{textContent:EVE_SUSPECT[r]}))),{hold:EVE_MUG,solo:true});
const eveWhoIsWho=()=>eveCurtain({name:'人物介紹',time:'',rows:[el('h2',{textContent:'今晚在民宿的人'}),...EVE_WHO.map(eveMug),
 el('div',{className:'eveLineup'},el('div',{},...EVE_WHO.map(r=>el('div',{},faceOf(r),el('b',{textContent:CAST[r].n})))),el('p',{className:'eveKey',textContent:EVE_LINEUP}))],gap:EVE_LINE,go:'你是誰？',cls:'eveMeet',jump:EVE_WHO.length+1,dark:true,skip:()=>eveGo('card'),after:eveTurn('card')});
/* 一輪結束的黑畫面。第二輪有兩頁：先說關鍵線索，再列玩家查到的 */
function eveRoundEnd(o,after){if(o.round!==1)return eveRecap(o,after);
 eveCurtain({name:'關鍵線索',time:'23:59',rows:EVE_KEY.map((s,i)=>el('p',{textContent:s,className:i===EVE_KEY.length-1?'eveKey':''})),gap:EVE_LINE,go:'看查到的線索',after:()=>eveRecap(o,after,true),skip:after})}
/* 回顧：第一輪是大家在忙什麼，第二輪是到目前為止查到的線索（第一輪的也算），第三輪是有嫌疑的人。在 LuLu 把沒看的東西收進線索本之前做，所以列的都是玩家自己查到的 */
function eveRecap(o,after,dark=false){const row=(...kids)=>el('div',{className:'eveSeen'},...kids),line=(a,b)=>el('div',{},el('b',{textContent:a}),el('span',{textContent:b})),rows=[];
 if(!o.round){for(const r of EVE_WHO){const s=(EVE_BUSY[r].find(([id])=>eveHas(id))||[])[1];if(s)rows.push(row(faceOf(r),line(CAST[r].n,s)))}const left=EVE_WHO.length-rows.length;if(left)rows.push(el('p',{className:'hint',textContent:rows.length?`還有 ${left} 個人沒聊到。`:'還沒有跟誰聊到。'}));
  return eveCurtain({name:'今晚的大家',time:'23:59',rows:[el('h2',{textContent:'今晚，大家在忙什麼'}),...rows],gap:EVE_ROW,go:'等煙火',cls:'recap',after,dark})}
 if(o.round===1){const all=Object.keys(EVE_CLUE).filter(id=>EVE_CLUE[id].r<=1&&id!=='flow'),got=all.filter(eveHas),said=EVE_WHO.flatMap(r=>EVE_ASK[r]).filter(q=>eveHas(q.id)&&!q.chat).length,left=all.length-got.length;
  rows.push(...got.map(id=>row(line(EVE_CLUE[id].n,EVE_CLUE[id].k))),el('p',{textContent:said?`還問到 ${said} 則證詞。`:'還沒有問到證詞。'}));if(left)rows.push(el('p',{className:'hint',textContent:`沒看到的 ${left} 件，LuLu 會收進線索本。`}))}
 else{for(const r of eveSuspects(o))rows.push(row(faceOf(r[0]),line(CAST[r[0]].n,r[1])));rows.push(el('p',{className:'hint',textContent:rows.length?'可疑，不代表就是。每個人都有秘密。':'還沒有查到誰可疑。多問幾個人看看。'}))}
 eveCurtain({name:eveRound(o)+'回顧',time:'23:59',rows:[el('h2',{textContent:o.round===1?'到目前為止，查到的線索':`${eveRound(o)}，有嫌疑的人`}),...rows],gap:EVE_ROW,go:'回到 23:00',cls:'recap',after,dark})}
/* 有疑點、還沒被玩家劃掉的人。圓桌討論時說的那個人一定會列 */
const eveSuspects=o=>EVE_WHO.map(r=>[r,o.says===r?'你覺得這個人早就記得':o.off.includes(r)?'':(EVE_DOUBT[r].find(([id])=>eveHas(id))||['',''])[1]]).filter(([,s])=>s);
/* 猜錯了：閃光、變黑，回到 23:00 */
const eveWrong=()=>{eveSnap(1.2);eveRewind(1.2,()=>{const o=eveNow();o.lap++;o.min=0;eveGo('lost');eveMen(true)})};
const EVE_STEP={
 open:()=>evePrologue(),card(o,dark){if(!o.round)return eveTellYou(dark);if(eveShown!=='card'+o.lap)return eveTellGoal(dark);eveGo('dream')},
 env(o,dark){if(o.round<2&&eveShown!=='env'+o.lap)return eveTellLetter(dark);eveRead('env','dream')}, /* 第二輪沒有新的信封；round 是 1 的是三輪那一版停在信封一的進度 */
 dream:o=>eveRun(o.round?EVE_SCENE.dream[o.round-1]:EVE_SCENE.open,()=>{if(o.round===1)eveGet('flow');o.min=5;eveGo('free')}),
 act:()=>evePage('act'),
 table(o){if(o.round===2&&!eveHas('legend'))return eveRun(EVE_SCENE.legend,()=>{eveGet('legend');eveSave()});evePage('table')},
 photo:o=>eveRun(o.round?EVE_SCENE.photo:EVE_SCENE.whisper,()=>{eveSnap(1.8);eveGo('back')}),
 back(o){const turn=dark=>eveRewind(dark?-EVE_FADE:0,()=>{if(o.round)eveSweep();o.round=Math.min(3,o.round+1);o.lap++;o.min=0;eveGo('wake');eveMen(true)},o.round?null:()=>eveTellLulu(true));if(o.round<3)eveRoundEnd(o,()=>turn(true));else turn(false)},
 wake:o=>o.round===1?eveTellLulu():eveRun(EVE_SCENE.back,()=>eveGo('env')),
 late:o=>eveRun(EVE_SCENE.late,()=>{eveSweep(EVE_LATE);eveGet('video','unlock','album','invite');sfx('clue');o.late=true;o.min=Math.max(o.min,EVE_LATE);eveGo('free')}),
 last:()=>eveRun(EVE_SCENE.last,()=>{eveSweep();eveGo('fear')}),fear:()=>evePage('fear'),
 sigh(o){const r=o.fear;if(!r)return eveGo('fear');eveRun([['zirou','你最怕明年發生什麼事？'],[r,EVE_FEAR[r][0]],['zirou',EVE_FEAR[r][1]],[r,EVE_FEAR[r][2]],...EVE_SCENE.sigh],()=>eveGo('vote'))},
 vote:()=>eveKeep('vote'),proof:()=>eveKeep('proof'),proof2:()=>eveKeep('proof2'),
 hit:o=>eveRight(o)?eveRun([['lulu',`……沒錯。錨點是${CAST[EVE_ANCHOR].n}，共犯是${CAST[EVE_AID].n}。`],['lulu',eveMarks(o).slice(0,2).every(Boolean)?'證物也對得上。':'只是汝的證物，還證明不了。'],['lulu','那麼，是為什麼？汝只能說一次。']],()=>eveGo('why')):eveGo('half'),
 why:o=>eveRight(o)?evePage('why'):eveGo('half'),
 miss:()=>eveRun(EVE_SCENE.miss,eveWrong),half:()=>eveRun(EVE_SCENE.half,eveWrong),lost:()=>evePage('lost'),
 numb:()=>eveGo('vote'),weak:()=>eveGo('vote'), /* 以前動機或證物不對也要重來，停在那裡的舊進度直接重新投票 */
 end(o){const n=o.why.filter(Boolean).length;eveRun([['lulu',eveScore(o)===100?'完美結局。汝全都看穿了。':['不是那樣。讓馬馬自己說吧。','只說中一半。讓馬馬自己說吧。','原因，汝說中了。'][n]],EVE_SCENE.self,EVE_SCENE.aid],()=>eveGo('truth'))},
 truth:()=>eveRun(EVE_TRUTH.map(s=>['lulu',s]),()=>eveGo('wish')),
 wish:()=>eveRun([['lulu','最後，每個人說一件最想帶進 2027 的事。'],...EVE_WISH,...EVE_SCENE.bye],()=>{const o=eveNow();eveSnap(2);if(EVE_RANKS.indexOf(o.end)>EVE_RANKS.indexOf(o.best))o.best=o.end;o.top=Math.max(o.top,eveScore(o));eveGo('fin')}),
 fin:()=>evePage('fin') /* 按「回首頁」才會離開；不小心點到外面或按 Esc，會再打開，合照才不會不見 */
};
function eveVote(who,aid){const o=eveNow();if(!eveOn()||o.step!=='vote'||!EVE_WHO.includes(who)||!EVE_WHO.includes(aid)||who===aid)return;o.vote=[who,aid];o.proof=[];eveGo('proof')}
/* 投票之後先拿證物，再說對不對：錨點兩件（proof）、共犯一件（proof2）。說錯人和證物不夠，結果和說法都一樣，不會洩漏是哪一種 */
const eveFits=o=>{const[a,b]=o.proof.map(id=>EVE_FIT[id]);return!!a&&!!b&&a.filter(r=>b.includes(r)).join()===o.vote[0]};
function eveProve(ids){const o=eveNow();if(!eveOn()||!ids.every(eveHas))return;if(o.step==='proof'&&new Set(ids).size===2){o.proof=[...ids];return eveGo('proof2')}
 if(o.step!=='proof2'||ids.length!==1)return;o.proof=[...o.proof.slice(0,2),...ids];const ok=eveRight(o);if(!ok)o.tries++;eveGo(ok?'hit':o.vote[0]===EVE_ANCHOR?'half':'miss')}
/* 兩個人都說中才走得到結局。完成度看四件事：錨點的證物、共犯的證物、想要什麼、怕什麼。改版前的進度沒有留下證物，當成有拿對 */
const eveRight=o=>o.vote[0]===EVE_ANCHOR&&o.vote[1]===EVE_AID;
const eveMarks=o=>[...(o.proof.length<3?[true,true]:[eveFits(o),EVE_KNEW.includes(o.proof[2])]),...o.why];
const eveScore=o=>eveMarks(o).reduce((n,ok,i)=>n+(ok?EVE_MARK[i+1].p:0),EVE_MARK[0].p);
/* 可以拿出來的線索，[代號, 標題, 重點]。eveAbout 是提到那個人的，問過的話也算 */
const eveItemsHeld=o=>Object.keys(EVE_CLUE).filter(id=>id!=='flow'&&eveHas(id)).map(id=>[id,EVE_CLUE[id].n,EVE_CLUE[id].k]);
const eveAbout=(o,who)=>{const n=CAST[who].n;return[...eveItemsHeld(o).filter(([id])=>[EVE_CLUE[id].n,EVE_CLUE[id].k,EVE_CLUE[id].t].join().includes(n)),...EVE_WHO.flatMap(r=>EVE_ASK[r].filter(q=>eveHas(q.id)&&(r===who||q.n.includes(n))).map(q=>[q.id,`${CAST[r].n}的證詞`,q.n]))]};
/* 指認時列出來的選項。共犯那頁真的能證明的最多放兩件，照代號排，位置才不會透露是哪一件 */
const eveAnchorPicks=o=>eveItemsHeld(o).filter(([id])=>EVE_SHOW.includes(id));
const eveAidPicks=(o,who)=>{const about=eveAbout(o,who),ids=about.map(q=>q[0]),knew=EVE_KNEW.filter(id=>ids.includes(id)).slice(0,2);
 return[...about.filter(([id])=>knew.includes(id)),...about.filter(([id])=>!EVE_KNEW.includes(id)),...eveItemsHeld(o).filter(([id])=>EVE_FILL.includes(id)&&!ids.includes(id))].slice(0,EVE_SHOWN).sort((a,b)=>a[0]<b[0]?-1:1)};
function eveReason(a,b){const o=eveNow();if(!eveOn()||o.step!=='why')return;o.why=[a===EVE_WHY[0].yes,b===EVE_WHY[1].yes];const n=eveScore(o);o.end=n===100?o.tries?'again':'star':EVE_RANKS.findLast(k=>EVE_END[k].min<=n);eveGo('end')}
/* 錨點或共犯說錯就回到第四輪，線索都還在。要自己猜出這兩個人才看得到真相，不能直接公布答案；證物和動機錯了不用重來，只影響完成度（專案主人決定的） */
function eveAgain(){const o=eveNow();if(!eveOn()||o.step!=='lost')return;o.min=5;o.vote=['',''];o.proof=[];o.why=[false,false];eveGo('free');eveMen(true)}

/* 每一格由 update 呼叫 */
let eveBtnText='';
/* 現在該放哪一首：第一輪整輪都是 open（專案主人決定的），第二、三輪 danse，第四輪到投票 presto，猜對之後的結局是 night */
const eveSong=o=>['end','truth','wish','fin','done'].includes(o.step)?'night':['open','danse','danse','presto'][o.round];
function eveTick(dt){eveNightTick();eveIntroTick();eveHourTick(dt);if(!eveOn())return;const o=eveNow(),m=`${eveRound(o)}　${eveClock(o.min)}　線索本`,aim=EVE_AIM[evePart(o)];if(m+aim!==eveBtnText){eveBtnText=m+aim;$('eveBtn').replaceChildren(el('span',{textContent:m}),el('small',{textContent:aim}))}if(!eveNight||clock-eveNight.at>=EVE_FADE+EVE_SPIN)MUSIC.play(eveSong(o)); /* 時鐘停在 23:00 才換曲，不然會跟倒轉的聲音疊在一起 */
 eveWalk(dt);if(eveAfter&&!npcTalk)eveTold();
 if(eveAfter||eveNight||clock<eveHold||o!==eveNow()||!calm())return;if(['act','table','photo'].includes(o.step))o.min=EVE_LAST;const f=EVE_STEP[o.step];if(f)f(o)}
$('eveBtn').onclick=()=>{if(calm()&&!eveAfter&&!eveNight)evePage('book')};

/* ───────── 視窗 ───────── */
MENUS.push('eve');
let eveView='',eveWith='',eveClueAt='',eveFaqAt=0,eveTab='clue',evePick={},eveBack='',eveOpenAt=-9;
/* 剛跳出來的 0.25 秒內不算，免得連點對話時不小心選到。重畫時記得焦點在第幾顆 */
function evePage(view,keep){if(!keep&&(eveView!==view||!$('eve').open))evePick={};eveView=view;eveOpenAt=clock;$('eveNote').textContent=view==='table'&&evePick.tell||'';evePaint();if(!$('eve').open)show('eve');$('eve').scrollTop=0;const b=$('eve').querySelectorAll('button:not([disabled])')[0];if(b)b.focus()}
/* 投票和拿證物時不小心按到返回，視窗會自己再打開，選好的要留著 */
const eveKeep=view=>evePage(view,eveView===view);
const eveBtn=(text,fn,cls='alt')=>button(text,()=>{if(clock-eveOpenAt>=.25)fn()},cls),eveShut=(text='關閉',cls='go')=>eveBtn(text,()=>$('eve').close(),cls);
function evePaint(){const o=eveNow(),spots=()=>[...$('eve').querySelectorAll('button')],was=spots().indexOf(document.activeElement),[title,body,acts]=EVE_PAGE[eveView](o);
 $('eveTitle').textContent=title;const t=$('eveTime');t.hidden=!eveOn();t.textContent=eveOn()?eveClock(o.min):'';$('eveBody').replaceChildren(...body);$('eveActs').replaceChildren(...acts,...(eveOn()&&npcPast&&npcPast.page===eveView+(eveView==='npc'?eveWith:'')&&eveView!=='fin'?[eveBtn('◀ 上一句',()=>{const v=eveView;$('eve').close();npcAgain(()=>evePage(v,true))})]:[]));
 if($('eve').open&&was>=0){const b=spots()[was];if(b&&!b.disabled)b.focus({preventScroll:true})}}
const eveP=(text,className='')=>el('p',{textContent:text,className}),eveH=text=>el('h3',{textContent:text}),evePaper=(title,text)=>el('div',{className:'evePaper'},...(title?[el('b',{textContent:title})]:[]),el('p',{textContent:text}));
const eveList=rows=>el('dl',{className:'eveList'},...rows.flatMap(([a,b])=>[el('dt',{textContent:a}),el('dd',{textContent:b})]));
const eveStack=(...b)=>el('div',{className:'eveStack'},...b);
/* 線索本的一條：先看到標題和一行重點，按下去才看全文 */
const eveOpened=new Set,eveFold=(id,title,line,full)=>{const on=eveOpened.has(id),b=el('button',{type:'button',onclick(){if(!eveOpened.delete(id))eveOpened.add(id);evePaint()}},el('b',{textContent:title}),el('span',{textContent:line}));b.setAttribute('aria-expanded',String(on));return el('div',{className:'eveFold'},b,...(on?[full]:[]))};
/* 選一個人；not 是不能選的。eveChoose 的 bad 是已經答錯、不能再選的 */
const eveFaces=(key,title,not='')=>eveChoose(key,title,EVE_WHO.filter(r=>r!==not).map(r=>[r,faceOf(r),el('span',{textContent:CAST[r].n}),...(eveNow().off.includes(r)?[el('small',{textContent:'劃掉了'})]:[])]),'who');
const eveChoose=(key,title,list,cls='',bad=[])=>el('section',{className:cls},eveH(title),el('div',{className:'casePick'},...list.map(([v,...kids])=>{const b=el('button',{type:'button',onclick(){evePick[key]=v;evePaint()}},...kids);b.setAttribute('aria-pressed',String(evePick[key]===v));b.disabled=bad.includes(v);return b})));
/* 從線索裡選 max 件，多選就換掉最早選的。清單很長，選了什麼寫在下面的按鈕上方 */
const evePicks=(rows,max)=>{const s=(evePick.ids||[]).map(id=>rows.find(q=>q[0]===id)?.[1]).filter(Boolean);$('eveNote').textContent=s.length?'已選：'+s.join('、'):'';
 return el('div',{className:'evePicks'},...rows.map(([id,a,b],i)=>{const on=(evePick.ids||[]).includes(id),e=el('button',{type:'button',onclick(){const was=evePick.ids||[];evePick.ids=on?was.filter(i=>i!==id):[...was,id].slice(-max);const box=$('eve'),y=box.scrollTop;evePaint();$('eveBody').querySelectorAll('.evePicks button')[i]?.focus({preventScroll:true});box.scrollTop=y}},el('b',{textContent:a}),el('span',{textContent:b}));e.setAttribute('aria-pressed',String(on));return e}))};
/* 要回答問題時翻線索本，先看比對；要指認時先看推理表 */
const eveToBook=()=>eveBtn('翻線索本',()=>{eveBack=eveView;eveTab=['vote','proof','lost'].includes(eveView)?'grid':'match';evePage('book',true)});
const eveSend=(text,ok,fn)=>Object.assign(eveBtn(text,fn,'go'),{disabled:!ok});
const eveDone=fn=>()=>{$('eve').close();fn()}; /* 先關視窗再做事 */

const EVE_BOOK={
 clue:o=>o.got.some(id=>EVE_CLUE[id])?[0,1,2,3,4].flatMap(r=>{const all=Object.keys(EVE_CLUE).filter(id=>EVE_CLUE[id].r===r&&o.got.includes(id));return all.length?[eveH(['第一輪','第二輪','第三輪','第四輪','排除輪'][r]),...all.map(id=>eveFold(id,EVE_CLUE[id].n,EVE_CLUE[id].k,evePaper('',EVE_CLUE[id].t)))]:[]}):[eveP('還沒有證物。有放大鏡的東西，都可以檢查。','hint')],
 who:o=>[el('ul',{className:'caseFolk eveFolk'},...EVE_WHO.map(r=>{const off=o.off.includes(r),b=eveBtn(off?'放回來':'劃掉',()=>{o.off=off?o.off.filter(j=>j!==r):[...o.off,r];eveSave();evePaint()}),notes=EVE_ASK[r].filter(q=>o.got.includes(q.id)),main=notes.filter(q=>!eveChat(q)),rest=notes.filter(eveChat);b.setAttribute('aria-label',b.textContent+CAST[r].n);
  return el('li',{className:off?'off':''},faceOf(r),el('div',{},el('b',{textContent:CAST[r].n}),el('span',{textContent:`${EVE_ALIAS[r]}${o.step!=='free'?'':eveWhere(r)?`，在${eveWhere(r)}`:'，不知道去哪了'}`})),b,...(notes.length?[eveFold('who-'+r,main.length?`證詞 ${main.length} 則`:`閒聊 ${rest.length} 則`,'',el('ul',{},...main.map(q=>el('li',{textContent:q.n})),...rest.map(q=>el('li',{className:'chat',textContent:'閒聊：'+q.n}))))]:[]))}))],
 /* 照事情比對。一條都沒有的不列，才不會先說出要查什麼 */
 match:o=>{const all=EVE_MATCH.map(([n,rows])=>[n,rows.filter(([id])=>o.got.includes(id))]).filter(([,rows])=>rows.length);return all.length?[eveP('查到的線索，照事情排在一起。','hint'),...all.flatMap(([n,rows])=>[eveH(n),el('ul',{className:'eveMatch'},...rows.map(([,s])=>el('li',{textContent:s})))])]:[eveP('還沒有可以比對的線索。先去問話、看東西。','hint')]},
 grid:o=>eveGrid(o),
 mine:o=>[...EVE_ENVELOPE.slice(0,Math.max(o.step==='open'||o.step==='card'?0:1,o.round)).map((s,i)=>evePaper(`信封${'一二三'[i]}`,s)),...(o.act?[evePaper(`一起行動：${o.act[0]}`,o.act[1])]:[]),...EVE_DREAM.slice(0,o.round).map((a,i)=>eveFold('dream-'+i,`呱呱的夢話，第${'二三四'[i]}輪`,'三句裡有一句是胡話',evePaper('',a.map((s,j)=>`${j+1}. ${s}`).join('\n'))))],
 rule:o=>!o.round?[eveH('怎麼玩'),eveList(EVE_RULES.filter(([k])=>k==='時間')),eveH('你的角色'),eveList(EVE_CARD)]:[eveH('要查出什麼'),eveList(EVE_GOAL),eveH('怎麼玩'),eveList(EVE_RULES),eveH('你的角色'),eveList(EVE_CARD)]
};
/* 推理表：上面是選到那一欄的問題和查到的事實，下面讓玩家自己勾。三欄都勾的人整列變金色，只看玩家勾了什麼，不管對不對 */
let eveCol='';
function eveGrid(o){const on=q=>q.open.some(eveHas),live=EVE_GRID.filter(on),col=live.find(q=>q.id===eveCol)||live[0];if(!col)return[eveP('還沒有可以打勾的事。先去問話、看東西。','hint')];
 const cell=(q,r)=>{const id=q.id+'-'+r,yes=o.tick.includes(id),b=el('button',{type:'button',textContent:on(q)&&yes?'✓':'',disabled:!on(q),onclick(){o.tick=yes?o.tick.filter(j=>j!==id):[...o.tick,id];eveCol=q.id;eveSave();evePaint()}});b.setAttribute('aria-label',`${CAST[r].n}，${on(q)?q.n:'還沒查到'}`);b.setAttribute('aria-pressed',String(yes));return b};
 return[eveP(col.q,'eveQ'),el('ul',{className:'eveMatch'},...col.rows.filter(([id])=>eveHas(id)).map(([,s])=>el('li',{textContent:s})),...(col.rows.some(([id])=>eveHas(id))?[]:[el('li',{textContent:'還沒有查到是誰。'})])),
  el('div',{className:'eveGrid'},el('span',{}),...EVE_GRID.map(q=>{const b=el('button',{type:'button',className:'head',textContent:on(q)?q.n:'？',disabled:!on(q),onclick(){eveCol=q.id;evePaint()}});b.setAttribute('aria-pressed',String(q===col));if(!on(q))b.setAttribute('aria-label','還沒查到');return b}),
   ...EVE_WHO.flatMap(r=>[el('b',{className:EVE_GRID.every(q=>o.tick.includes(q.id+'-'+r))?'all':o.off.includes(r)?'off':''},faceOf(r),el('span',{textContent:CAST[r].n})),...EVE_GRID.map(q=>cell(q,r))])),
  eveP('點格子打勾。勾錯沒關係，LuLu 不會說。','hint'),...(live.length===EVE_GRID.length?[eveP('許願、寫字條、架平板的，會不會是同一個人？')]:[])]}
/* 玩法用到時才說一句：第一次問話說時間，第一次看到金色框說金色框。問過就不再說 */
const eveTips=(o,all)=>{const asked=EVE_WHO.flatMap(r=>EVE_ASK[r]).filter(q=>o.got.includes(q.id)),gold=q=>q.need&&q.need[0]!=='flow';
 return[...(all.length&&!asked.some(q=>!q.free)?[`每問一題，故事裡的時間會過 ${EVE_ASK_MIN} 分鐘。`]:[]),...(all.some(gold)&&!asked.some(gold)?['金色框的問題，是找到線索後才能問的。']:[])].map(s=>eveP(s,'hint'))};
/* 可以問的問題，重點在前面。第一輪不分 */
const eveAskList=(r,all)=>{const one=q=>{const b=eveBtn(q.q,()=>eveAsk(r,q));if(q.need&&q.need[0]!=='flow')b.className='alt proof';return b},key=all.filter(q=>!eveChat(q)),chat=all.filter(eveChat),cap=(s,...kids)=>kids.length?[eveP(s,'eveCap'),...kids]:[];
 return eveStack(...(eveNow().round?[...cap('重點',...key.map(one)),...cap('閒聊，不花時間',...chat.map(one))]:all.map(one)))};
/* 這一輪都查完了，LuLu 說接下來要做什麼，不要再叫玩家去問話 */
const eveReady=o=>!o.round?'都聊得差不多了。準備好，就拍大合照。':'重點都查得差不多了。'+(o.round===3?'準備好，就開始排除輪。':o.round===2&&!o.act?'先決定要改變今晚的哪一件事。':'準備好，就拍合照。');
/* 這一輪還缺什麼才能拍合照（專案主人要的：沒調查完不能直接跳到合照）。空的就是可以拍。閒聊不算；現在沒事做、但晚一點還有新的事件，也要等到。
   不會卡住：一定還有人可以問、東西可以看，或可以等；時間走到 23:59 還是會自己拍 */
const eveLack=()=>{const ask=EVE_WHO.filter(r=>!eveAsleep(r)&&!eveAway(r)&&eveKeys(r).length).map(r=>CAST[r].n),look=eveThings().filter(q=>q.mark).length,next=eveNext();
 return[...(ask.length?[`還有話沒問：${ask.join('、')}`]:[]),...(look?[`還有 ${look} 樣東西沒檢查`]:[]),...(next?[`${eveClock(next)} 還會有新的事件`]:[])]};
/* 每一頁回傳 [標題, 內容, 按鈕] */
const EVE_PAGE={
 /* ── 首頁 ── */
 renew:()=>['從頭開始？',[eveP('線索和進度會全部清掉，不能復原。')],[eveBtn('清掉，從頭開始',eveDone(()=>eveBegin(true)),'alt danger'),eveShut('先不要')]],
 truth:()=>['真相',EVE_TRUTH.map(s=>eveP(s)),[eveShut()]],
 /* ── 進行中 ── */
 env:o=>[`信封${'一二三'[Math.max(0,o.round-1)]}`,[evePaper(`茶哥｜第 ${o.lap} 次，23:00`,EVE_ENVELOPE[Math.max(0,o.round-1)]),eveP('只有你知道。線索本裡隨時能再看。','hint')],[eveShut('收好了')]],
 npc:o=>{const r=eveWith,sleep=eveAsleep(r),all=sleep?[]:eveTopics(r);return[CAST[r].n,[el('div',{className:'caseSay own'},faceOf(r),el('div',{},el('b',{textContent:EVE_ALIAS[r]}),eveP(sleep?EVE_SLEEP:EVE_HI[r][Math.max(0,o.round-1)]))),
   all.length?eveAskList(r,all):eveP(sleep?'下一輪再來問吧。':'現在沒有新的問題可以問。找到別的線索，或晚一點再來。','hint'),
   ...eveTips(o,all)],[eveShut('先走了','alt')]]},
 clue:()=>{const q=EVE_CLUE[eveClueAt];return[q.n,[evePaper('',q.t)],[eveShut('記下來')]]},
 lens:()=>['茶哥的相機',[evePaper('信封三',EVE_ENVELOPE[2])],[eveShut()]],
 shoot(o){const lack=eveLack(),next=eveNoMore()?eveNext():0;if(lack.length)return['大合照',[eveP('還沒調查完，先不能拍合照。','eveQ'),el('ul',{className:'eveMatch'},...lack.map(textContent=>el('li',{textContent})))],[...(next?[eveBtn(`等到 ${eveClock(next)}`,eveDone(()=>eveWait(next)),'go')]:[]),eveShut('繼續調查',next?'alt':'go')]];
  return!o.round?['大合照',[eveP(`現在是 ${eveClock(o.min)}。拍完合照，就等著一起倒數了。`),eveP('還想跟誰聊聊，就先不要拍。','hint')],[eveBtn('喊大家合照',eveDone(eveClose),'go'),eveShut('再聊一下','alt')]]
  :['大合照',[eveP(o.round===2&&!o.act?'還沒決定要改變哪一件事。拍完合照，這一輪就結束了。':`現在是 ${eveClock(o.min)}。拍完合照，這一輪就結束了。`),eveP('沒看的東西會收進線索本，沒問的話下一輪還能問。','hint')],[eveBtn('喊大家合照',eveDone(eveClose),'go'),eveShut('再調查一下','alt')]]},
 lulu:o=>{const none=eveNoMore(),next=none?eveNext():0;return['LuLu',[eveP(next?'現在沒有新的重點可以查。'+(o.round<3?'等一下吧，晚一點還有。':'可以等一下，或往下走。'):none&&!o.late?eveReady(o):!o.round?'23:59 拍大合照。在那之前，先去跟大家聊聊。':o.round<3?`${eveRound(o)}，今晚第 ${o.lap} 次。23:59 之前，去問清楚。`:o.late?'排除輪開始了。準備好，就來投票。':`第四輪，今晚第 ${o.lap} 次。23:35 開始排除輪。`),eveP('現在要想的：'+EVE_AIM[evePart(o)],'eveQ'),eveStack(...(next?[eveBtn(`等到 ${eveClock(next)}`,eveDone(()=>eveWait(next)))]:[]),...(o.round===2?[Object.assign(eveBtn(o.act?`一起行動：${o.act[0]}`:'一起行動：改變今晚的一件事',()=>evePage('act'),'go'),{disabled:!!o.act})]:[]),
   ...(o.round<3?[eveBtn(o.round?'結束這一輪，拍合照':'可以拍合照了',()=>evePage('shoot'))]:o.late?[eveBtn('我想好了，開始投票',eveDone(eveClose),'go')]:[eveBtn('不等了，開始排除輪',eveDone(()=>eveGo('late')),'go')]),
   eveBtn('給我一點提示',eveHint),...(o.round?[eveBtn('我有問題',()=>evePage('faq'))]:[]))],[eveShut('回去調查'),eveBtn('先離開',()=>evePage('quit'))]]},
 faq:()=>['問 LuLu',[eveStack(...EVE_FAQ.map(([q],i)=>eveBtn(q,()=>{eveFaqAt=i;evePage('answer')})))],[eveBtn('回上一頁',()=>evePage('lulu'),'go')]],
 answer:()=>{const[q,a]=EVE_FAQ[eveFaqAt];return[q,[el('div',{className:'caseSay own'},faceOf('lulu'),el('div',{},el('b',{textContent:'LuLu'}),eveP(a)))],[eveBtn('問別的',()=>evePage('faq'),'go'),eveShut('回去調查','alt')]]},
 quit:()=>['先離開？',[eveP('進度會留著，回到首頁按「繼續調查」就能接著玩。')],[eveBtn('回首頁',eveLeave,'go'),eveShut('繼續調查','alt')]],
 book:o=>{if(!o.round&&['match','grid'].includes(eveTab))eveTab='clue';return['線索本',[el('div',{className:o.round?'eveTabs six':'eveTabs'},...[['clue','證物'],['who','人物'],...(o.round?[['match','比對'],['grid','推理']]:[]),['mine','信封'],['rule','規則']].map(([k,t])=>{const b=el('button',{type:'button',textContent:t,onclick(){eveTab=k;evePaint();$('eve').scrollTop=0}});b.setAttribute('aria-pressed',String(eveTab===k));return b})),...EVE_BOOK[eveTab](o)],
  [eveBack?eveBtn('回上一頁',()=>{const v=eveBack;eveBack='';evePage(v,true)},'go'):eveShut(),...(eveBack?[]:[eveBtn('先離開',()=>evePage('quit'))])]]},
 act(o){const k=evePick.kind,back=eveBtn('換一種',()=>{evePick={};evePaint()}),pick=(label,result,follow)=>eveDone(()=>eveActs(label,result,follow));
  if(k==='other')return['改變今晚的一件事',[eveStack(...EVE_OTHER.map(([a,b])=>eveBtn(a,pick(a,b,false))))],[back]];
  if(k)return[k==='follow'?'要跟蹤誰？':'要看誰的手機？',[el('div',{className:'who'},el('div',{className:'casePick'},...EVE_WHO.map(r=>{const b=eveBtn('',pick(k==='follow'?`跟蹤${CAST[r].n}`:`看${CAST[r].n}的手機`,(k==='follow'?EVE_FOLLOW:EVE_PHONE)[r],k==='follow'));b.className='';b.textContent='';b.append(faceOf(r),el('span',{textContent:CAST[r].n}));return b})))],[back]];
  return['一起行動',[eveP('改變今晚的一件事。只有一次。'),eveStack(eveBtn('跟蹤某個人',()=>{evePick={kind:'follow'};evePaint()},'go'),eveBtn('看某個人的手機',()=>{evePick={kind:'phone'};evePaint()},'go'),eveBtn('別的辦法',()=>{evePick={kind:'other'};evePaint()},'go'))],[o.step==='act'?eveBtn('什麼都不改變',eveDone(()=>{o.act=['什麼都沒做','今晚跟上一輪一模一樣。'];eveGo('table')})):eveShut('再想想','alt')]]},
 table(o){const q=EVE_TABLE[o.round-1],p=evePick.a;if(o.round===1)return['圓桌討論',[eveP(q.q,'eveQ'),eveChoose('a','',q.pick.map((s,i)=>[i,el('span',{textContent:s})]),'one',evePick.bad)],[eveSend('就是這樣',Number.isInteger(p),()=>eveTable(p)),eveToBook()]];
  return['圓桌討論',[eveP(q.q,'eveQ'),eveFaces('a','','guagua')],[eveSend('我覺得是這個人',!!p,()=>eveTable(p)),eveToBook()]]},
 fear:()=>['你最懷疑誰？',[eveP('紫柔會問那個人：「你最怕明年發生什麼事？」'),eveFaces('a','')],[eveSend('請紫柔問',!!evePick.a,eveDone(()=>{eveNow().fear=evePick.a;eveGo('sigh')})),eveToBook()]],
 /* 手機要往下捲才選得到共犯，上面選好的錨點會捲出畫面，所以選了誰一直寫在按鈕上方 */
 vote(){const{who,aid}=evePick,same=who&&who===aid,name=r=>r?CAST[r].n:'還沒選';$('eveNote').textContent=same?'錨點和共犯不能是同一個人。':`錨點：${name(who)}　共犯：${name(aid)}`;return['投票',[eveFaces('who','誰是錨點？讓時間重來的人'),eveFaces('aid','誰是共犯？在幫忙隱瞞的人')],[eveSend('就是這兩個人',who&&aid&&!same,eveDone(()=>eveVote(evePick.who,evePick.aid))),eveToBook()]]},
 proof:o=>[`為什麼是${CAST[o.vote[0]].n}？`,[eveP('裝記憶卡、寫字條、開平板的，是同一個人。選兩件證物，合起來只剩這個人。','eveQ'),evePicks(eveAnchorPicks(o),2)],[eveSend('就是這兩件',(evePick.ids||[]).length===2,()=>{const ids=evePick.ids;$('eve').close();eveProve(ids)}),eveBtn('重新選人',eveDone(()=>eveGo('vote'))),eveToBook()]],
 proof2(o){const rows=eveAidPicks(o,o.vote[1]),n=CAST[o.vote[1]].n;return[`共犯是${n}？`,[eveP(`選一件，證明${n}早就記得前面幾次。`,'eveQ'),evePicks(rows,1)],[eveSend('就是這一件',(evePick.ids||[]).length===1,()=>{const ids=evePick.ids;$('eve').close();eveProve(ids)}),eveBtn('重新選人',eveDone(()=>eveGo('vote'))),eveToBook()]]},
 why(){const{a,b}=evePick;return[`${CAST[EVE_ANCHOR].n}為什麼這樣做？`,[el('div',{className:'eveTwo'},...EVE_WHY.map((q,i)=>eveChoose('ab'[i],q.q,q.pick.map((s,j)=>[j,el('span',{textContent:s})]),'one')))],[eveSend('這就是原因',Number.isInteger(a)&&Number.isInteger(b),eveDone(()=>eveReason(evePick.a,evePick.b))),eveToBook()]]},
 /* 說一個不可能的理由，但是不說答案 */
 lost(o){const[a,b]=o.vote,n=r=>CAST[r]?.n||'那個人',why=a===EVE_ANCHOR?b&&(EVE_NOT_AID[b]||EVE_NOT_AID.other):EVE_NOT[a];return['時鐘又回到 23:00',[eveP(a===EVE_ANCHOR?`錨點是${n(a)}沒錯，可是共犯不是${n(b)}。`:`錨點不是${n(a)}。`),...(why?[eveP(why,'eveQ')]:[]),eveP('線索都還留著，回到第四輪再想想。卡住了可以找 LuLu 要提示。','hint')],[eveBtn('回到第四輪',eveDone(eveAgain),'go'),eveToBook()]]},
 fin:o=>['2027，00:00:01',[eveCard(o),eveP('這一張，馬馬終於沒有閉眼。','eveWide'),el('p',{className:'eveScore'},el('b',{textContent:`完成度 ${eveScore(o)}%`}),el('span',{textContent:EVE_END[o.end]?.rank||''})),el('ul',{className:'eveMarks'},...[true,...eveMarks(o)].map((ok,i)=>{const q=EVE_MARK[i];return el('li',{className:ok?'':'off'},el('span',{textContent:(ok?'✓ ':'✗ ')+q.n}),el('b',{textContent:ok?`＋${q.p}%`:'沒說中'}),...(ok?[]:[el('small',{textContent:'答案：'+q.a})]))})),eveP(`猜錯 ${o.tries} 次，問到 ${EVE_WHO.flatMap(r=>EVE_ASK[r]).filter(q=>eveHas(q.id)&&!q.chat).length} 則證詞。${touch?'長按':'在圖片上按右鍵，'}可以存成圖片。`,'hint')],[eveBtn('分享完成度',eveShare,'go'),eveBtn('回首頁',()=>{eveGo('done');eveLeave()})]]
};
function eveActs(label,result,follow){const o=eveNow();if(!eveOn()||o.act)return;const text=result+(follow?EVE_LOST:'');o.act=[label,text];sfx('note');if(o.step==='act')o.step='table';eveSave();npcSay([eveSpeak('lulu',text)],()=>{npcPast.page=eveNow().step})}
/* 第一題答對才會往下走：答錯時 LuLu 說那一項哪裡不對，那一項變暗，再選一次；翻線索本回來提示還在。第二題不說對不對 */
function eveTable(p){const o=eveNow(),q=EVE_TABLE[o.round-1];if(!eveOn()||o.step!=='table')return;
 if(o.round===1&&p!==q.yes){const tell='LuLu：'+q.no[p];evePick={bad:[...(evePick.bad||[]),p],tell};evePaint();$('eveNote').textContent=tell;const b=$('eveBody').querySelectorAll('button:not([disabled])')[0];if(b)b.focus();return}
 $('eve').close();if(o.round===2)o.says=p;eveSave();eveRun([['lulu',q.right]],()=>eveGo('photo'))}
const eveHints={}; /* 每一段各自從第一則開始 */
function eveHint(){const o=eveNow(),k=evePart(o),a=EVE_HINT[k].filter(s=>!(eveHas('legend')&&s.includes('傳說')));$('eveNote').textContent='LuLu：'+a[(eveHints[k]=(eveHints[k]??-1)+1)%a.length]}

/* 最後那張全員到齊的合照：日月潭的跨年煙火，茶哥在最右邊 */
function eveDraw(o,link=''){const W=640,H=560,[c,g]=mk(W,link?H+36:H),r=rect(g),end=EVE_END[o.end]||EVE_END.again;
 for(let i=0;i<14;i++)r(0,i*24,W,24,['#0b1230','#0d1536','#10193c','#121d43','#152149','#18264f','#1b2a55','#1f2f5b','#233461','#283a67','#2d406d','#334673','#394d79','#40547f'][i]);
 for(let i=0;i<60;i++)r(i*97%W,i*53%200,2,2,i%3?'#8fa6cf':'#fff');
 for(const[x,y,s,a,b]of[[120,96,66,'#ffd76e','#fff3c4'],[330,70,78,'#ff8fa8','#ffe0e6'],[530,104,62,'#8fe0ff','#e4f8ff'],[230,170,40,'#b6f29a','#f0ffe4'],[440,176,44,'#d6a8ff','#f4e6ff']])for(let i=0;i<16;i++)for(let d=.25;d<=1;d+=.15){const t=i*Math.PI/8;r(Math.round(x+Math.cos(t)*s*d)-2,Math.round(y+Math.sin(t)*s*d+d*d*8)-2,4,4,d>.8?a:b)}
 for(let x=0;x<W;x+=8){const h=26+Math.round(Math.abs(Math.sin(x*.011)*34+Math.sin(x*.027)*14)/8)*8;r(x,262-h,8,h+2,'#16233a')}
 r(0,262,W,74,'#1c3558');for(let i=0;i<46;i++)r(i*83%W,268+i*29%64,18+i%3*10,2,['#ffd76e55','#ff8fa855','#8fe0ff55'][i%3]);
 r(0,336,W,H-336,'#3a2517');for(let x=0;x<W;x+=32){r(x,336,31,H-336,'#6d4a30');r(x,336,31,3,'#8a6242')}
 const put=(k,x,y)=>{g.fillStyle='#00000055';g.fillRect(x+26,y+84,44,8);g.drawImage(IMG[k],0,0,32,32,x,y,96,96)},back=['gage','zirou','lulu','jincheng','afu'],front=['huajiang','guagua','alu','mama','ange','kucha'];
 back.forEach((k,i)=>put(k,64+i*100,318));front.forEach((k,i)=>put(k,14+i*100+(k==='kucha'?6:0),366));
 r(0,470,W,90,'#0f1a2b');r(0,470,W,4,'#f0c96d');const txt=(t,x,y,z,col,al='left')=>{g.font=`700 ${z}px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif`;g.fillStyle=col;g.textAlign=al;g.fillText(t,x,y)};
 txt('2027 全員到齊',24,512,30,'#fff');txt(`${EVE_NAME}・完成度 ${eveScore(o)}%`,24,544,18,'#9fb2c8');txt(end.name,W-24,508,24,'#f0c96d','right');txt(`茶哥・${end.rank}`,W-24,542,18,'#fff','right');
 if(link){r(0,H,W,36,'#0a1220');txt('23:00 一直重來，換你來查',24,H+24,16,'#9fb2c8');txt(link,W-24,H+24,16,'#f0c96d','right')}
 return c}
function eveCard(o){const c=eveDraw(o),end=EVE_END[o.end]||EVE_END.again;let e=c;try{const i=new Image;i.src=c.toDataURL('image/png');e=i}catch{}
 e.className='caseCard eveCard';e[e===c?'ariaLabel':'alt']=`2027 的全員大合照。${end.name}，完成度 ${eveScore(o)}%，稱號是${end.rank}。`;return e}
/* 分享完成度：手機叫出系統的分享選單，合照和一段文字一起送出去；不能分享的瀏覽器就複製文字。只有玩家自己按了才會送，遊戲不連網路。
   文字和圖片都不能劇透。有些 App 收到圖片會把文字丟掉，所以分享的那張合照下面印著網址。圖片要當場做好，按了之後才等的話，iPhone 不讓分享 */
const eveLink=()=>location.origin+location.pathname.replace(/index\.html$/,'');
const eveBoast=o=>{const n=eveScore(o);return `我在《${EVE_NAME}》${n===100?'打破了時間迴圈':'讓時間往前走了'}！\n完成度 ${n}%，稱號「${(EVE_END[o.end]||EVE_END.again).rank}」。\n\n跨年夜的 23:00，一直重來。換你來查：\n${eveLink()}`};
const evePhoto=o=>{const s=atob(eveDraw(o,eveLink().replace(/^\w+:\/+|\/$/g,'')).toDataURL('image/png').split(',')[1]);return new File([Uint8Array.from(s,c=>c.charCodeAt(0))],'last-hour.png',{type:'image/png'})};
async function eveShare(){const o=eveNow(),text=eveBoast(o),say=s=>{if(eveView==='fin')$('eveNote').textContent=s};say('');
 if(navigator.share){let data={text};try{const files=[evePhoto(o)];if(navigator.canShare&&navigator.canShare({files,text}))data={files,text}}catch{}
  try{await navigator.share(data);return}catch(e){if(e&&e.name==='AbortError')return}} /* 自己按取消就算了，其他原因才改用複製 */
 try{await navigator.clipboard.writeText(text);say('已複製成績和網址，貼給朋友就可以了。')}catch{say(`這個瀏覽器不能直接分享。${touch?'長按圖片':'在圖片上按右鍵，'}可以存下來傳給朋友。`)}}

/* ───────── 畫面 ───────── 要檢查的東西，x、y 是腳邊的中間 */
const eveLegs=(r,x,y)=>{r(x-1,y-14,2,13,INK);r(x-5,y-2,2,2,INK);r(x-4,y-5,2,3,INK);r(x+3,y-2,2,2,INK);r(x+2,y-5,2,3,INK)};
const EVE_ART={
 camera(r,x,y){eveLegs(r,x,y);r(x-7,y-23,14,10,INK);r(x-6,y-22,12,8,'#4a5568');r(x-3,y-21,6,6,'#0f1a2b');r(x-2,y-20,4,4,'#8fd0ff');r(x-4,y-25,5,2,INK);r(x+3,y-22,2,2,'#f0c96d')},
 tablet(r,x,y){eveLegs(r,x,y);r(x-8,y-25,16,12,INK);r(x-7,y-24,14,10,'#5aa8d8');r(x-5,y-22,6,2,'#fff');r(x-5,y-19,9,1,'#d9f2ff')},
 memo(r,x,y){r(x-6,y-9,12,9,'#00000055');r(x-6,y-11,12,10,INK);r(x-5,y-10,10,8,'#fbf0d2');for(const i of[0,2,4])r(x-4,y-9+i,i===4?4:8,1,'#7a6a55');r(x+2,y-5,2,2,INK)},
 phone(r,x,y){r(x-4,y-13,8,13,INK);r(x-3,y-12,6,10,'#6fcf9a');r(x-2,y-8,2,1,'#fff');r(x,y-9,1,3,'#fff');r(x+1,y-7,2,1,'#fff')},
 ticket(r,x,y){r(x-8,y-9,16,8,INK);r(x-7,y-8,14,6,'#eaf6ff');r(x-7,y-8,14,2,'#3a7bc0');r(x+3,y-8,1,6,'#9fb2c8');r(x-5,y-5,6,1,'#5b6b7d')},
 ledger(r,x,y){r(x-8,y-11,16,11,INK);r(x-7,y-10,7,8,'#fff');r(x,y-10,7,8,'#f0ead8');for(const i of[0,2,4]){r(x-6,y-9+i,4,1,'#7a6a55');r(x+1,y-9+i,4,1,'#7a6a55');r(x+5,y-9+i,1,1,INK)}},
};
function eveItems(g,r,cx,cy){return eveThings().map(q=>({y:q.y,d(){const x=Math.round(q.x-cx),y=Math.round(q.y-cy);r(x-7,y-1,14,2,'#00000044');EVE_ART[q.art](r,x,y)}}))}
/* 睡著的呱呱：躺下來，頭上有 Z */
function eveNap(g,r,x,y,t){g.save();g.translate(x,y-7);g.rotate(-Math.PI/2);g.drawImage(IMG.guagua,0,0,32,32,-12,-16,32,32);g.restore();const n=(t*.8|0)%3;for(let i=0;i<=n;i++){const a=x-14-i*5,b=y-18-i*6;r(a,b,4,1,'#fff');r(a+2,b+1,1,1,'#fff');r(a+1,b+2,1,1,'#fff');r(a,b+3,4,1,'#fff')}}
/* 快門的閃光 */
function eveOver(g){const d=clock-eveFlash;if(d<0||d>.7)return;g.fillStyle=`rgba(255,255,255,${(REDUCED?.35:1)*(1-d/.7)})`;g.fillRect(0,0,VW,VH)}
