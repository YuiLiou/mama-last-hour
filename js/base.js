'use strict';
/* ───────── 共用小工具 ───────── */
const $=id=>document.getElementById(id),T=16,INK='#1b1626'; /* T：一格幾點；INK：外框的顏色 */
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),obj=v=>v&&typeof v==='object'?v:{};
/* mk 開一張畫布、rect 畫方塊、el 做網頁元素 */
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]};
const rect=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const el=(n,o={},...c)=>{const e=Object.assign(document.createElement(n),o);e.append(...c);return e};
/* 每格固定的亂數：同樣的數字每次都得到同樣的結果 */
const chance=(a,b)=>{let h=(Math.imul(a+1,374761393)+Math.imul(b+7,668265263))|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};

/* ───────── 人物 ───────── 茶哥是玩家，其他人是 NPC */
const CAST=Object.fromEntries(Object.entries({kucha:'茶哥',mama:'馬馬',gage:'嘎哥',alu:'阿嚕',zirou:'紫柔',ange:'安哥',huajiang:'花醬',lulu:'LuLu',guagua:'呱呱',jincheng:'晉丞',afu:'阿甫'}).map(([r,n])=>[r,{n}])),HERO='kucha';
const IMG={},FACE={}; /* 走路圖、大頭照，由 title.js 載入 */

/* ───────── 進度 ───────── 只存在這支裝置，不連網路。
   跟「一起改造民宿」放在同一個網域，localStorage 是共用的，所以鍵名不能一樣，也不能改 */
const SAVE_KEY='mama-last-hour';
const store={get(){try{return obj(JSON.parse(localStorage.getItem(SAVE_KEY)))}catch{return{}}},set(v){try{localStorage.setItem(SAVE_KEY,JSON.stringify({...store.get(),...v}))}catch{}}};
