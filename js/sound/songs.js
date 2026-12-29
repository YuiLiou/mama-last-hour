'use strict';
/* ───────── 曲譜 ───────── open 是第一輪的《月光》，danse 是第二、三輪，presto 是第四輪，night 是結局放的原創曲（和「一起改造民宿」深夜那首一樣）。哪一段放哪一首看 story.js 的 eveSong。
   這個網頁是公開的，不要把還有版權的曲子抄成曲譜（動畫、電影的主題曲也不行）
   一小節 16 格（一格是十六分音符）。旋律寫「音名:格數」，- 是休止；和弦一小節寫一個，寫兩個就各佔半小節。
   bass 和 comp 是每小節重複的型：R 根音、5 五音、0～3 是和弦由低到高的第幾個音、all 是一起按下去。
   bass、comp 也可以照原譜寫：一小節一段用 | 隔開，直接寫音名，同時按的用 + 連起來（C#2+C#3:48），用 / 隔開的是把一拍平均分（G#3/C#4/E4 是三連音），整小節都這樣寫、又只寫一組或兩組就是重複。這樣寫的曲子不用寫 chords。
   bar 是一小節幾格，不寫就是 16，三連音用 48；beats 是一小節幾拍，不寫就是 4；even 是同時按越多音，每個音越小聲，才不會突然很大聲；tune 是音效要移幾個半音才跟這首同調（sfx.js）。
   beat 每格一個字：k 大鼓、s 小鼓、h 沙鈴、w 木魚、. 沒有。
   hit 是打擊要大聲幾倍。form 是段落順序，後面可以換主旋律的音色（lead）或拿掉某個聲部（off） */
