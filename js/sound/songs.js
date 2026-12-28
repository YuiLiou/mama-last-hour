'use strict';
/* ───────── 曲譜 ───────── 都是原創曲。open 是開頭的偵探風，night 是調查時屋裡放的，和「一起改造民宿」深夜那首一樣。
   這個網頁是公開的，不要把有版權的曲子抄成曲譜（動畫、電影的主題曲也不行）
   一小節 16 格（一格是十六分音符）。旋律寫「音名:格數」，- 是休止；和弦一小節寫一個，寫兩個就各佔半小節。
   bass 和 comp 是每小節重複的型：R 根音、5 五音、0～3 是和弦由低到高的第幾個音、all 是一起按下去。
   beat 每格一個字：k 大鼓、s 小鼓、h 沙鈴、w 木魚、. 沒有。
   form 是段落順序，後面可以換主旋律的音色（lead）或拿掉某個聲部（off） */
const SONGS=(()=>{
 /* 和弦：第一個音是低音，後面四個由低到高 */
 const warm={Fmaj7:'F2 A3 C4 E4 A4',F6:'F2 A3 C4 D4 A4',Am7:'A2 G3 C4 E4 G4',Bbmaj7:'Bb2 A3 D4 F4 A4',Bbm6:'Bb2 G3 Db4 F4 G4',C7:'C3 Bb3 E4 G4 Bb4',Csus:'C3 Bb3 F4 G4 Bb4',Dm7:'D3 A3 C4 F4 A4',Gm7:'G2 Bb3 D4 F4 Bb4'};
 /* 小調偵探風：低音不動，裡面有一個音一直往下降半音 */
 const noir={Dm:'D3 A3 D4 F4 A4',DmM7:'D3 A3 C#4 F4 A4',Dm7:'D3 A3 C4 F4 A4',Dm6:'D3 A3 B3 F4 A4',Gm7:'G2 Bb3 D4 F4 Bb4',Em7b5:'E2 G3 Bb3 D4 E4',A7:'A2 G3 C#4 E4 G4',Bb7:'Bb2 Ab3 D4 F4 Ab4',Bbmaj7:'Bb2 A3 D4 F4 A4',C7:'C3 Bb3 E4 G4 Bb4',Fmaj7:'F2 A3 C4 E4 A4'};
 return{
 /* 開頭：先只有時鐘的滴答聲和貝斯，再進主旋律。D 小調，接得上後面的 F 大調 */
 open:{n:'第八次的二十三點',bpm:104,swing:.35,every:4,vol:.95,voices:{lead:'reed',comp:'stab',pad:'pad',bass:'hop'},chords:noir,
  form:[['I',{off:['lead']}],['A'],['B'],['A',{lead:'flute'}],['C',{lead:'bell'}]],
  parts:{
   I:{chords:'Dm|Dm|Bb7|A7',lead:'-:16|-:16|-:16|-:16',comp:'-:12 all:2 -:2',bass:'R:2 -:4 R:2 5:2 -:6',beat:'w...h...w...h...'},
   A:{chords:'Dm|DmM7|Dm7|Dm6|Gm7|Dm|Em7b5|A7',
    lead:'A4:2 A4:2 -:2 F5:4 E5:2 D5:4|C#5:6 A4:6 -:4|A4:2 A4:2 -:2 A5:4 G5:2 F5:4|D5:6 B4:6 -:4|Bb4:2 Bb4:2 -:2 G5:4 F5:2 D5:4|F5:4 E5:2 D5:6 -:4|-:2 E5:2 G5:4 Bb5:4 G5:4|A5:6 G5:2 E5:4 C#5:4',
    comp:'-:2 all:2 -:6 all:1 -:5',bass:'R:3 -:1 5:2 R:2 -:2 R:2 5:2 -:2',beat:'k.h.w.h.k.khw.h.'},
   B:{chords:'Bbmaj7|C7|Fmaj7|Dm7|Gm7|Em7b5|A7|A7',
    lead:'D5:12 F5:4|E5:8 -:2 C5:2 E5:4|A5:12 G5:2 E5:2|D5:6 A4:6 -:4|Bb4:4 D5:4 F5:4 Bb5:4|G5:8 E5:4 Bb4:4|C#5:4 E5:4 G5:4 A5:4|C#6:8 A5:4 -:4',
    comp:'all:2 -:4 all:2 -:4 all:2 -:2',bass:'R:4 5:4 R:4 5:4',beat:'k.h.s.h.k.k.s.h.'},
   C:{chords:'Dm|Bb7|Gm7|A7',lead:'-:8 A4:2 A4:2 F5:4|D5:12 -:4|-:8 Bb4:2 Bb4:2 G5:4|E5:8 C#5:4 -:4',
    comp:'0:2 1:2 2:4 -:8',bass:'R:6 -:2 5:4 -:4',beat:'w...h...w...h...'}}},
 /* 深夜的屋裡：慢慢的音樂盒，沒有鼓 */
 night:{n:'大家都睡了',bpm:56,swing:0,every:4,vol:1,voices:{lead:'box',comp:'harp',pad:'pad',bass:'bass'},chords:warm,
  form:[['A'],['B'],['A2'],['C']],
  parts:{
   A:{chords:'Fmaj7|Dm7|Bbmaj7|Csus|Fmaj7|Am7|Bbmaj7|Bbm6',
    lead:'C5:8 E5:8|D5:4 C5:4 A4:8|D5:8 F5:8|G5:4 F5:4 C5:8|A5:12 E5:4|G5:4 E5:4 C5:8|D5:8 F5:4 A4:4|F5:4 Db5:4 Bb4:8',
    comp:'0:4 1:4 2:4 1:4',bass:'R:14 -:2'},
   B:{chords:'Dm7|Am7|Bbmaj7|Fmaj7|Gm7|Am7|Bbmaj7|Csus',
    lead:'-:4 F5:4 A5:8|G5:12 -:4|-:4 D5:4 F5:8|E5:12 -:4|-:4 Bb4:4 D5:8|C5:8 E5:8|F5:8 D5:8|C5:12 -:4',
    comp:'0:4 2:4 3:4 2:4',bass:'R:14 -:2'},
   A2:{chords:'Fmaj7|Dm7|Bbmaj7|Csus|Fmaj7|Am7|Bbm6|F6',
    lead:'C5:8 E5:8|D5:4 F5:4 A5:8|D5:8 A5:8|G5:8 C5:8|A5:8 C6:8|G5:12 -:4|F5:8 Db5:8|C5:14 -:2',
    comp:'0:2 1:2 2:4 3:4 2:4',bass:'R:8 5:6 -:2'},
   C:{chords:'Bbmaj7|Fmaj7|Gm7|Dm7|Bbmaj7|Am7|Gm7|Csus',
    lead:'-:8 A5:8|C5:12 -:4|-:8 Bb5:8|A5:12 -:4|-:8 F5:8|E5:12 -:4|-:4 D5:4 F5:4 G5:4|F5:12 -:4',
    comp:'0:4 -:4 2:4 -:4',bass:'R:14 -:2'}}}}})();

