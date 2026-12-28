/* 不開瀏覽器就把整個遊戲跑起來：假的網頁元素、固定的時間和亂數，同樣的操作每次結果都一樣。
     const g = require('./game')();          載入 index.html 列出的全部檔案
     g.run('eveBegin(true); step(60)')       在遊戲裡執行程式，可以直接用遊戲的變數和函式
   step(幾格, 要不要畫) 每格 1/30 秒。phone 是這支手機的 localStorage，傳同一個進去就像重新整理網頁。連網路的功能（fetch 那些）故意沒有給，用到就會壞 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..');
const scripts = html => [...html.matchAll(/<script src="(js\/[^"?]+)[^"]*"/g)].map(m => m[1]);

module.exports = function load({ width = 375, height = 812, phone = {} } = {}) {
  const ids = {}, events = {};
  const pen = () => new Proxy({}, {
    get: (o, k) => k in o ? o[k] : k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'createImageData' ? (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }) : () => {},
    set: (o, k, v) => { o[k] = v; return true; }
  });
  class El {
    constructor(tag = 'div') { Object.assign(this, { tagName: tag.toUpperCase(), children: [], attrs: {}, textContent: '', className: '', hidden: false, open: false, offsetWidth: 60, scrollTop: 0, style: {} }); this.classList = { add() {}, remove() {}, toggle() {} }; }
    get firstElementChild() { return this.children[0] ??= new El(); }
    append(...c) { this.children.push(...c); } replaceChildren(...c) { this.children = c; }
    setAttribute(k, v) { this.attrs[k] = v; } addEventListener() {}
    querySelector() { return this.kid ??= new El('canvas'); } querySelectorAll() { return []; }
    toDataURL() { return 'data:,'; } getContext() { return this.pen ??= pen(); } getBoundingClientRect() { return { left: 0, top: 0, right: width, bottom: height, width, height }; }
    showModal() { this.open = true; } close() { this.open = false; } focus() {} blur() {}
  }
  const document = { hidden: false, activeElement: null, getElementById: id => ids[id] ??= new El(), createElement: t => new El(t),
    querySelectorAll: () => [], querySelector: q => q === 'dialog[open]' ? Object.values(ids).find(e => e.open) || null : null, addEventListener() {} };
  const ctx = vm.createContext({ document, console, Image: class extends El {}, localStorage: { getItem: k => phone[k] ?? null, setItem: (k, v) => { phone[k] = v; } }, matchMedia: () => ({ matches: false }),
    innerWidth: width, innerHeight: height, requestAnimationFrame() {}, setInterval() {}, setTimeout: () => 0, clearTimeout() {}, addEventListener: (k, f) => (events[k] ??= []).push(f) });
  ctx.window = ctx.top = ctx;
  for (const f of scripts(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'))) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  vm.runInContext(`for(const r in CAST)IMG[r]=FACE[r]=new Image;titleShow();function step(n=1,draw=true){for(let i=0;i<n;i++){update(1/30);if(draw)render()}}`, ctx);
  return { run: code => vm.runInContext(code, ctx), ids, events, phone };
};
module.exports.scripts = scripts;
