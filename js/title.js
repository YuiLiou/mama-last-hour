'use strict';
/* ───────── 首頁 ───────── 打開網頁先到這裡，按「開始」就是茶哥。故事離開或演完也回到這裡。最後載入，因為下面會馬上開始畫畫面 */
function titleShow(){const box=$('title');box.hidden=playing;$('tags').hidden=!playing;ui();if(playing){document.activeElement&&document.activeElement.blur();return}
 const o=eveNow(),go=eveGoing();$('titleSaved').textContent=go?`上次玩到${eveRound(o)}，${eveClock(o.min)}`:o&&o.best?`最好的結局：${EVE_END[o.best].rank}，完成度 ${o.top}%`:'';
 $('titleKeys').textContent=touch?'拖曳畫面走路，右下角的按鈕問話和檢查。黑畫面點一下，字會直接出來。':'WASD 或方向鍵走路，空白鍵問話和檢查。黑畫面按空白鍵，字會直接出來。';
 $('titleActs').replaceChildren(button(go?'繼續調查':o?'再玩一次':'開始',()=>eveBegin(false),'go'),...(go?[button('從頭開始',()=>evePage('renew'))]:[]),...(o&&o.best?[button('看真相',()=>evePage('truth'))]:[]));
 if(!touch)$('titleActs').children[0].focus({preventScroll:true})}
const loadPic=(o,r,src)=>new Promise((ok,no)=>{const i=new Image;i.onload=ok;i.onerror=no;i.src=src;o[r]=i});
async function start(){try{await Promise.all(Object.keys(CAST).flatMap(r=>[loadPic(IMG,r,`images/pixel/${r}.png`),loadPic(FACE,r,`images/pixel/face/${r}.png`)]))}catch{$('titleSaved').textContent='圖片載入失敗，請重新整理';return}titleShow()}
resize();requestAnimationFrame(loop);start();