/* 把曲譜攤平成一串照時間排好的音：at、dur 的單位是格，f 是頻率，v 是哪種聲音，g 是輕重。只算一次 */
const songScore=(()=>{
 const NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11},done={};
 const midi=s=>{const m=/^([A-G])([#b]?)(\d)$/.exec(s);if(!m)throw new Error('看不懂的音：'+s);return NOTE[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(+m[3]+1)*12};
 const bar=s=>{let t=0;return s.split(' ').map(q=>{const[n,d]=q.split(':'),o={n,at:t,dur:+d};t+=+d;return o})};
 return id=>done[id]??=(()=>{const q=SONGS[id],ev=[],bars=[];
  /* 搖擺：每一拍（或半拍）中間的那格往後延一點 */
  const lean=s=>{const m=s%q.every,h=q.every/2;return s-m+(m<h?m*(1+q.swing/h):h+q.swing+(m-h)*(1-q.swing/h))};
  let n=0;const add=(part,v,m,s,dur,g)=>ev.push({part,v,m,f:v?440*2**((m-69)/12):0,s,len:dur,at:lean(s),dur:lean(s+dur)-lean(s),g:g*(s%16===0?1:s%4===0?.93:.85)});
  for(const[name,o={}]of q.form){const p=q.parts[name],ch=p.chords.split('|'),lead=p.lead.split('|'),bass=bar(p.bass),comp=bar(p.comp),off=o.off||[];
   ch.forEach((c,b)=>{const t0=n*16,cs=c.split(' ').map(k=>q.chords[k].split(' ').map(midi)),half=16/cs.length,on=s=>cs[s/half|0],cut=a=>Math.min(a.dur,half-a.at%half);
    if(!off.includes('lead'))for(const a of bar(lead[b]))if(a.n!=='-')add('lead',o.lead||q.voices.lead,midi(a.n),t0+a.at,a.dur,1);
    if(!off.includes('bass'))for(const a of bass)if(a.n!=='-'){const r=on(a.at)[0];add('bass',q.voices.bass,a.n==='R'?r:r+7>50?r-5:r+7,t0+a.at,cut(a),a.n==='R'?1:.85)}
    if(!off.includes('comp'))for(const a of comp)if(a.n!=='-')for(const m of a.n==='all'?on(a.at).slice(1,4):[on(a.at)[1+ +a.n]])add('comp',q.voices.comp,m,t0+a.at,cut(a),a.n==='all'?.7:1);
    if(q.voices.pad&&!off.includes('pad'))cs.forEach((c,i)=>{for(const m of c.slice(1,4))add('pad',q.voices.pad,m,t0+i*half,half,1)});
    if(p.beat)[...p.beat].forEach((x,i)=>{if(x!=='.')ev.push({part:'beat',v:'',hit:x,s:t0+i,len:1,at:lean(t0+i),dur:1,g:i%8===0?1:i%4===0?.85:.65})});
    bars.push({name,chords:cs,lead:lead[b],bass:p.bass,comp:p.comp,beat:p.beat});n++})}
  ev.sort((a,b)=>a.at-b.at);return{id,ev,bars,len:n*16,step:15/q.bpm}})()})();
