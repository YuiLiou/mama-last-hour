/* 音樂：檢查曲譜，再用假的 AudioContext 看開頭會不會換到對的曲子 */
'use strict';
const load = require('./game'); let n = 0, bad = 0;
const t = (name, got, want = true) => { n++; if (got !== want) { bad++; console.log('✗', name, got, '!=', want); } };

/* ── 曲譜 ── */
const songs = JSON.parse(load().run('JSON.stringify(Object.keys(SONGS).map(id=>({every:SONGS[id].every,beats:SONGS[id].beats||4,old:!!SONGS[id].old,...songScore(id)})))'));
const pc = m => m % 12;
const RANGE = { lead: [67, 86], comp: [54, 72], pad: [55, 72], bass: [40, 55] }; /* 各聲部的合理音域（MIDI 編號，60 是中央 C） */
const OLD = { lead: [59, 76], comp: [49, 72], bass: [29, 56] }; /* 照原譜的古典曲 */
const NEW = { danse: { lead: [62, 90], comp: [50, 66], bass: [38, 45] }, presto: { lead: [43, 89], comp: [55, 57], bass: [31, 73] } }; /* 各首自己的音域：第三樂章右手從很低一路跑到很高 */
/* a/b/c 是把一拍平均分；整小節都這樣寫時，一組或兩組會重複到滿 */
const full = (s, q) => { const a = s.split(' '), beat = q.bar / q.beats, cut = g => g.includes('/'); return a.every(cut) ? q.beats % a.length === 0 : a.reduce((n, g) => n + (cut(g) ? beat : +g.split(':')[1]), 0) === q.bar; };
t('開頭、第一輪、第二輪、第三輪各一首', songs.map(q => q.id).sort().join(), 'danse,night,open,presto');
for (const q of songs) {
  t(q.id + ' 至少 16 小節', q.bars.length >= 16); t(q.id + ' 長度', q.len, q.bars.length * q.bar);
  q.bars.forEach((b, i) => { for (const k of ['lead', 'bass', 'comp']) t(`${q.id} 第 ${i + 1} 小節的 ${k} 剛好一小節`, full(b[k], q)); if (b.beat !== undefined) t(`${q.id} 第 ${i + 1} 小節的節奏剛好一小節`, b.beat.length, q.bar); });
  t(q.id + ' 照時間排好，從第一拍開始', q.ev.every((e, i) => !i || e.at >= q.ev[i - 1].at) && q.ev[0].at, 0);
  t(q.id + ' 沒有音超過結尾', q.ev.every(e => (!e.v || e.at + e.dur <= q.len + 1e-9) && e.at < q.len && e.dur > 0));
  const tones = q.ev.filter(e => e.v);
  for (const e of tones) { const [lo, hi] = (NEW[q.id] || (q.old ? OLD : RANGE))[e.part]; if (e.m < lo || e.m > hi) t(`${q.id} ${e.part} 第 ${e.s} 格的音域`, e.m); }
  if (q.old) continue; /* 下面是自己寫的曲子才要檢查的：古典曲照原譜，不改 */
  /* 主旋律一拍以上的長音要在和弦裡；同時響半拍以上的兩個音，不能只差半音或小九度 */
  for (const e of tones.filter(e => e.part === 'lead' && e.len >= 4)) { const b = q.bars[e.s / 16 | 0], c = b.chords[(e.s % 16) / (16 / b.chords.length) | 0]; t(`${q.id} 第 ${(e.s / 16 | 0) + 1} 小節的長音 ${e.m} 在和弦裡`, c.some(m => pc(m) === pc(e.m))); }
  for (const a of tones) for (const b of tones) if (b.m > a.m && (b.m - a.m) % 12 === 1 && b.m - a.m < 14) { const over = Math.min(a.s + a.len, b.s + b.len) - Math.max(a.s, b.s); if (over >= 2) t(`${q.id} 第 ${a.s} 格 ${a.part} ${a.m} 和 ${b.part} ${b.m} 打架`, over); }
  for (const k of ['lead', 'bass']) { const a = tones.filter(e => e.part === k); t(`${q.id} ${k} 一次一個音`, a.every((e, i) => !i || a[i - 1].at + a[i - 1].dur <= e.at + 1e-9)); }
}

