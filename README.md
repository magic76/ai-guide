# AI Guide · MVP v1

面向完全不會寫程式的新手。用 Muse AI、GitHub 與 Cloudflare，跟著六關做出個人化日曆。網站另含 koolo.app 案例、AI 新聞與電子報名單。

## 網站檔案

- `index.html` 首頁、可操作的迷你日曆與唯一實際產品案例 koolo.app
- `app-development.html` 六關實戰課、進度保存、互動 Prompt 產生器與 Cloudflare 三件套說明
- `news.html` 以 `data/news.json` 顯示新聞並依分類篩選
- `assets/` 共用樣式與導覽、複製、訂閱互動
- `functions/api/subscribe.js` Cloudflare Pages Function，提供 `POST /api/subscribe`
- `migrations/0001_subscribers.sql` 電子報名單的 D1 資料表

## Cloudflare：網站、資料庫、API

這個小網站可以用 Cloudflare 同時處理三件事：

1. **Pages（網站基礎設施）**：託管網頁、連網域，並在 GitHub 更新後自動部署。
2. **D1（資料庫）**：保存訂閱者 Email，讓資料不是只留在使用者手機裡。
3. **Pages Functions（API）**：提供 `/api/subscribe`，接收表單、檢查 Email，再寫入 D1。

訂閱表單已連到 D1。正式和 Preview 環境都使用 Cloudflare D1 binding `DB`。資料表定義在 `migrations/0001_subscribers.sql`。

## 電子報設定狀態

- Email 名單可透過 `POST /api/subscribe` 寫入 D1；重複提交不會產生重複資料。
- 若要寄出訂閱歡迎信，在 Cloudflare Pages 的 Variables and Secrets 設定 `RESEND_API_KEY`（加密 secret）和 `RESEND_FROM`（Resend 已驗證的寄件地址）。
- 目前 Function 支援寄歡迎信；每週新聞的編輯、排程與大量寄送流程還需要另外接上寄信工作流。沒有 Resend 設定時，Email 仍會存入 D1。

## 部署方式

Cloudflare Pages 專案 `ai-guide` 已連接 `magic76/ai-guide` 的 `main` 分支，網域為 `ai.koolo.app`。這是純 HTML 網站，建置指令留空、輸出目錄為 `.`。Pages Functions 從 `functions/` 目錄讀取。

本專案也保留 `.github/workflows/pages.yml` 供 GitHub Pages 靜態預覽使用。GitHub Pages 不會執行 Pages Functions，所以在那裡送出訂閱只會明確提示尚未連上 API。

## 更新 AI 新聞

編輯 `data/news.json`，依照既有格式加入新聞物件並推送到 GitHub。新聞頁會讀取 JSON，載入失敗時顯示內建備援內容。
