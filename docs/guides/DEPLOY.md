# 上架手冊 — 盧恩符石占卜網站

> **新站 `https://rune2.corewise.me/` 請改看 [`CI_DEPLOY.md`](CI_DEPLOY.md)**：GitHub Actions 會用 `/` 根路徑和 Pages build variables 產生正確網域資料，不要照本手冊手動替換來源檔 URL。
> 本手冊其餘步驟保留給既有 `https://corewise.me/rune/` 部署。
> 預計完成時間：1–2 小時（不含等 DNS 生效）

---

## 一、你需要的帳號

| 帳號 | 用途 | 備註 |
|---|---|---|
| GitHub | 程式碼倉庫 | 已有：`D:/HAN/web/rune-divination` |
| Cloudflare | 部署 + DNS | 免費方案即可 |
| 域名商 | 購買域名 | 推薦在 Cloudflare 直接購買，省去設定步驟 |
| Ko-fi | 贊助收款 | 已設定：`ko-fi.com/corewise` |

---

## 二、上架前必做（四件事）

### 2-1. 準備素材（請交給設計）

專案目前使用下列素材：

| 檔名 | 規格 | 用途 |
|---|---|---|
| `transparent-symbol/bindrune-gold-512x512.png` | 512×512 px | 瀏覽器 favicon |
| `apple-touch-icon.png` | **180×180 px** | iPhone 加入主畫面 |
| `og-image-square-1200x1200.jpg` | **1200×1200 px，JPEG** | LINE / FB / Discord 分享預覽圖（`og:image`） |

> `kofi-btn.png` 已在 `assets/icons/`，不需要重新提供。

---

### 2-2. 確定域名，更新所有 URL

域名確定後，在專案根目錄執行以下指令（把 `你的域名` 換掉）：

```bash
# 1. 更新 index.html（canonical、og:url、og:image）
#    Windows PowerShell：
(Get-Content index.html) -replace 'yourdomain.com', '你的域名.com' | Set-Content index.html

# 2. 重新生成 24 個符石頁（canonical URL）
node scripts/generate-rune-pages.mjs https://你的域名.com

# 3. 重新生成 sitemap.xml
node scripts/generate-sitemap.mjs https://你的域名.com

# 4. 更新 robots.txt
#    用文字編輯器開啟 robots.txt，把 yourdomain.com 換成真實域名
```

執行後確認：
```bash
grep -r "yourdomain.com" index.html sitemap.xml robots.txt
# 應該要完全沒有輸出
```

---

### 2-3. Commit 更新後的檔案

```bash
git add index.html sitemap.xml robots.txt runes/ assets/icons/
git commit -m "chore: 上線前替換真實域名 + 加入 favicon / og-image"
git push origin main
```

---

### 2-4. 推送到 GitHub

確認 GitHub remote 已設定：
```bash
git remote -v
# 若沒有，新增：
git remote add origin https://github.com/你的帳號/rune-divination.git
git push -u origin main
```

---

## 三、Cloudflare Pages 部署步驟

### 3-1. 建立專案

1. 登入 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. 左側選單 → **Workers & Pages** → **Pages**
3. 點 **Connect to Git** → 選 GitHub → 授權
4. 選 `rune-divination` 倉庫 → 點 **Begin Setup**

### 3-2. 建置設定

| 欄位 | 填入 |
|---|---|
| Project name | `rune-divination`（或自訂） |
| Production branch | `main` |
| Framework preset | **None**（靜態網站，不需建置） |
| Build command | （**留空**） |
| Build output directory | `/`（根目錄） |

點 **Save and Deploy** → 等約 1 分鐘

### 3-3. 確認部署成功

部署完成後會得到一個預覽網址，格式類似：
```
https://rune-divination-abc.pages.dev
```

打開確認：
- [ ] 首頁正常顯示
- [ ] 點「開始占卜」可以跑完流程
- [ ] `/runes/fehu` 可以打開（clean URL，不需加 .html）
- [ ] `/sitemap.xml` 可以打開