/* ── 月光 ── 照貝多芬的原譜，不能改錯音 */
{ const q = songs.find(q => q.id === 'open'), N = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], at = (part, b) => q.ev.filter(e => e.part === part && e.s >= (b - 1) * 48 && e.s < b * 48).map(e => N[e.m % 12] + (e.m / 12 - 1 | 0)).join(' ');
  t('原譜第 1～23 小節', q.bars.length, 23); t('每小節 12 個三連音', q.bars.every((b, i) => at('comp', i + 1).split(' ').length === 12));
  t('開頭的三連音', at('comp', 1), Array(4).fill('G#3 C#4 E4').join(' ')); t('前四小節沒有主旋律', [1, 2, 3, 4].map(b => at('lead', b)).join(''), ''); t('主旋律第一句', [5, 6, 7, 8, 9].map(b => at('lead', b)).join('|'), 'G#4 G#4|G#4 G#4 G#4|G#4 A4|G#4 F#4 B4|E4');
  t('低音往下走', [1, 2, 3, 4].map(b => at('bass', b)).join('|'), 'C#2 C#3|B1 B2|A1 A2 F#1 F#2|G#1 G#2 G#1 G#2'); t('秒針一秒一聲', q.ev.filter(e => e.hit).every((e, i) => Math.abs(e.at * q.step - i) < 1e-9)); }

/* ── 骷髏之舞 ── 主題照聖桑原曲 */
{ const q = songs.find(q => q.id === 'danse'), N = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], at = (part, b) => q.ev.filter(e => e.part === part && e.s >= (b - 1) * 12 && e.s < b * 12).map(e => N[e.m % 12] + (e.m / 12 - 1 | 0)).join(' '), lines = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => at('lead', from + i)).join('|');
  t('先敲 12 下，一秒一下', q.ev.filter(e => e.part === 'lead' && e.s < 144).every((e, i) => N[e.m % 12] === 'D' && Math.abs(e.at * q.step - i) < 1e-9) && lines(1, 12).split('|').length === 12); t('接著是小提琴的 A 和降 E', at('lead', 13), 'A4 Eb5'); t('第一段旋律', lines(21, 23), 'Bb4 D5 Bb4 D5 A4|Bb4 D5 Bb4 D5 Bb4|A4 G4 D5 Bb4 D5 A4'); t('第二段旋律往下走', lines(38, 43), 'G4 G4|F4 F4|E4 E4|Eb4 Eb4|D4 E4 G4|F#4 E4 D4');
  t('秒針也是一秒一聲', q.ev.filter(e => e.hit === 'w').every((e, i) => Math.abs(e.at * q.step - i) < 1e-9)); t('木琴、小提琴都有輪到', ['bell', 'fiddle', 'flute', 'bones'].every(v => q.ev.some(e => e.v === v))); }

/* ── 第三樂章 ── 照貝多芬的原譜 */
{ const q = songs.find(q => q.id === 'presto'), N = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], at = (part, b) => q.ev.filter(e => e.part === part && e.s >= (b - 1) * 16 && e.s < b * 16).map(e => N[e.m % 12] + (e.m / 12 - 1 | 0)).join(' ');
  t('原譜第 1～64 小節', q.bars.length, 64); t('一路往上衝的琶音', at('lead', 1), 'G#2 C#3 E3 G#3 C#3 E3 G#3 C#4 E3 G#3 C#4 E4 G#3 C#4 E4'); t('衝到頂端敲兩下和弦', q.ev.filter(e => e.part === 'lead' && e.s === 28 || e.part === 'lead' && e.s === 30).length, 8); t('左手', at('bass', 1), Array(4).fill('C#2 G#2').join(' ')); t('第二主題', at('lead', 21) + '|' + at('lead', 22), 'B4 D#5 B4 G#4|G#4 G4 G4 D#5 G4'); t('最後一小節接回第一小節', at('bass', 64), Array(4).fill('G#2 F#3 D#3 F#3').join(' '));
  const loud = {}; for (const e of q.ev) loud[e.s + e.part] = (loud[e.s + e.part] || 0) + e.g * e.g; t('同時按很多音也不會突然變大聲', Math.max(...Object.values(loud)) <= 1.0001); }

/* ── 音效 ── 叮咚聲是大三和弦，移調之後每個音都要在那首曲子的調裡 */
{ const KEY = { open: [1, 3, 4, 6, 8, 9, 11], presto: [1, 3, 4, 6, 8, 9, 11], danse: [7, 9, 10, 0, 2, 3, 5], night: [5, 7, 9, 10, 0, 2, 4] }, tune = JSON.parse(load().run('JSON.stringify(Object.fromEntries(Object.keys(SONGS).map(k=>[k,SONGS[k].tune||0])))'));
  for (const k in KEY) t(`音效跟 ${k} 同調`, [69, 72, 77].every(m => KEY[k].includes((m + tune[k]) % 12))); t('第三輪放慢了，一秒不超過 7 個十六分音符', 1 / songs.find(q => q.id === 'presto').step < 7); }

