# 🍼 寶寶許願池 - 一鍵編譯腳本 (deploy.ps1)

$NODE_DIR = "C:\Program Files\nodejs"
$NODE_PATH = Join-Path $NODE_DIR "npm.cmd"

# 強制將 Node.js 路徑加入本次 Session 的 PATH
$env:PATH = "$NODE_DIR;" + $env:PATH

Write-Host "--- 🍼 開始編譯前端專案 ---" -ForegroundColor Cyan

if (Test-Path $NODE_PATH) {
    Set-Location frontend
    Write-Host "[1/3] 正在安裝並優化依賴..."
    & $NODE_PATH install --prefer-offline
    & $NODE_PATH run update-browserslist  # 執行 npx update-browserslist-db@latest

    Write-Host "[2/3] 正在進行生產環境編譯..."
    & $NODE_PATH run build
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ 編譯成功！請將 frontend/dist 目錄內容部署至 GitHub Pages。" -ForegroundColor Green
    }
    else {
        Write-Host "❌ 編譯失敗，正在嘗試修復 browserslist 並重試..." -ForegroundColor Yellow
        & $NODE_PATH exec update-browserslist-db@latest -- -y
        & $NODE_PATH run build
    }
    Set-Location ..
}
else {
    Write-Host "❌ 找不到 Node.js 安裝路徑 ($NODE_PATH)，請檢查安裝或手動執行。" -ForegroundColor Red
}
