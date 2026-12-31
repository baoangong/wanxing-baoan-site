# 萬興保安宮｜GitHub Pages 官方網站

這是純 HTML / CSS / JavaScript 的靜態網站，適合部署到 GitHub Pages。內容透過 Pages CMS 編輯，儲存時會直接提交回 GitHub Repository。

## 功能
- 首頁、關於我們、祭祀神明、公告、活動照片、聯絡我們
- 大殿、二樓、三樓神明資料可由 CMS 維護
- 最新公告、活動公告、重要公告置頂
- 活動照片與神尊照片上傳
- RWD 手機、平板、桌機版
- Google 地圖、電話、Email
- 版權宣告
- 本機瀏覽次數示範（不是全站共同計數，詳見下方）

## 重要說明
GitHub Pages 僅提供靜態網站託管，不支援 PHP、MySQL 或 WordPress 後端。此專案使用 Pages CMS 作為內容管理介面；內容仍儲存在你的 GitHub Repository，每次儲存會建立 Git commit。官方說明：
- https://pagescms.org/docs/
- https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages

## 部署到 GitHub Pages
1. 在 GitHub 建立一個 Repository，例如 `wanxing-baoan-site`。
2. 將本資料夾內所有檔案上傳到 Repository 根目錄（不是把 ZIP 本身上傳）。
3. 進入 Repository → Settings → Pages。
4. 在 Build and deployment 選擇 `Deploy from a branch`。
5. Branch 選 `main`，資料夾選 `/(root)`，按 Save。
6. 等待 GitHub Pages 部署完成，網址會是 `https://你的帳號.github.io/wanxing-baoan-site/`。

## 啟用內容管理後台（Pages CMS）
1. 先把 Repository 推上 GitHub，確認根目錄有 `.pages.yml`。
2. 前往 https://app.pagescms.org/ ，使用 GitHub 登入。
3. 安裝 Pages CMS GitHub App，授權存取剛建立的 Repository。
4. 在 Pages CMS 專案列表選取該 Repository。
5. 系統讀取 `.pages.yml` 後，左側會出現「網站基本設定、公告管理、活動照片管理、祭祀神明管理」。
6. 修改後按 Save，Pages CMS 會提交變更到 GitHub；GitHub Pages 隨後更新網站。

## 圖片上傳
Pages CMS 的圖片欄位會把圖片放進 `uploads/`，並將 `/uploads/檔名` 寫入資料。請不要刪除 `uploads/` 資料夾。

## 瀏覽人數
目前程式內建的是「本裝置估算次數」，使用瀏覽器 localStorage + sessionStorage，並非全站所有訪客共用的總瀏覽數。若需要全站公開累計數字，需另外設定 GoatCounter 等第三方統計服務，並將追蹤代碼整合進網站。不要把 GitHub Token 或管理員密碼寫進前端程式碼。

## 網站內容
- `data/settings.json`：網站名稱、首頁歡迎詞、聯絡資訊
- `data/notices.json`：公告
- `data/gallery.json`：活動照片
- `data/deities.json`：神明與樓層介紹
- `uploads/`：後台上傳圖片

## 安全提醒
Pages CMS 透過 GitHub OAuth / GitHub App 授權，不需要也不應設定公開共用的 `admin/admin8682246` 帳密。請使用個人 GitHub 帳號的雙重驗證，並只授權可信任的管理人員。
