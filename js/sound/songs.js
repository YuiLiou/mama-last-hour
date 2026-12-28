'use strict';
/* ───────── 曲譜 ───────── open 是開頭的《月光》，night 是調查時屋裡放的原創曲，和「一起改造民宿」深夜那首一樣。
   這個網頁是公開的，不要把還有版權的曲子抄成曲譜（動畫、電影的主題曲也不行）
   一小節 16 格（一格是十六分音符）。旋律寫「音名:格數」，- 是休止；和弦一小節寫一個，寫兩個就各佔半小節。
   bass 和 comp 是每小節重複的型：R 根音、5 五音、0～3 是和弦由低到高的第幾個音、all 是一起按下去。
   bass、comp 也可以照原譜寫：一小節一段用 | 隔開，直接寫音名，同時按的用 + 連起來（C#2+C#3:48），G#3/C#4/E4 是一拍的三連音，一小節只寫一組或兩組就是重複。這樣寫的曲子不用寫 chords。bar 是一小節幾格，不寫就是 16；三連音用 48。
   beat 每格一個字：k 大鼓、s 小鼓、h 沙鈴、w 木魚、. 沒有。
   hit 是打擊要大聲幾倍。form 是段落順序，後面可以換主旋律的音色（lead）或拿掉某個聲部（off） */
