/* 檔案有沒有接好：清單和資料夾一致、元素都存在、名字不重複、不連網路、沒有私人資料 */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let n = 0, bad = 0; const t = (name, got, want = true) => { n++; if (got !== want) { bad++; console.log('✗', name, got, '!=', want); } };
const html = read('index.html'), listed = require('./game').scripts(html), walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]), files = walk('js'), code = Object.fromEntries(files.map(f => [f, read(f)])), all = Object.values(code).join('\n');
t('每個 js 都有載入', files.filter(f => !listed.includes(f)).join(), ''); t('載入的都存在', listed.filter(f => !files.includes(f)).join(), '');
t('開頭都有 use strict', files.filter(f => !code[f].startsWith("'use strict';")).join(), '');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]); t('id 不重複', ids.length, new Set(ids).size);
t('用到的元素都在 index.html', [...new Set([...all.matchAll(/\$\('([A-Za-z]+)'\)/g)].map(m => m[1]))].filter(id => !ids.includes(id)).join(), '');
/* 所有檔案共用同一個全域空間，同名的函式會默默蓋掉前一個 */
const names = [...all.matchAll(/^(?:async )?(?:function|const|let) ([A-Za-z_$][\w$]*)/gm)].map(m => m[1]); t('名字不重複', names.filter((k, i) => names.indexOf(k) !== i).join(), '');
/* 只放行一行 Cloudflare 網站統計，其他外部連線都不行 */
const own = html.replace(/<script type="module" src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js" data-cf-beacon='\{"token": "\w+"\}'><\/script>/, '');
t('不連網路', /\bfetch\(|XMLHttpRequest|EventSource|WebSocket|sendBeacon|https?:\/\//.test(all + own), false); t('沒有外部檔案', [...own.matchAll(/(?:src|href)="([^"]+)"/g)].some(m => /^(https?:)?\/\//.test(m[1])), false);
t('不用 innerHTML', /innerHTML|insertAdjacentHTML/.test(all), false);
t('圖片都在', ['', 'face/'].flatMap(d => ['kucha', 'mama', 'gage', 'alu', 'zirou', 'ange', 'huajiang', 'lulu', 'guagua', 'jincheng', 'afu'].map(r => `images/pixel/${d}${r}.png`)).filter(f => !fs.existsSync(path.join(ROOT, f))).join(), '');
/* 版本號要嘛都沒有，要嘛都是最新的（npm run stamp） */
const crypto = require('crypto'), stamps = [...html.matchAll(/(?:src|href)="((?:js|css)\/[^"?]+|unstick\.js)(?:\?v=([^"]*))?"/g)]; t('版本號是最新的，改完要跑 npm run stamp', stamps.filter(m => m[2] !== crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, m[1]))).digest('hex').slice(0, 8)).map(m => m[1]).join(), '');
console.log(bad ? `檔案 ${bad}/${n} 沒過` : `檔案 ${n} 項全過`); process.exitCode = bad ? 1 : 0;
