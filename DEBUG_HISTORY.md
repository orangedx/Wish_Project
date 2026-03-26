# 🍼 寶寶許願池 - Debug 歷程與修復紀錄

此文件記錄了在開發與部署過程中遇到的問題與對應的解決方案，供未來參考。

## 1. 依賴損毀與 Browserslist 問題 (2026-03-26)
### 問題描述
- 執行 `npm run build` 或 `deploy.ps1` 時，報錯：`Error: Cannot find module './browsers'` (來自 `caniuse-lite`)。
- 常見原因：`node_modules` 損毀或 `browserslist` 資料庫過舊。

### 修復方案
- **手動步驟**：
  1. 刪除 `node_modules/` 與 `package-lock.json`。
  2. 執行 `npm cache clean --force`。
  3. 重新執行 `npm install`。
- **自動化集成**：
  - 更新了 `deploy.ps1`：
    - 新增 `-Repair` 參數，一鍵執行上述清理動作。
    - 編譯失敗時，會自動嘗試 `update-browserslist-db@latest`。
    - 若依然失敗，腳本會詢問是否進行「深層清理」。

## 2. GitHub Pages 部署 Error: spawn ENAMETOOLONG (2026-03-26)
### 問題描述
- 執行 `npm run deploy` (gh-pages) 時，在 Windows 環境報錯：`Error: spawn ENAMETOOLONG`。
- 原因：Windows 的 Git 路徑限制或是 `.cache/gh-pages` 暫存檔衝突。

### 修復方案
- **系統設定**：
  - 開啟 Git 長路徑支援：`git config --global core.longpaths true`。
- **暫存清理**：
  - 刪除 `frontend/node_modules/.cache/gh-pages` 目錄。

## 3. GitHub Pages 自動化配置 (2026-03-26)
### 完成設定
- 在 `frontend/package.json` 中：
  - 新增 `"homepage": "https://orangedx.github.io/Wish_Project/"`。
  - 新增 `predeploy` (自動編譯) 與 `deploy` (推送到 gh-pages 分支) 指令。
- 在 `deploy.ps1` 中：
  - 編譯成功後自動提示部署指令。

## 4. GitHub Pages 畫面空白與 404 資源錯誤 (2026-03-26)
### 問題描述
- 部署成功後，瀏覽網頁卻顯示空白或資源載入 404（例如 `/assets/index.js` 找不到）。
- 原因：Vite 預設使用根目錄 `/` 作為資源路徑，但在 GitHub Pages 上，專案位於子路徑 `/Wish_Project/` 下。

### 修復方案
- **Vite 配置**：
  - 在 `frontend/vite.config.ts` 中新增 `base: '/Wish_Project/'`。
- **重新部署**：
  - 修改後需重新執行 `npm run deploy` 以更新編譯後的靜態檔案。

## 5. 棄用 gh-pages 轉向 GitHub Actions (2026-03-26)
### 問題描述
- Windows 環境下的 `gh-pages` 頻繁出現 `ENAMETOOLONG` 錯誤，修復成本高且不穩定。

### 修復方案
- **引進 GitHub Actions**：
  - 建立了 `.github/workflows/deploy.yml`。
  - **優點**：在 Linux 環境執行，避開 Windows 路徑限制；全自動化，只需 `git push` 即可。
- **Git 狀態修復**：
  - 修正了 `gh-pages` 產生的 `.cache` 資料夾導致 git 無法索引的問題。
  - 在根目錄建立了 `.gitignore` 以正確排除 `node_modules` 與 `dist`。
- **操作變更**：
  - 未來只需執行 `git add .` -> `git commit -m "..."` -> `git push`。
  - GitHub 會自動完成後續所有部署工作。

---
*紀錄人：Antigravity AI (協助開發助手)*