const SONGS=(()=>{
 /* 和弦：第一個音是低音，後面四個由低到高 */
 const warm={Fmaj7:'F2 A3 C4 E4 A4',F6:'F2 A3 C4 D4 A4',Am7:'A2 G3 C4 E4 G4',Bbmaj7:'Bb2 A3 D4 F4 A4',Bbm6:'Bb2 G3 Db4 F4 G4',C7:'C3 Bb3 E4 G4 Bb4',Csus:'C3 Bb3 F4 G4 Bb4',Dm7:'D3 A3 C4 F4 A4',Gm7:'G2 Bb3 D4 F4 Bb4'};
 const tick='w...........w...........w...........w...........'; /* 一拍一聲，bpm 60 就是真的秒針 */
 return{
 /* 開頭：貝多芬《月光奏鳴曲》第一樂章的第 1～23 小節，1801 年的曲子，版權早就到期。音符照原譜，只多了秒針 */
 open:{n:'月光奏鳴曲',old:true,bpm:60,swing:0,every:4,bar:48,vol:1,hit:.95,voices:{lead:'piano',comp:'keys',pad:'',bass:'low'},
  form:[['I'],['A'],['B'],['C']],
  parts:{
   I:{lead:'-:48|-:48|-:48|-:48',
    comp:'G#3/C#4/E4|G#3/C#4/E4|A3/C#4/E4 A3/D4/F#4|G#3/C4/F#4 G#3/C#4/E4 G#3/C#4/D#4 F#3/C4/D#4',
    bass:'C#2+C#3:48|B1+B2:48|A1+A2:24 F#1+F#2:24|G#1+G#2:24 G#1+G#2:24',beat:tick},
   A:{lead:'-:36 G#4:9 G#4:3|G#4:36 G#4:9 G#4:3|G#4:24 A4:24|G#4:24 F#4:12 B4:12|E4:12 -:36',
    comp:'E3/G#3/C#4 G#3/C#4/E4 G#3/C#4/E4 G#3/C#4/E4|G#3/D#4/F#4|G#3/C#4/E4 A3/C#4/F#4|G#3/B3/E4 A3/B3/D#4|G#3/B3/E4',
    bass:'C#2+G#2+C#3:48|C2+G#2+C3:48|C#2+C#3:24 F#1+F#2:24|B1+B2:24 B1+B2:24|E2+E3:48',beat:tick},
   B:{lead:'-:36 G4:9 G4:3|G4:36 G4:9 G4:3|G4:36 F#4:12|F#4:24 G4:12 E4:12|F#4:24 F#4:24',
    comp:'G3/B3/E4|G3/B3/F4|G3/C4/E4 G3/B3/E4 G3/C#4/E4 F#3/C#4/E4|F#3/B3/D4 F#3/B3/D4 G3/B3/C#4 E3/B3/C#4|F#3/B3/D4 F#3/A#3/C#4',
    bass:'E2+E3:48|D2+D3:48|C2+C3:12 B1+B2:12 A#1+A#2:24|B1+B2:24 E2:12 G2:12|F#2:24 F#1+F#2:24',beat:tick},
   C:{lead:'B3:12 -:24 B4:12|C5:36 A#4:12|B4:36 B4:12|C5:36 A#4:12|B4:24 B4:24|B4:24 A4:24|G4:24 F#4:24|C#4:24 C#4:12 C#4:12|-:48',
    comp:'B3/D4/F#4 B3/D#4/F#4|B3/E4/G4|B3/D#4/F#4|B3/E4/G4|B3/D#4/F#4 B3/D4/F4|B3/C#4/G#4 A3/C#4/F#4|G3/B3/D4 F#3/A3/D#4|C#3/F#3/A3 C#3/F#3/A3 C#3/F#3/G#3 C#3/F3/G#3|F#3/A3/C#4 A3/C#4/F#4 C#4/F#4/A4 C#4/F#4/A4',
    bass:'B1+B2:48|-:12 E2+E3:12 G2+G3:12 E2+E3:12|B1+B2:48|-:12 E2+E3:12 G2+G3:12 E2+E3:12|B1+B2:24 G#1+G#2:24|F1+F2:24 F#1+F#2:24|B1+B2:24 C2+C3:24|C#2:24 C#2:24|F#1+C#2+F#2:48',beat:tick}}},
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
 return id=>done[id]??=(()=>{const q=SONGS[id],ev=[],bars=[],BAR=q.bar||16;
  /* 搖擺：每一拍（或半拍）中間的那格往後延一點 */
  const lean=s=>{const m=s%q.every,h=q.every/2;return s-m+(m<h?m*(1+q.swing/h):h+q.swing+(m-h)*(1-q.swing/h))};
  let n=0;const add=(part,v,m,s,dur,g)=>ev.push({part,v,m,f:v?440*2**((m-69)/12):0,s,len:dur,at:lean(s),dur:lean(s+dur)-lean(s),g:g*(s%BAR===0?1:s%(BAR/4)===0?.93:.85)});
  for(const[name,o={}]of q.form){const p=q.parts[name],lead=p.lead.split('|'),ch=p.chords?p.chords.split('|'):lead.map(()=>''),off=o.off||[],line=(s,b)=>{const a=s.split('|');return a[b%a.length]},beats=s=>s.includes('/')?s.split(' ').flatMap((g,i,a)=>Array(4/a.length).fill(g)).flatMap(g=>g.split('/')).map((n,i)=>({n,at:i*BAR/12,dur:BAR/12})):bar(s),raw=n=>/^[A-G]/.test(n)&&n.split('+').map(midi);
   ch.forEach((c,b)=>{const t0=n*BAR,cs=c.split(' ').filter(k=>k).map(k=>q.chords[k].split(' ').map(midi)),half=BAR/cs.length,on=s=>cs[s/half|0],cut=a=>Math.min(a.dur,half-a.at%half);
    if(!off.includes('lead'))for(const a of bar(lead[b]))if(a.n!=='-')add('lead',o.lead||q.voices.lead,midi(a.n),t0+a.at,a.dur,1);
    if(!off.includes('bass'))for(const a of bar(line(p.bass,b)))if(a.n!=='-'){const x=raw(a.n);if(x){for(const m of x)add('bass',q.voices.bass,m,t0+a.at,a.dur,1);continue}const r=on(a.at)[0];add('bass',q.voices.bass,a.n==='R'?r:r+7>50?r-5:r+7,t0+a.at,cut(a),a.n==='R'?1:.85)}
    if(!off.includes('comp'))for(const a of beats(line(p.comp,b)))if(a.n!=='-')for(const m of raw(a.n)||(a.n==='all'?on(a.at).slice(1,4):[on(a.at)[1+ +a.n]]))add('comp',q.voices.comp,m,t0+a.at,raw(a.n)?a.dur:cut(a),a.n==='all'?.7:1);
    if(q.voices.pad&&!off.includes('pad'))cs.forEach((c,i)=>{for(const m of c.slice(1,4))add('pad',q.voices.pad,m,t0+i*half,half,1)});
    if(p.beat)[...p.beat].forEach((x,i)=>{if(x!=='.')ev.push({part:'beat',v:'',hit:x,s:t0+i,len:1,at:lean(t0+i),dur:1,g:(q.hit||1)*(i%(BAR/2)===0?1:i%(BAR/4)===0?.85:.65)})});
    bars.push({name,chords:cs,lead:lead[b],bass:line(p.bass,b),comp:line(p.comp,b),beat:p.beat});n++})}
  ev.sort((a,b)=>a.at-b.at);return{id,ev,bars,bar:BAR,len:n*BAR,step:240/BAR/q.bpm}})()})();