---

## 四、綁定自訂域名

### 4-1. 在 Cloudflare Pages 加域名

1. 進入剛建立的 Pages 專案
2. **Custom domains** → **Set up a custom domain**
3. 輸入你的域名（例如 `rune.corewise.app`）
4. 點 **Continue**

### 4-2. 若域名在 Cloudflare 購買

DNS 會自動設定，直接 → **Activate domain**

### 4-3. 若域名在其他商購買

依指示在域名商後台新增 CNAME 記錄：
```
類型：CNAME
名稱：@ 或 www
目標：rune-divination-abc.pages.dev
```

> DNS 生效需 5 分鐘 ～ 48 小時，通常 30 分鐘內就好。

### 4-4. HTTPS 自動啟用

Cloudflare 會自動配發 SSL 憑證，不需要額外設定。

---

## 五、上線後 Checklist

部署完成後，逐項確認：

### 功能測試
- [ ] 首頁開啟正常（桌面 + 手機）
- [ ] 開始占卜 → 洗牌動畫 → 翻牌 → AI 解讀 完整流程
- [ ] 再次占卜、分享結果 按鈕正常
- [ ] 占卜紀錄可以看
- [ ] 符石圖鑑可以打開
- [ ] 每日 3 次限制有效（第 4 次出現「今日次數已用完」）
- [ ] Ko-fi 贊助按鈕可以點（footer）

### SEO 確認
- [ ] `https://你的域名/sitemap.xml` 可以打開
- [ ] `https://你的域名/robots.txt` 可以打開
- [ ] `https://你的域名/runes/fehu` 可以打開（clean URL）
- [ ] 用 [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) 測試 OG 預覽圖
- [ ] 用 [Twitter Card Validator](https://cards-dev.twitter.com/validator) 測試

### 提交 Google Search Console
1. 開啟 [Google Search Console](https://search.google.com/search-console)
2. 新增網站 → 輸入你的域名
3. 驗證方式選 **DNS 驗證**（Cloudflare 後台加 TXT 記錄）
4. 驗證後 → **Sitemap** → 提交 `https://你的域名/sitemap.xml`

---

## 六、常見問題

**Q：`/runes/fehu` 打開 404？**
A：確認 `_redirects` 檔案在根目錄且已部署。內容應為：
```
/runes/:slug  /runes/:slug.html  200
```

**Q：favicon 沒出現？**
A：確認 `assets/icons/transparent-symbol/bindrune-gold-512x512.png` 存在，且已 commit + push。

**Q：分享 LINE 沒有預覽圖？**
A：確認 `assets/og-image/og-image-square-1200x1200.jpg`（1200×1200px，JPEG）已上傳，且 `og:image` 指向 `https://corewise.me/rune/assets/og-image/og-image-square-1200x1200.jpg`。LINE 可能快取舊預覽；部署後可用 LINE Page Poker 重新抓取。

**Q：AI 解讀沒有回應？**
A：目前 AI API 需要後端 proxy。若尚未架設後端，會自動切換到備用解讀，不影響基本功能。

**Q：Ko-fi 贊助頁面？**
A：已設定 `ko-fi.com/corewise`，直接可用。

---

## 七、後續維護

| 情境 | 動作 |
|---|---|
| 修改任何檔案 | `git push origin main` → Cloudflare 自動重新部署（約 1 分鐘） |
| 更新 AI API | 修改 `js/app-main.js` 第 48 行附近的 `apiUrl` |
| 調整每日次數上限 | 修改 `js/app-main.js` 第 47 行 `dailyLimit: 3` |
| 新增語言 | 在 `js/data/i18n.js` 加一個 key，重跑 `generate-rune-pages.mjs` |
| 更新符石內容 | 修改 `js/data/runes-extended.js`，重跑 `node scripts/generate-rune-pages.mjs` |

---

**聯絡 han（pig3629@gmail.com）如有疑問。**