/* ── 換曲 ── 假的 AudioContext，時間自己推 */
(async () => {
  const g = load({ phone: {} }), r = c => g.run(c), w = r('globalThis'), log = [], gone = [];
  class Param { constructor() { this.value = 0; } setValueAtTime() {} linearRampToValueAtTime() {} exponentialRampToValueAtTime() {} setTargetAtTime(v) { this.goal = v; } cancelScheduledValues() {} }
  class Node { constructor() { for (const k of ['gain', 'frequency', 'Q', 'delayTime']) this[k] = new Param; } connect(x) { this.to = x; } disconnect() { gone.push(this); } setPeriodicWave() {} start(at) { log.push({ at, f: this.frequency.value, beat: !!this.buffer }); } stop() {} }
  w.AudioContext = class { constructor() { this.state = 'suspended'; this.currentTime = 0; this.sampleRate = 44100; this.destination = new Node; } createGain() { return new Node; } createBiquadFilter() { return new Node; } createDelay() { return new Node; } createOscillator() { return new Node; } createBufferSource() { return new Node; } createBuffer(a, n) { const d = new Float32Array(n); return { getChannelData: () => d }; } createPeriodicWave() { return {}; } async resume() { this.state = 'running'; this.onstatechange?.(); } async suspend() { this.state = 'suspended'; } };
  w.setInterval = f => { w.beat = f; return 7; }; w.clearInterval = () => {}; w.setTimeout = f => { (w.later ??= []).push(f); return 8; };
  const id = () => r('MUSIC.state.deck.score.id'), poke = async () => { for (const f of g.events.pointerup) f({ target: {} }); await null; await null; };
  const session = {}; r('window').navigator = { audioSession: session };
  await poke(); t('iPhone 靜音時也有聲音', session.type, 'playback'); t('停在首頁沒有聲音', log.length + String(r('MUSIC.state.timer')), '0false');
  r('eveBegin(true)'); t('進場前就選好，不會先漏出調查那首', id(), 'open'); r('step(1)'); await poke(); t('按開始就放開頭那首', id() + r('MUSIC.state.timer'), 'opentrue');
  const q = songs.find(q => q.id === 'open'); t('從第一個音放起', log.length > 0 && log.every((o, i) => o.beat || Math.abs(o.f - q.ev[i].f) < .01)); t('一開始就有時鐘滴答聲', q.ev[0].part === 'beat' || q.ev.some(e => e.at === 0 && e.hit === 'w'));
  r("eveNow().step='env';step(1)"); t('拆信封時還是同一首', id(), 'open');
  const old = r('MUSIC.state.deck.rig.out'), many = log.length; r("eveNow().step='free';eveIntro=null;$('eveOpen').close?.();step(1)"); t('第一輪可以走動之後還是《月光》，不會重新開始', id() + (r('MUSIC.state.deck.rig.out') === old), 'opentrue'); r("eveNow().round=1;step(1)"); t('第二輪換成《骷髏之舞》', id(), 'danse'); t('舊的淡出，新的馬上接上', old.gain.goal === 0 && log.length > many);
  w.later.forEach(f => f()); t('淡出之後就拿掉，不會一直累積', gone.includes(old));
  const same = r('MUSIC.state.deck.rig'); r('step(20)'); t('同一首不會重新開始', r('MUSIC.state.deck.rig') === same);
  for (const [round, step, want] of [[2, 'wake', 'danse'], [2, 'env', 'danse'], [2, 'free', 'danse'], [2, 'table', 'danse'], [3, 'env', 'presto'], [3, 'free', 'presto'], [3, 'vote', 'presto'], [3, 'why', 'presto'], [3, 'miss', 'presto'], [3, 'end', 'night'], [3, 'truth', 'night'], [3, 'fin', 'night'], [0, 'open', 'open'], [0, 'dream', 'open'], [0, 'free', 'open'], [0, 'photo', 'open'], [0, 'back', 'open'], [1, 'wake', 'danse'], [1, 'free', 'danse'], [1, 'table', 'danse']]) t(`第 ${round + 1} 輪的 ${step} 放哪一首`, r(`eveSong({round:${round},step:'${step}'})`), want);
  r("eveNow().round=2;eveNow().step='env';step(1)"); t('第三輪真的換了', id(), 'danse'); r("eveNow().round=3;eveNow().step='free';$('eve').close();step(1)"); t('第四輪真的換了', id(), 'presto');
  console.log(bad ? `音樂 ${bad}/${n} 沒過` : `音樂 ${n} 項全過`); process.exitCode = bad ? 1 : 0;
})();
