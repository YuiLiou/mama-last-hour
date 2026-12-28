'use strict';
/* ───────── 曲譜 ───────── 都是原創曲。open 是開頭的偵探風，night 是調查時屋裡放的，和「一起改造民宿」深夜那首一樣。
   這個網頁是公開的，不要把有版權的曲子抄成曲譜（動畫、電影的主題曲也不行）
   一小節 16 格（一格是十六分音符）。旋律寫「音名:格數」，- 是休止；和弦一小節寫一個，寫兩個就各佔半小節。
   bass、comp 和 chop（切分的吉他，可以不寫）是每小節重複的型：R 根音、5 五音、0～3 是和弦由低到高的第幾個音、all 是一起按下去。
   beat 每格一個字：k 大鼓、s 小鼓、h 沙鈴、w 木魚、. 沒有。
   hit 是打擊要大聲幾倍。form 是段落順序，後面可以換主旋律的音色（lead）或拿掉某個聲部（off） */
const SONGS=(()=>{
 /* 和弦：第一個音是低音，後面四個由低到高 */
 const warm={Fmaj7:'F2 A3 C4 E4 A4',F6:'F2 A3 C4 D4 A4',Am7:'A2 G3 C4 E4 G4',Bbmaj7:'Bb2 A3 D4 F4 A4',Bbm6:'Bb2 G3 Db4 F4 G4',C7:'C3 Bb3 E4 G4 Bb4',Csus:'C3 Bb3 F4 G4 Bb4',Dm7:'D3 A3 C4 F4 A4',Gm7:'G2 Bb3 D4 F4 Bb4'};
 /* 小調偵探風：低音不動，裡面有一個音一直往下降半音 */
 const noir={Dm:'D3 A3 D4 F4 A4',DmM7:'D3 A3 C#4 F4 A4',Dm7:'D3 A3 C4 F4 A4',Dm6:'D3 A3 B3 F4 A4',Gm7:'G2 Bb3 D4 F4 Bb4',Em7b5:'E2 G3 Bb3 D4 E4',A7:'A2 G3 C#4 E4 G4',Bb7:'Bb2 Ab3 D4 F4 Ab4',Bbmaj7:'Bb2 A3 D4 F4 A4',C7:'C3 Bb3 E4 G4 Bb4',Fmaj7:'F2 A3 C4 E4 A4'};
 return{
 /* 開頭：偵探動畫那種快板。時鐘滴答 → 放克節奏和銅管 → 薩克斯風。主旋律從「連敲三下再往下掉」長出來，中段（C）改成像時鐘一左一右 */
 open:{n:'第八次的二十三點',bpm:132,swing:0,every:4,vol:.9,hit:1.6,voices:{lead:'sax',comp:'brass',chop:'pluck',pad:'pad',bass:'hop'},chords:noir,
  form:[['I'],['J'],['A'],['B'],['C',{lead:'bell'}],['A'],['B']],
  parts:{
   I:{chords:'Dm|Dm',lead:'-:16|-:16',comp:'-:14 all:2',bass:'R:2 -:1 R:1 -:2 5:2 R:2 -:2 5:2 R:2',beat:'w...h...w...h...'},
   J:{chords:'Bb7|A7',lead:'-:16|-:8 A4:2 C#5:2 E5:2 G5:2',comp:'-:6 all:1 -:1 all:2 -:6',chop:'-:2 all:1 all:1 -:3 all:1 -:2 all:1 all:1 -:3 all:1',bass:'R:2 -:1 R:1 -:2 5:2 R:2 -:2 5:2 R:2',beat:'k.hhs.hkk.hks.hh'},
   A:{chords:'Dm|Dm|Bb7|A7|Dm|C7|Bb7|A7',
    lead:'A5:2 A5:1 A5:3 F5:2 D5:6 E5:2|F5:3 D5:3 -:2 A4:2 C5:2 D5:4|Ab5:2 Ab5:1 Ab5:3 F5:2 D5:6 F5:2|E5:3 C#5:3 -:2 A4:2 C#5:2 E5:4|A5:2 A5:1 A5:3 F5:2 D6:6 C6:2|Bb5:3 G5:3 -:2 E5:2 G5:2 C5:4|F5:3 F5:3 Ab5:2 F5:4 D5:4|C#5:4 E5:4 A5:4 -:4',
    comp:'-:6 all:1 -:1 all:2 -:6',chop:'-:2 all:1 all:1 -:3 all:1 -:2 all:1 all:1 -:3 all:1',bass:'R:2 -:1 R:1 -:2 5:2 R:2 -:2 5:2 R:2',beat:'k.hhs.hkk.hks.hh'},
   B:{chords:'Gm7|C7|Fmaj7|Bbmaj7|Em7b5|A7|Dm|A7',
    lead:'D5:6 Bb4:2 D5:4 G5:4|E5:10 -:2 G5:4|C5:6 A4:2 C5:4 A5:4|D5:10 -:2 F5:4|G5:6 E5:2 Bb5:4 G5:4|E5:6 C#5:2 A5:4 G5:4|F5:8 D5:4 A4:4|C#5:4 E5:4 A5:6 -:2',
    comp:'all:3 -:3 all:2 -:4 all:2 -:2',chop:'-:4 all:1 -:2 all:1 -:4 all:1 -:3',bass:'R:3 -:1 R:2 5:2 R:3 -:1 5:2 R:2',beat:'k.h.s.h.k.k.s.hh'},
   C:{chords:'Dm|Dm|Bb7|A7',lead:'A5:2 -:6 F5:2 -:6|A5:2 -:6 D5:2 -:6|Ab5:2 -:6 F5:2 -:6|G5:2 E5:2 C#5:2 A4:2 A5:4 -:4',
    comp:'-:14 all:2',bass:'R:2 -:10 5:2 R:2',beat:'w...h...w...h...'}}},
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
    for(const[part,pat]of[['comp',comp],['chop',p.chop?bar(p.chop):[]]])if(!off.includes(part))for(const a of pat)if(a.n!=='-')for(const m of a.n==='all'?on(a.at).slice(1,4):[on(a.at)[1+ +a.n]])add(part,q.voices[part],m,t0+a.at,cut(a),part==='chop'?.4:a.n==='all'?.7:1);
    if(q.voices.pad&&!off.includes('pad'))cs.forEach((c,i)=>{for(const m of c.slice(1,4))add('pad',q.voices.pad,m,t0+i*half,half,1)});
    if(p.beat)[...p.beat].forEach((x,i)=>{if(x!=='.')ev.push({part:'beat',v:'',hit:x,s:t0+i,len:1,at:lean(t0+i),dur:1,g:(q.hit||1)*(i%8===0?1:i%4===0?.85:.65)})});
    bars.push({name,chords:cs,lead:lead[b],bass:p.bass,comp:p.comp,chop:p.chop,beat:p.beat});n++})}
  ev.sort((a,b)=>a.at-b.at);return{id,ev,bars,len:n*16,step:15/q.bpm}})()})();
