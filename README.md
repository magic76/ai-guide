# AI Guide · MVP v1

面向完全不會寫程式的新手。用 Muse AI、GitHub 與 Cloudflare Pages，跟著六關做出個人化日曆。網站另含 koolo.app 案例、AI 新聞與電子報訂閱。

## 網站檔案

- `index.html` 首頁、可操作的迷你日曆與唯一實際產品案例 koolo.app
- `app-development.html` 六關實戰課、進度保存與互動 Prompt 產生器
- `news.html` 以 `data/news.json` 顯示新聞並依分類篩選
- `assets/` 共用樣式與導覽、複製、訂閱互動
- `functions/api/subscribe.js` Cloudflare Pages Function，提供 `POST /api/subscribe`

## Cloudflare Pages 與電子報

將 GitHub 專案連到 Cloudflare Pages。這是純 HTML 網站，不需要建置指令，輸出目錄設為專案根目錄 `.`。Pages Functions 會從 `functions/` 目錄讀取。

### D1

建立 D1 資料庫，在 Pages 專案的 Settings → Functions → D1 database bindings 綁定變數名稱 `DB`。套用資料表：

```sql
CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  created_at TEXT NOT NULL
);
```

正式環境與 Preview 環境都要設定 binding。未設定 D1 時，訂閱端點會回覆服務尚未設定，不會假裝成功。

### Resend

若要寄歡迎信，在 Resend 加入並驗證寄件網域，設定 DNS 記錄後，在 Cloudflare Pages 專案的 Variables and Secrets 加入：

- `RESEND_API_KEY`：Resend API key，設為加密 secret
- `RESEND_FROM`：已驗證網域的寄件地址，例如 `AI Guide <hello@updates.example.com>`

正式與 Preview 環境需各自設定。沒設定 Resend 時，訂閱仍會存入 D1，只是不寄歡迎信。

## GitHub Pages

專案保留 `.github/workflows/pages.yml` 以延續現有 GitHub Pages 部署。GitHub Pages 只提供靜態檔案，不會執行 `functions/api/subscribe.js`。在 GitHub Pages 預覽提交訂閱時，頁面會明確提示資料沒有送出。要啟用訂閱，請將同一個 repo 連到 Cloudflare Pages。

## 更新新聞

在 `data/news.json` 依照既有欄位加入新聞物件，再推送到 GitHub。新聞頁會讀取 JSON，載入失敗時顯示內建的備援項目。
