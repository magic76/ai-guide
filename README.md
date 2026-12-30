# AI Guide (MVP v1)

零基礎 AI 開發實戰學習網站（首頁 + 《個人化日曆》6 關實戰教學 + AI 新聞 + 電子報訂閱）。

## 檔案結構

```text
.
├── index.html                  # 首頁（Hero + 互動個人化日曆預覽 + koolo.app 實作案例 + 訂閱框）
├── app-development.html        # 主打教學：用 Muse AI + GitHub + Cloudflare 從 0 做出個人化日曆（全 6 關）
├── news.html                   # AI 新聞頁（讀取 data/news.json，含分類篩選與訂閱框）
├── assets/
│   ├── styles.css              # 共用樣式與字體設定
│   └── app.js                  # 共用互動（導覽列、複製、Toast、電子報送出）
├── data/
│   └── news.json               # AI 新聞資料來源（更新這份 JSON 即可發布新文章）
└── functions/
    └── api/
        └── subscribe.js        # Cloudflare Pages Function（POST /api/subscribe）
```

## 部署方式

### 方案 A：Cloudflare Pages（推薦，支援 `/api/subscribe`）
1. 將本資料夾所有檔案推上 GitHub Repository（例如 `ai-guide`）。
2. 登入 Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
3. 選擇該 Repository，**Build command** 留空，**Build output directory** 填 `.`（或留空），按下部署。
4. （選用）啟用電子報儲存與寄信：
   - **D1 資料庫**：建立一個 D1 資料庫並綁定變數名稱 `DB`，建立資料表：
     ```sql
     CREATE TABLE IF NOT EXISTS subscribers (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       email TEXT UNIQUE NOT NULL,
       created_at TEXT NOT NULL
     );
     ```
   - **Resend 寄信**：在 Cloudflare Pages 環境變數設定 `RESEND_API_KEY` 與 `RESEND_FROM`（例如 `AI Guide <hello@yourdomain.com>`）。

### 方案 B：GitHub Pages（純靜態）
直接推上 GitHub 並開啟 Pages 即可瀏覽 `index.html`、`app-development.html`、`news.html`。若尚未接 Cloudflare Pages Function，表單送出時會自動顯示提醒並引導設定訂閱端點。

## 更新 AI 新聞
直接編輯 `data/news.json`，依照現有格式新增物件並 push 到 GitHub 即可自動更新。
