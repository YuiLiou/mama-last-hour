'use strict';
/* ───────── 音樂 ─────────
   每 0.4 秒看一次，把接下來一小段的音交給瀏覽器排好，其他時間都不做事。
   關掉、切到別的 App、停在首頁時整個暫停，連計時都停；再開始時從停下來的地方接著放 */
const MUSIC=(()=>{
 const BEAT=400,AHEAD=1.3; /* 每幾毫秒排一次、一次排幾秒 */
 const saved=store.get(),b=$('musicBtn'),now=()=>ctx.currentTime;
 let on=saved.music!==false,vol=Number.isFinite(saved.musicVol)?clamp(saved.musicVol,0,1):.4;
 let ctx=null,level,timer=0,rest=0,seen=-1,still=0;const deck={score:songScore('night'),i:0,t0:0,rig:null};
 const Audio=()=>window.AudioContext||window.webkitAudioContext;
 const want=()=>on&&playing&&!document.hidden;
 const glide=(p,v,s)=>{const x=p.value;p.cancelScheduledValues(now());p.setValueAtTime(x,now());p.setTargetAtTime(v,now(),s)};
 const quiet=f=>{try{const p=f();if(p&&p.catch)p.catch(()=>{})}catch{}};

 /* ── 曲子 ── i 是下一個要排的音，t0 是這一輪從第幾秒開始 */
 function enter(){const{ev,len,step,bar}=deck.score;let s=Math.ceil(ev[deck.i].s/bar)*bar;if(s>=len)s=0;deck.i=ev.findIndex(e=>e.s>=s);deck.t0=now()+.08-s*step;deck.rig=chipSynth.rig(ctx,deck.score);deck.rig.out.connect(level)}
 /* 換一首：舊的 0.8 秒淡出，新的從頭開始。還沒有那首曲子就不換 */
 function play(id){const d=deck,old=d.rig;if(!SONGS[id]||d.score.id===id)return;d.score=songScore(id);d.i=0;if(!ctx)return;if(old){old.out.gain.setTargetAtTime(0,now(),.25);setTimeout(()=>old.out.disconnect(),2500)}enter();if(timer)fill()}
 function fill(){const d=deck,{ev,len,step}=d.score,to=now()+AHEAD,lag=now()-(d.t0+ev[d.i].at*step);
  if(lag>.02)d.t0+=lag+.05; /* 手機卡住來不及排，整首往後延，不跳過任何音 */
  for(let e;d.t0+(e=ev[d.i]).at*step<to;){chipSynth.play(d.rig,e,Math.max(now(),d.t0+e.at*step));if(++d.i===ev.length){d.i=0;d.t0+=len*step}}}

 /* ── 開始和暫停 ── */
 function build(){const A=Audio();if(!A)return false;
  try{window.navigator.audioSession.type='playback'}catch{} /* iPhone 靜音時也要有聲音（專案主人決定的，2026-12-30）。代價是會停掉自己在聽的音樂 */
  try{ctx=new A({latencyHint:'playback'})}catch{try{ctx=new A()}catch{return false}}
  level=ctx.createGain();level.gain.value=0;level.connect(ctx.destination);seen=-1;still=0;enter();ctx.onstatechange=sync;return true}
 function tick(){if(!ctx||!want()||ctx.state!=='running')return;
  /* iPhone 切回來有時會說「正在播」但時間不動：記下來，下次碰畫面就整個重開 */
  still=now()===seen?still+1:0;seen=now();if(!still)fill()}
 function sync(){paintBtn();if(!ctx)return;
  if(want()){clearTimeout(rest);rest=0;if(ctx.state!=='running'){quiet(()=>ctx.resume());return}if(!timer){timer=setInterval(tick,BEAT);glide(level.gain,vol,.35);tick()}}
  else{const go=timer;clearInterval(timer);timer=0;if(ctx.state!=='running')return;
   /* 看不到畫面就馬上停，自己關掉的先很快淡出，才不會有「啪」一聲 */
   if(document.hidden||!go&&!rest){clearTimeout(rest);rest=0;quiet(()=>ctx.suspend())}else if(go){glide(level.gain,0,.07);rest=setTimeout(()=>{rest=0;if(!want())quiet(()=>ctx.suspend())},450)}}}
 /* 瀏覽器規定要碰過畫面才能出聲；被來電打斷後也靠這裡接回來 */
 function poke(){if(!on||document.hidden||ctx&&(!playing||ctx.state==='running'&&still<3))return;
  if(ctx&&(still>=3||ctx.state==='closed')){const old=ctx;clearInterval(timer);timer=0;old.onstatechange=null;ctx=null;quiet(()=>old.close())}
  if(!ctx&&!build())return;quiet(()=>ctx.resume());sync()}
 for(const t of['pointerup','touchend','click','keydown'])addEventListener(t,poke,{capture:true,passive:true});
 document.addEventListener('visibilitychange',sync);addEventListener('pageshow',sync);

 /* ── 按鈕 ── 玩的時候才有，開視窗時收起來 */
 const pen=b.querySelector('canvas').getContext('2d');let drawn=null;
 function paintBtn(){b.hidden=!calm()||!Audio();if(drawn===on)return;drawn=on;b.setAttribute('aria-pressed',String(on));
  pen.clearRect(0,0,16,16);const r=rect(pen),c=on?'#f0c96d':'#7d8aa0';
  r(5,2,9,3,c);r(5,5,2,7,c);r(12,5,2,5,c);r(2,10,5,4,c);r(9,8,5,4,c);if(on){r(6,2,7,1,'#fff1b0');r(3,10,2,1,'#fff1b0');r(10,8,2,1,'#fff1b0')}
  else for(let i=1;i<15;i++){r(i-1,i,4,1,'#0f1a2b');r(i,i,2,1,'#ff7d78')}}
 if(window.MutationObserver)new MutationObserver(sync).observe($('act'),{attributes:true,attributeFilter:['hidden']});
 function toggle(){on=!on;store.set({music:on});paintBtn();if(on){poke();if(ctx&&timer===0)sync()}else sync();toast(on?'聲音開了':'聲音關了')}
 function volume(v){vol=clamp(+v||0,0,1);store.set({musicVol:vol});if(ctx&&timer)glide(level.gain,vol,.35)}
 /* 按一下開關；按住半秒（或按右鍵）調音量 */
 let hold=0,held=false;const drop=()=>{clearTimeout(hold);hold=0};
 const tune=()=>{drop();if(!calm())return;held=true;$('musicVol').value=Math.round(vol*100);show('sound')};
 b.addEventListener('pointerdown',e=>{held=false;drop();if(!e.button)hold=setTimeout(tune,500)});for(const t of['pointerup','pointercancel','pointerleave'])b.addEventListener(t,drop);
 b.addEventListener('contextmenu',e=>{e.preventDefault();if(!held)tune()});
 b.addEventListener('click',e=>{drop();if(held&&e.detail){held=false;return}toggleMusic();if(e.detail)b.blur()}); /* 留著焦點的話，空白鍵會變成開關音樂而不是問話 */
 $('musicVol').addEventListener('input',e=>volume(e.target.value/100));
 paintBtn();
 return{toggle,volume,sync,play,get state(){return{on,vol,ctx,timer:!!timer,deck}}}})();
function toggleMusic(){MUSIC.toggle()}
