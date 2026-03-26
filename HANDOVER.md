# 📄 技術交接與維護手冊 (Handover & Maintenance Guide)

本文件旨在協助職務代理人或後續維護者快速理解系統架構並完成本地端環境設置。

## 1. 系統架構圖 (System Overview)

本系統採前後端分離架構：
- **前端 (Frontend)**: Vue 3 + Vite + Tailwind CSS (部署於 GitHub Pages)。
- **後端 (Backend)**: Google Apps Script (GAS) API (作為 BFF 層)。
- **數據庫 (Database)**: Google Sheets (採用 Append-Only 日誌模型)。

## 2. 本地開發環境設置 (Local Setup)

### 2.1 基礎需求
- **Node.js**: v18+ (推薦 v25)
- **Bun**: (可選，作為替代 npm 的高速工具)

### 2.2 前端設置
```powershell
cd frontend
# 1. 安裝依賴 (如果 npm 指令無效，請使用絕對路徑)
& "C:\Program Files\nodejs\npm.cmd" install

# 2. 設定環境變數
# 建立一個 .env 檔案並填入您的 GAS Web App URL
# VITE_GAS_API_URL=https://script.google.com/macros/s/.../exec

# 3. 啟動開發伺服器
& "C:\Program Files\nodejs\npm.cmd" run dev

# 4. 編譯打包
& "C:\Program Files\nodejs\npm.cmd" run build
```

> [!TIP]
> **Windows 環境報錯 `node/npm not recognized`？**
> 如果在 Windows 下遇到此問題，通常是系統 PATH 未完全載入。本專案提供的 `deploy.ps1` 已內建「路徑注入」邏輯，會自動將 `C:\Program Files\nodejs` 加入該次執行的 Session 中，建議優先使用該指令碼。

> [!WARNING]
> **路徑中包含中文字元問題 (Windows)**
> 如果您的專案路徑包含中文字（例如 `自己開發`），Vite 的編譯器可能會因為路徑編碼問題報錯（`failed to load config`）。建議將專案移至純英數路徑（如 `D:\projects\baby-wishpool`）以獲得最佳相容性。

### 2.3 後端設置 (Google Apps Script)
1. 建立一個新的 Google Sheet。
2. 點擊「擴充功能」 -> 「Apps Script」。
3. 貼入專案根目錄中的 `backend/Setup.gs` 並執行 `setupSheets()` 完成初始化。
4. 貼入 `backend/Code.gs` 並進行「新部署」。

## 3. 核心設計邏輯 (Core Concepts)

### 3.1 隱私防護 (Data Masking)
為符合 ISO 27001 要求，後端 `doGet` 會顯式地過濾掉 `realName` 資料。前端收到的 JSON 清單僅包含匿名欄位。

### 3.2 防篡改日誌 (Tamper-Evident)

`AuditLog` 工作表中的 `hash` 欄位是根據「上一筆雜湊 + 當前內容」計算出的 SHA-256。若人工手動修改試算表內容，雜湊鏈將會斷裂，從而實現稽核追蹤。

### 3.3 併發處理

認領流程中使用 `LockService.getScriptLock()`，確保同一時間只有一個請求能修改狀態。

## 4. 常見問題 (Troubleshooting)

- **API 跨網域 (CORS) 問題**: GAS Web App 必須設定為「任何人」可存取，且需處理 `redirect` (fetch API 會自動處理)。
- **更新 API URL**: 修改 `frontend/.env` 後需重新 `npm run build`。

## 5. 部署至 GitHub Pages (GitHub Deployment)

### 5.1 手動部署 (推薦快速測試)
1. 確保 `npm run build` 成功，產生 `frontend/dist` 資料夾。
2. 在 GitHub 上建立一個 Repository。
3. 將 `dist` 內的檔案推送到該倉庫的 `gh-pages` 分支，或在 Settings -> Pages 設定由 `main` 分支的 `/docs` 目錄發佈。

### 5.2 自動化部署 (GitHub Actions)
若希望每次 `push` 自動更新，請在專案根目錄建立 `.github/workflows/deploy.yml`：
```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 25
      - name: Install and Build
        run: |
          cd frontend
          npm install
          npm run build
      - name: Deploy
        uses: JamesIves/github-pages-deploy-action@v4
        with:
          folder: frontend/dist
          branch: gh-pages
```

## 6. 重要提示 (Final Tips)
- **API URL**: 部署前務必確認 `.env` 中的 `VITE_GAS_API_URL` 是正確的。
- **混合開發**: 如果在 Windows 上依然遇到中文字元路徑報錯，請考慮使用 **WSL (Windows Subsystem for Linux)** 或將目錄移至例如 `C:\dev\`。
