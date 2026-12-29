'use strict';
/* ───────── 音效 ───────── 一樣用程式合成，跟音樂共用開關、音量和 AudioContext，所以按掉就完全沒有聲音。
   clue 拿到證物、note 記下證詞、shutter 快門、rewind 時鐘倒轉、bell 時段到了的鐘聲。寫的時候是 F 大調，放的時候照曲子的 tune 往上或往下移，才會跟背景的曲子同一個調 */
const chipSfx=(()=>{
 let noise=null,up=1;const hiss=c=>{if(noise&&noise.sampleRate===c.sampleRate)return noise;const b=c.createBuffer(1,c.sampleRate*.2|0,c.sampleRate),a=b.getChannelData(0);let z=1;for(let i=0;i<a.length;i++){const q=(z^z>>1)&1;z=z>>1|q<<14;a[i]=q?1:-1}return noise=b};
 /* 一個音：f 頻率、at 幾秒後、d 多長、v 音量、wave 波形、to 滑到哪個頻率 */
 const tone=(c,out,t,{f,at=0,d=.3,v=.2,wave='sine',to=f})=>{const o=c.createOscillator(),g=c.createGain(),s=t+at;f*=up;to*=up;o.type=wave;o.frequency.setValueAtTime(f,s);if(to!==f)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.006);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g);g.connect(out);o.start(s);o.stop(s+d+.02)};
 /* 一聲沙：lo 濾掉多低以下的聲音 */
 const click=(c,out,t,{at=0,d=.03,v=.3,lo=1800})=>{const o=c.createBufferSource(),h=c.createBiquadFilter(),g=c.createGain(),s=t+at;o.buffer=hiss(c);h.type='highpass';h.frequency.value=lo;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(h);h.connect(g);g.connect(out);o.start(s);o.stop(s+d+.02)};
 const KIND={
  clue(c,o,t){[880,1046.5,1396.9].forEach((f,i)=>{tone(c,o,t,{f,at:i*.08,d:i===2?.6:.25,v:.2});tone(c,o,t,{f:f*2,at:i*.08,d:.12,v:.04,wave:'triangle'})})},
  note(c,o,t){click(c,o,t,{d:.05,v:.05,lo:3000});tone(c,o,t,{f:1046.5,at:.03,d:.22,v:.1})},
  shutter(c,o,t){click(c,o,t,{d:.03,v:.22});tone(c,o,t,{f:190,to:70,d:.05,v:.16});click(c,o,t,{at:.085,d:.06,v:.17,lo:1200});tone(c,o,t,{f:140,to:60,at:.085,d:.06,v:.12})},
  /* 一聲掛鐘：低音拖得長，上面幾個泛音很快就散掉 */
  bell(c,o,t){[[349.2,2.4,.24],[698.5,1.8,.13],[1046.5,1.1,.07],[1857,.5,.035]].forEach(([f,d,v])=>tone(c,o,t,{f,d,v}));click(c,o,t,{d:.02,v:.05,lo:2600})},
  /* 跟畫面一樣：時鐘先快後慢倒轉 EVE_SPIN 秒，停在 23:00 時敲一下 */
  rewind(c,o,t){const all=EVE_SPIN;for(let m=EVE_LAST-2;m>0;m-=2){const back=1-Math.sqrt(m/EVE_LAST);click(c,o,t,{at:back*all,d:.025,v:.16,lo:2600});tone(c,o,t,{f:760+m*9,at:back*all,d:.03,v:.09,wave:'triangle'})}
   tone(c,o,t,{f:349.2,at:all,d:1.3,v:.24});tone(c,o,t,{f:698.5,at:all,d:.8,v:.08});tone(c,o,t,{f:1046.5,at:all,d:.4,v:.04})}};
 return{KIND,play(ctx,out,name,t,tune=0){up=2**(tune/12);KIND[name](ctx,out,t)}}})();
/* 還沒碰過畫面、關掉聲音、切到別的 App 時不出聲。id 是要配合哪一首的調，不寫就是正在放的 */
function sfx(name,id){const{on,vol,ctx,deck}=MUSIC.state;if(!on||!ctx||ctx.state!=='running'||!vol)return;try{const g=ctx.createGain();g.gain.value=vol;g.connect(ctx.destination);chipSfx.play(ctx,g,name,ctx.currentTime+.01,SONGS[id||deck.score.id].tune);setTimeout(()=>g.disconnect(),6000)}catch{}}
