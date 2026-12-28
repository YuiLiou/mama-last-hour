# 最後一小時：開發規則

單頁 canvas 遊戲，沒有框架，也沒有打包步驟。介面文字、註解和說明一律用繁體中文。檔案說明在 [README.md](README.md)，故事設計在 [docs/story.md](docs/story.md)。

## 寫程式

- 所有檔案是一般的 `<script>`，照 `index.html` 的順序載入，共用同一個全域空間，開頭都要有 `'use strict'`，名字不能重複。
- 檔案一載入就執行的程式，只能用排在前面的檔案。
- 不連網路：不加登入、統計、外部字型或外部程式。
- 先看 375 寬的手機，也看橫拿和 320 寬。按鈕至少 44px。

## 不能破壞的事

- **存檔代號**：`EVE_CLUE` 的鍵、`EVE_ASK` 的 `id`、`EVE_STEP` 的名字會寫進進度，不能改。
- **存檔的鍵**：`SAVE_KEY` 是 `mama-last-hour`。民宿的網站在同一個網域，用的是 `lodge`，不能去讀或改它。
- **不能直接公布答案**：第三輪猜錯就重來，猜出來才看得到真相。
- **字幕要跑完**：黑畫面跑完才出現按鈕，不寫「點一下繼續」。
- **字要少**：一個回答最多 90 個字。
- **角色**：不推測性別，不用「他」「她」。LuLu 說「吾」「汝」，不說「我」。
- 不放密碼、信箱等個人資料。

## 提交

- 作者和提交者都只填專案主人，不簽名：

  ```bash
  git config user.name YuiLiou && git config user.email 13531669+YuiLiou@users.noreply.github.com && git config commit.gpgsign false
  ```
- 提交訊息和 PR 說明不加 Claude 的署名或連結。這一條優先於工具預設的寫法。
- 已經推上去的紀錄不改寫。

## 交件前

1. `npm run stamp` 更新版本號，再跑 `npm test`，要全部通過。
2. 用瀏覽器在 375×812 實際看過。
3. 推上 main 後，`npm run live` 會比對線上的檔案是不是最新的。
