'use strict';
/* ───────── 跟家具聊天 ───────── 和案情無關：按鈕是「聊聊」，頭上沒有放大鏡，不花時間，也不寫進線索本和進度 */
const thingTold={},thingPic={}; /* 每件家具下一次說第幾段；對話框裡的小圖 */
const thingFace=f=>thingPic[f.id]??={src:f.img.toDataURL()};
/* 面前的家具：要正對著、幾乎貼到才算。離人或線索更近時就讓給它們 */
function thingNear(px,py){let best=null;for(const f of FURN){const d=Math.hypot(px-clamp(px,f.x*T,(f.x+f.w)*T),py-clamp(py,f.y*T,(f.y+f.d)*T));if(d<6&&Object.hasOwn(THING_TALK,f.id)&&(!best||d<best.d))best={thing:f.id,x:(f.x+f.w/2)*T,y:(f.y+f.d)*T-f.h+28,d,word:'聊聊',use:()=>thingChat(f)}}return best}
function thingChat(f){if(!eveFree()||!calm())return;const{n,t}=THING_TALK[f.id],i=thingTold[f.id]??0;thingTold[f.id]=(i+1)%t.length;
 npcSay(t[i].map(s=>s.startsWith('p:')?eveSpeak(HERO,s.slice(2)):[thingFace(f),n,s.slice(2)]))}