const SONGS=(()=>{
 /* 和弦：第一個音是低音，後面四個由低到高 */
 const warm={Fmaj7:'F2 A3 C4 E4 A4',F6:'F2 A3 C4 D4 A4',Am7:'A2 G3 C4 E4 G4',Bbmaj7:'Bb2 A3 D4 F4 A4',Bbm6:'Bb2 G3 Db4 F4 G4',C7:'C3 Bb3 E4 G4 Bb4',Csus:'C3 Bb3 F4 G4 Bb4',Dm7:'D3 A3 C4 F4 A4',Gm7:'G2 Bb3 D4 F4 Bb4'};
 const tick='w...........w...........w...........w...........'; /* 一拍一聲，bpm 60 就是真的秒針 */
 return{
 /* 第一輪：貝多芬《月光奏鳴曲》第一樂章的第 1～23 小節，1801 年的曲子，版權早就到期。音符照原譜，只多了秒針 */
 open:{n:'月光奏鳴曲',old:true,tune:-1,bpm:60,swing:0,every:4,bar:48,vol:1,hit:.95,voices:{lead:'piano',comp:'keys',pad:'',bass:'low'},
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
 /* 第二、三輪：聖桑《骷髏之舞》的主題，1874 年。午夜敲 12 下、小提琴的不協和音、骷髏跳舞的兩段旋律照原曲，伴奏另外寫、中間有刪節。一小節剛好一秒，所以秒針也是真的 */
 danse:{n:'骷髏之舞',old:true,tune:5,even:true,bpm:180,beats:3,swing:0,every:4,bar:12,vol:1,hit:.8,voices:{lead:'flute',comp:'harp',pad:'',bass:'bass'},
  form:[['D',{lead:'bell'}],['V',{lead:'fiddle'}],['F'],['F2',{lead:'bones'}],['T',{lead:'fiddle'}],['X'],['F2',{lead:'bones'}],['T2']],
  parts:{
   D:{lead:'D4:12|D4:12|D4:12|D4:12|D4:12|D4:12|D4:12|D4:12|D4:12|D4:12|D4:12|D4:12',comp:'-:12',bass:'-:12|-:12|-:12|-:12|-:12|-:12|-:12|-:12|D2+A2:12|D2+A2:12|D2+A2:12|D2+A2:12',beat:'w...........'},
   V:{lead:'A4+Eb5:12|D4+A4:12|A4+Eb5:8 A4+Eb5:4|D4+A4:8 D4+A4:4|A4+Eb5:2 A4+Eb5:2 A4+Eb5:4 D4+A4:4|A4+Eb5:2 A4+Eb5:2 A4+Eb5:4 D4+A4:4|A4+Eb5:4 D4+A4:4 A4+Eb5:4|D4+A4:4 A4+Eb5:4 D4+A4:4',
    comp:'-:12',bass:'D2:4 -:8',beat:'w...........'},
   F:{lead:'Bb4:4 D5/Bb4 D5/A4|Bb4:4 D5/Bb4 D5/Bb4|A4/G4 D5/Bb4 D5/A4|Bb4:4 D5/Bb4 D5/Bb4|C5:4 Eb5/C5 Eb5/Bb4|C5:4 Eb5/C5 Eb5/C5|Bb4/Ab4 Eb5/C5 Eb5/Bb4|C5:4 Eb5/C5 Bb4/Ab4',
    comp:'-:4 G3+D4:4 G3+D4:4|-:4 G3+D4:4 G3+D4:4|-:4 G3+D4:4 G3+D4:4|-:4 G3+D4:4 G3+D4:4|-:4 Ab3+Eb4:4 Ab3+Eb4:4|-:4 Ab3+Eb4:4 Ab3+Eb4:4|-:4 Ab3+Eb4:4 Ab3+Eb4:4|-:4 Ab3+Eb4:4 Ab3+Eb4:4',bass:'G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|F2:4 -:8|F2:4 -:8|F2:4 -:8|F2:4 -:8',beat:'w...........'},
   F2:{lead:'Bb5:4 D6/Bb5 D6/A5|Bb5:4 D6/Bb5 D6/Bb5|A5/G5 D6/Bb5 D6/A5|Bb5:4 D6/Bb5 D6/Bb5|C6:4 Eb6/C6 Eb6/Bb5|C6:4 Eb6/C6 Eb6/C6|Bb5/Ab5 Eb6/C6 Eb6/Bb5|C6:4 Eb6/C6 Bb5/Ab5',
    comp:'-:4 G3+D4:4 G3+D4:4|-:4 G3+D4:4 G3+D4:4|-:4 G3+D4:4 G3+D4:4|-:4 G3+D4:4 G3+D4:4|-:4 Ab3+Eb4:4 Ab3+Eb4:4|-:4 Ab3+Eb4:4 Ab3+Eb4:4|-:4 Ab3+Eb4:4 Ab3+Eb4:4|-:4 Ab3+Eb4:4 Ab3+Eb4:4',bass:'G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|F2:4 -:8|F2:4 -:8|F2:4 -:8|F2:4 -:8',beat:'w...h...h...'},
   T:{lead:'G4:4 -:4 D4:4|G4:8 G4:4|F4:8 F4:4|E4:8 E4:4|Eb4:8 Eb4:4|D4:4 E4:4 G4:4|F#4:4 E4:4 D4:4|E4:8 E4:4|F#4:8 D4:4|G4:8 G4:4|F4:8 F4:4|E4:8 E4:4|Eb4:8 Eb4:4|D4:4 G4:4 Bb4:4|A4:4 F#4:4 D4:4|F#4:8 E4:4|D4:12',
    comp:'-:4 G3+D4:4 G3+D4:4|-:4 D3+Bb3:4 D3+Bb3:4|-:4 D3+Bb3:4 D3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 F#3+A3:4 F#3+A3:4|-:4 A3+C#4:4 A3+C#4:4|-:4 F#3+A3:4 F#3+A3:4|-:4 D3+Bb3:4 D3+Bb3:4|-:4 D3+Bb3:4 D3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 F#3+A3:4 F#3+A3:4|-:4 A3+C#4:4 A3+C#4:4|-:4 F#3+A3:4 F#3+A3:4',bass:'G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|A2:4 -:8|A2:4 -:8|D2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|A2:4 -:8|A2:4 -:8|D2:4 -:8',beat:'w...h...h...'},
   X:{lead:'-:4 D5/F#5 D5/E5|F#5:4 E5/F#5 D5/F#5|E5/D5 D6/F#6 D6/E6|F#6:4 E6/F#6 D6/F#6|-:4 D5/F#5 D5/E5|F#5:4 E5/F#5 D5/F#5|E5/D5 D6/F#6 D6/E6|F#6:4 E6/F#6 D6/F#6',comp:'-:4 A3+F#4:4 A3+F#4:4',bass:'D2:4 -:8',beat:'w...........'},
   T2:{lead:'G5:4 -:4 D5:4|G5:8 G5:4|F5:8 F5:4|E5:8 E5:4|Eb5:8 Eb5:4|D5:4 E5:4 G5:4|F#5:4 E5:4 D5:4|E5:8 E5:4|F#5:8 D5:4|G5:8 G5:4|F5:8 F5:4|E5:8 E5:4|Eb5:8 Eb5:4|D5:4 G5:4 Bb5:4|A5:4 F#5:4 D5:4|F#5:8 E5:4|D5:12',
    comp:'-:4 G3+D4:4 G3+D4:4|-:4 D3+Bb3:4 D3+Bb3:4|-:4 D3+Bb3:4 D3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 F#3+A3:4 F#3+A3:4|-:4 A3+C#4:4 A3+C#4:4|-:4 F#3+A3:4 F#3+A3:4|-:4 D3+Bb3:4 D3+Bb3:4|-:4 D3+Bb3:4 D3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 G3+Bb3:4 G3+Bb3:4|-:4 F#3+A3:4 F#3+A3:4|-:4 A3+C#4:4 A3+C#4:4|-:4 F#3+A3:4 F#3+A3:4',bass:'G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|A2:4 -:8|A2:4 -:8|D2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|G2:4 -:8|A2:4 -:8|A2:4 -:8|D2:4 -:8',beat:'w...h...h...'}}},
 /* 第四輪：貝多芬《月光奏鳴曲》第三樂章的第 1～64 小節，跟開頭是同一首作品。照原譜，只省略倚音和顫音的收尾；原譜就是從第 64 小節回到第 1 小節。
    原本是急板，專案主人覺得太快，放慢到大約三分之二，邊聽邊讀字才不會被趕 */
 presto:{n:'月光奏鳴曲 第三樂章',old:true,tune:-1,even:true,bpm:96,swing:0,every:4,vol:1,voices:{lead:'dash',comp:'dash',pad:'',bass:'drive'},
  form:[['A'],['B'],['C'],['D'],['E'],['F']],
  parts:{
   A:{lead:'-/G#2/C#3/E3 G#3/C#3/E3/G#3 C#4/E3/G#3/C#4 E4/G#3/C#4/E4|G#4/C#4/E4/G#4 C#5/E4/G#4/C#5 E5/G#4/C#5/E5 G#4+C#5+E5+G#5/G#4+C#5+E5+G#5|-/G#2/C3/D#3 G#3/C3/D#3/G#3 C4/D#3/G#3/C4 D#4/G#3/C4/D#4|G#4/C4/D#4/G#4 C5/D#4/G#4/C5 D#5/G#4/C5/D#5 G#4+C5+D#5+G#5/G#4+C5+D#5+G#5|-/C#3/F3/G#3 C#4/F3/G#3/C#4 F4/G#3/C#4/F4 G#4/C#4/F4/G#4|C#5/F4/G#4/C#5 F5/G#4/C#5/F5 G#5/C#5/F5/G#5 C#5+F5+G#5+C#6/C#5+F5+G#5+C#6|-/C#3/F#3/A3 C#4/C#4/F#4/A4 C#5/C#5/F#5/A5 C#5+F#5+C#6/C#5+F#5+C#6|-/C#3/E3/G3 C#4/C#4/E4/G4 C#5/C#5/E5/G5 C#5+G5+C#6/C#5+G5+C#6|C5+G#5+C6:2 G#4:1 G#5:1 G#4/G#5/A#4/G#5 C5/G#5/C#5/G#5 D#5/G#5/C5/G#5|D#5/G#5/C#5/G#5 F#5/G#5/E5/G#5 D#5/G#5/C#5/G#5 C5/G#5/A4/G5|G#4/G#5/G#4/G#5 G#4/G#5/A#4/G#5 C5/G#5/C#5/G#5 D#5/G#5/C5/G#5|D#5/G#5/C#5/G#5 F#5/G#5/E5/G#5 D#5/G#5/C#5/G#5 C5/G#5/A4/G5|G#4/G#5/A4/G5|G#4+G#5:4 G#3:12',
    comp:'-:16|-:16|-:16|-:16|-:16|-:16|-:16|-:16|-:2 G#3:14|G#3:16|G#3:16|G#3:16|-:16|-:16',bass:'C#2/G#2|C#2/G#2 C#2/G#2 C#2/G#2 C#2+C#3/G#2|C2/G#2|C2/G#2 C2/G#2 C2/G#2 C2+C3/G#2|B1/G#2|B1/G#2 B1/G#2 B1/G#2 B1+B2/G#2|A1/A2|A1/A2|G#1+G#2/C4 C4/C#4 D#4/E4 F#4/D#4|F#4/E4 A4/G#4 F#4/E4 D#4/C#4|C4/C4 C4/C#4 D#4/E4 F#4/D#4|F#4/E4 A4/G#4 F#4/E4 D#4/C#4|G#3+C4/G#3+C#4|G#3+C4:4 G#1+G#2:12'},
   B:{lead:'-/G#2/C#3/E3 G#3/C#3/E3/G#3 C#4/E3/G#3/C#4 E4/G#3/C#4/E4|G#4/C#4/E4/G#4 C#5/E4/G#4/C#5 E5/E5/G#5/C#6 E5+E6/E5+E6|-/E3/G3/C#4 E4/G3/C#4/E4 G4/C#4/E4/G4 C#5/E4/G4/C#5|E5/G4/C#5/E5 G5/C#5/E5/G5 C#6/E5/G5/C#6 E5+E6/E5+E6|-/D#3/A#3/C#4 D#4/A#3/C#4/D#4 A#4/C#4/D#4/A#4 C#5/D#4/A#4/C#5|D#5/A#4/C#5/D#5 A#5/C#5/D#5/A#5 C#6/A#5/D#5/C#5 A#5/D#5/C#5/A#4',
    comp:'-:16',bass:'C#2/G#2|C#2/G#2 C#2/G#2 C#2/G#2 C#2+C#3/G#2|A#1/C#3 A#2/C#3 A#2/C#3 A#2/C#3|A#2/C#3 A#2/C#3 A#2/C#3 A#1+A#2/C#3|G1/D#3 G2/D#3 G2/D#3 G2/D#3|G2/D#3'},
   C:{lead:'B4:4 D#5:8 B4:3 G#4:1|G#4:4 G4:6 G4:2 D#5:3 G4:1|A#4:4 G#4:6 G#4:2 D#5:3 G#4:1|B4:4 A#4:6 A#4:2 D#5:3 A#4:1|B4:2 D#5+D#6:4 D#5+D#6:4 D#5+D#6:2 B4+B5/G#4+G#5|G#4+G#5:2 G4+G5:4 G4+G5:4 G4+G5:2 D#5+D#6/G4+G5|A#4+A#5:2 G#4+G#5:4 G#4+G#5:4 G#4+G#5:2 D#5+D#6/G#4+G#5|B4+B5:2 A#4+A#5:4 A#4+A#5:4 A#4+A#5:2 D#5+D#6/A#4+A#5|C5+C6:8 C#5+C#6:8|A#4+A#5:4 B4+B5:12|G#4+G#5:8 A4+A5:8|G4+G5:4 G#4+G#5:12',
    comp:'-:16',bass:'G#2/D#3/B2/D#3|A#2/D#3/C#3/D#3|B2/D#3/B2/D#3|G2/D#3/G2/D#3|G#2/D#3/B2/D#3|A#2/D#3/C#3/D#3|B2/D#3/B2/D#3|G2/D#3/G2/D#3|F#2/D#3/G#2/D#3 E2/C#3/G#2/C#3|E2/C#3/F#2/C#3 D#2/B2/F#2/B2 D#2/B2/F#2/B2 D#2/B2/F#2/B2|D2/B2/E2/B2 C#2/A2/E2/A2|C#2/A#2/D#2/A#2 B1/G#2/D#2/G#2 B1/G#2/D#2/G#2 B1/G#2/D#2/G#2'},
   D:{lead:'A4+C#5+E5+A5:9 E5:1 F#5:1 G#5:1 A5/B5/C#6/B5|A5/E5/F#5/G#5 A5/B5/C#6/B5 A5/E5/F#5/G#5 A5/B5/C#6/B5|A5/E5/F#5/G#5 A5/B5/C#6/D6 E6/D#6/E6/D#6 E6/C#6/B5/A5|G#5:8 A#5:8|G#5:4 A3+C#4+E4+A4:5 E4:1 F#4:1 G#4:1 A4/B4/C#5/B4|A4/E4/F#4/G#4 A4/B4/C#5/B4 A4/E4/F#4/G#4 A4/B4/C#5/B4|A4/E4/F#4/G#4 A4/B4/C#5/B4 A4/E4/F#4/G#4 A4/B4/C#5/B4|A4/E4/F#4/G#4 A4/B4/C#5/D5 E5/F#5/G#5/A5 B5/C#6/D6/D#6|E5+E6:8 G#4+G#5:8|B4+B5:8 G3+C#4+G4:8',
    comp:'-:16',bass:'C#2+E2+A2+C#3:12 -:4|C#4+E4+A4:4 -:4 C#4+E4+A4:4 -:4|C#4+E4+A4:4 C#4+E4+A4:4 C#4+E4+A4:4 C#4+E4+A4:4|D#4/B4/G#4/B4 D#4/C#5/G4/C#5|E4+G#4+B4:4 C#2+E2+A2+C#3:8 -:4|-:4 C#3+E3+A3:4 -:4 C#3+E3+A3:4|-/C#3+E3+A3|C#3+E3+A3:4 -:12|C#3/A3/E3/A3 D3/B3/F3/B3|D#3/B3/G#3/B3 D#3/B3/G#3/B3 D#2/D#3/D3/D#3 D3/D#3/D3/D#3'},
   E:{lead:'G#3+B3+G#4/D#4+B4 D#4+B4/D#4+B4 D#4+B4/D#4+B4 D#4+A#4/D#4+G#4|D#4+G4/G4+D#5 G4+D#5/G4+D#5 G4+D#5/G4+D#5 G#4+D#5/A#4+D#5|B4+D#5/D#4+B4 D#4+B4/D#4+B4 D#4+B4/D#4+B4 D#4+A#4/D#4+G#4|D#4+G4/G4+D#5 G4+D#5/G4+D#5 G4+D#5/G4+D#5 G#4+D#5/A#4+D#5|B4+D#5/B4+D#5 B4+D#5/G#4+B4 -/C#5+E5 C#5+E5/G#4+C#5|-/B4+D#5 B4+D#5/G#4+B4 -/A#4+D#5 A#4+D#5/G4+A#4|G#4+B4/B4+D#5+B5 B4+D#5+B5/B4+D#5+B5 B4+D#5+B5/B4+D#5+B5 A#4+C#5+A#5/G#4+B4+G#5|G4+A#4+G5/E5+G5+E6 E5+G5+E6/E5+G5+E6 E5+G5+E6/E5+G5+E6 D#5+G5+D#6/C#5+G5+C#6|B4+G#5+B5/B4+D#5+B5 B4+D#5+B5/B4+D#5+B5 B4+D#5+B5/B4+D#5+B5 A#4+C#5+A#5/G#4+B4+G#5|G4+A#4+G5/E5+G5+E6 E5+G5+E6/E5+G5+E6 E5+G5+E6/E5+G5+E6 D#5+G5+D#6/C#5+G5+C#6|B4+G#5+B5/G#5+B5 G#5+B5/B5+D#6 -/G#5+C#6 G#5+C#6/C#6+E6|-/G#5+B5 G#5+B5/B5+D#6 -/G5+A#5 G5+A#5/A#5+D#6|-/D#5+B5 D#5+B5/G#5+D#6 -/C#5+A5 C#5+A5/E5+C#6|-/B4+G#5 B4+G#5/D#5+B5 -/A#4+G5 A#4+G5/C#5+A#5',
    comp:'-:16',bass:'G#2/G#3 G#3/G#3 G#3/G#3 A#3/B3|D#3+C#4/C#4+D#4 C#4+D#4/C#4+D#4 C#4+D#4/C#4+D#4 B3+D#4/A#3+D#4|G#2+G#3/G#3 G#3/G#3 G#3/G#3 A#3/B3|D#3+C#4/C#4+D#4 C#4+D#4/C#4+D#4 C#4+D#4/C#4+D#4 B3+D#4/A#3+D#4|G#2/G#3+B3 G#3+B3/B3+D#4 C#3/G#3+C#4 G#3+C#4/C#4+E4|D#3/G#3+B3 G#3+B3/B3+D#4 D#3/G3+A#3 G3+A#3/A#3+D#4|G#1+G#2/G#2+D#3 G#2+D#3/G#2+D#3 G#2+D#3/G#2+D#3 A#2+D#3/B2+D#3|D#2+C#3+D#3/D#3+C#4 D#3+C#4/D#3+C#4 D#3+C#4/D#3+C#4 D#3+B3/D#3+A#3|G#1+G#2/G#2+D#3 G#2+D#3/G#2+D#3 G#2+D#3/G#2+D#3 A#2+D#3/B2+D#3|D#2+C#3+D#3/D#3+C#4 D#3+C#4/D#3+C#4 D#3+C#4/D#3+C#4 D#3+B3/D#3+A#3|G#2+G#3/B3+D#4 B3+D#4/G#3+B3 C#3/C#4+E4 C#4+E4/G#3+C#4|D#3/B3+D#4 B3+D#4/G#3+B3 C#3/A#3+D#4 A#3+D#4/G3+A#3|B2/D#4+G#4 D#4+G#4/B3+D#4 C#3/E4+A4 E4+A4/C#4+E4|D#3/D#4+G#4 D#4+G#4/B3+D#4 D#3/C#4+G4 C#4+G4/A#3+C#4'},
   F:{lead:'B4+G#5:4 -:8 B4:3 G#4:1|G4:4 C#4+G4+D#5:4 C#4+G4+D#5:4 C#4+G4+D#5:4|D#5:12 B5:3 G#5:1|G5:4 C#5+G5+D#6:4 C#5+G5+D#6:4 C#5+G5+D#6:4|D#6:8 D#6:8|D#6:8 D#6:8|B3/G#4/D#4/G#4|C4/F#4/D#4/F#4',
    comp:'-:16',bass:'G#2/G#3/D#3/G#3|G#2/A#3/D#3/A#3|G#2/G#3/D#3/G#3|G#2/A#3/D#3/A#3|G#2/G#3/D#3/G#3 G#2/A#3/D#3/A#3|G#2/G#3/D#3/G#3 G#2/A#3/D#3/A#3|G#2/G#3/D#3/G#3|G#2/F#3/D#3/F#3'}}},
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
 return id=>done[id]??=(()=>{const q=SONGS[id],ev=[],bars=[],BAR=q.bar||16,B=q.beats||4,BEAT=BAR/B;
  /* 一小節拆成一個一個音 */
  const bar=s=>{const a=s.split(' ');let t=0;return(a.every(g=>g.includes('/'))?a.flatMap(g=>Array(B/a.length).fill(g)):a).flatMap(g=>{const w=g.includes('/')?g.split('/'):null,[n,d]=g.split(':');return(w||[n]).map(n=>{const o={n,at:t,dur:w?BEAT/w.length:+d};t+=o.dur;return o})})};
  /* 搖擺：每一拍（或半拍）中間的那格往後延一點 */
  const lean=s=>{const m=s%q.every,h=q.every/2;return s-m+(m<h?m*(1+q.swing/h):h+q.swing+(m-h)*(1-q.swing/h))};
  let n=0;const add=(part,v,m,s,dur,g)=>ev.push({part,v,m,f:v?440*2**((m-69)/12):0,s,len:dur,at:lean(s),dur:lean(s+dur)-lean(s),g:g*(s%BAR===0?1:s%BEAT===0?.93:.85)});
  for(const[name,o={}]of q.form){const p=q.parts[name],lead=p.lead.split('|'),ch=p.chords?p.chords.split('|'):lead.map(()=>''),off=o.off||[],line=(s,b)=>{const a=s.split('|');return a[b%a.length]},raw=n=>/^[A-G]/.test(n)&&n.split('+').map(midi),many=x=>q.even?x.length**-.5:1;
   ch.forEach((c,b)=>{const t0=n*BAR,cs=c.split(' ').filter(k=>k).map(k=>q.chords[k].split(' ').map(midi)),half=BAR/cs.length,on=s=>cs[s/half|0],cut=a=>Math.min(a.dur,half-a.at%half);
    if(!off.includes('lead'))for(const a of bar(lead[b]))if(a.n!=='-'){const x=raw(a.n);for(const m of x)add('lead',o.lead||q.voices.lead,m,t0+a.at,a.dur,many(x))}
    if(!off.includes('bass'))for(const a of bar(line(p.bass,b)))if(a.n!=='-'){const x=raw(a.n);if(x){for(const m of x)add('bass',q.voices.bass,m,t0+a.at,a.dur,many(x));continue}const r=on(a.at)[0];add('bass',q.voices.bass,a.n==='R'?r:r+7>50?r-5:r+7,t0+a.at,cut(a),a.n==='R'?1:.85)}
    if(!off.includes('comp'))for(const a of bar(line(p.comp,b)))if(a.n!=='-')for(const m of raw(a.n)||(a.n==='all'?on(a.at).slice(1,4):[on(a.at)[1+ +a.n]]))add('comp',q.voices.comp,m,t0+a.at,raw(a.n)?a.dur:cut(a),a.n==='all'?.7:1);
    if(q.voices.pad&&!off.includes('pad'))cs.forEach((c,i)=>{for(const m of c.slice(1,4))add('pad',q.voices.pad,m,t0+i*half,half,1)});
    if(p.beat)[...p.beat].forEach((x,i)=>{if(x!=='.')ev.push({part:'beat',v:'',hit:x,s:t0+i,len:1,at:lean(t0+i),dur:1,g:(q.hit||1)*(i%(B===3?BAR:BAR/2)===0?1:i%BEAT===0?.85:.65)})});
    bars.push({name,chords:cs,lead:lead[b],bass:line(p.bass,b),comp:line(p.comp,b),beat:p.beat});n++})}
  ev.sort((a,b)=>a.at-b.at);return{id,ev,bars,bar:BAR,len:n*BAR,step:60*B/BAR/q.bpm}})()})();
