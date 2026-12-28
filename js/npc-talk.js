'use strict';
/* ───────── NPC 的對話框 ─────────
   在畫面下方，一次只說一句：字一個一個出來，說完等玩家按空白鍵（Enter、E、點畫面都可以）才換下一句；
   字還沒跑完就按，先把這一句顯示完。關掉（Esc）就是沒聽完，done 不會執行。
   按太快可以回上一句（左下角的按鈕或 ←）：聽過的句子馬上整句顯示。站著沒動、一段接一段時，可以一路退回前一段；
   對話結束後跳出來的頁面也有「上一句」，見 story.js 的 evePaint。往回看不會再做一次 done */
const NPC_PACE=24; /* 一秒幾個字 */
const npcCut=s=>s.match(/.+?(?:[。！？]+」?|$)/g)||[]; /* 一段話切成一句一句 */
let npcTalk=null; /* {all:[{r 角色（旁白是 null）, name, text}], i 第幾句, n 出來幾個字, seen 聽到第幾句, done 全部聽完要做的事, page 重看時要回去的頁面} */
let npcPast=null; /* 剛聽完的 {all, x, y 那時站的位置, page 接著跳出來的頁面} */
/* list 是 [[角色、{src} 圖片或 null, 名字, 一段話], …] */
function npcSay(list,done){const all=list.flatMap(([r,name,s])=>npcCut(s).map(text=>({r,name,text})));if(!all.length)return;
 const p=npcPast,old=p&&p.x===S.x&&p.y===S.y?p.all:[];npcOpen({all:[...old,...all],seen:old.length-1,done,page:''},old.length)}
function npcOpen(o,i){npcTalk=o;npcTurn(i);if(!$('npcTalk').open)show('npcTalk');$('npcNext').focus()}
/* 從後面的頁面回來看最後一句，看完再做 done（回到那一頁） */
function npcAgain(done){const{all,page}=npcPast,i=all.length-1;npcOpen({all,seen:i,done,page},i)}
function npcEnd(){const o=npcTalk;npcPast={all:o.all.slice(0,o.seen+1),x:S.x,y:S.y,page:o.page};npcTalk=null;return o}
function npcTurn(at){const o=npcTalk,l=o.all[o.i=at],last=at===o.all.length-1,i=$('npcFace');o.n=REDUCED||at<=o.seen?l.text.length:0;o.seen=Math.max(o.seen,at);
 $('npcBack').hidden=!at;i.hidden=!l.r;if(l.r)i.src=(FACE[l.r]||l.r).src;$('npcName').textContent=l.name;$('npcNext').setAttribute('aria-label',last?'說完了':'下一句');npcPaint()}
/* 還沒說到的字先透明地佔好位置，對話框才不會跳來跳去。這一句說完，右下角才出現 ▼ */
function npcPaint(){const{all,i,n}=npcTalk,s=all[i].text;$('npcText').textContent=s.slice(0,n|0);$('npcRest').textContent=s.slice(n|0);$('npcNext').className=n<s.length?'':'ready'}
function npcNext(){const o=npcTalk;if(!o)return;const len=o.all[o.i].text.length;
 if(o.n<len){o.n=len;npcPaint()}else if(o.i<o.all.length-1)npcTurn(o.i+1);else{npcEnd();$('npcTalk').close();if(o.done)o.done();return}
 $('npcNext').focus()}
function npcBack(){const o=npcTalk;if(!o||!o.i)return;npcTurn(o.i-1);$('npcNext').focus()}
/* 每一格由 update 呼叫 */
function npcTick(dt){const o=npcTalk;if(!o)return;if(!$('npcTalk').open){npcEnd();if(o.page&&o.done)o.done();return}
 const len=o.all[o.i].text.length;if(o.n<len){o.n=Math.min(len,o.n+dt*NPC_PACE);npcPaint()}}
$('npcTalk').onclick=npcNext;$('npcBack').onclick=e=>{if(e)e.stopPropagation();npcBack()};
MENUS.push('npcTalk');
