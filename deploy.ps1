param (
    [Switch]$Repair  # 🔧 強制執行深層清理並重新安裝
)

# 🍼 寶寶許願池 - 一鍵編譯與修復腳本 (deploy.ps1)

$NODE_DIR = "C:\Program Files\nodejs"
$NODE_PATH = Join-Path $NODE_DIR "npm.cmd"

# 強制將 Node.js 路徑加入本次 Session 的 PATH
$env:PATH = "$NODE_DIR;" + $env:PATH

function Perform-DeepClean {
    Write-Host "⚠️ 正在執行深層清理與修復..." -ForegroundColor Yellow
    if (Test-Path "node_modules") {
        Write-Host "-> 移除 node_modules..."
        Remove-Item -Recurse -Force node_modules
    }
    if (Test-Path "package-lock.json") {
        Write-Host "-> 移除 package-lock.json..."
        Remove-Item -Force package-lock.json
    }
    Write-Host "-> 清除 npm 快取..."
    & $NODE_PATH cache clean --force
    Write-Host "-> 重新安裝依賴..."
    & $NODE_PATH install
}

Write-Host "--- 🍼 開始前端專案程序 ---" -ForegroundColor Cyan

if (Test-Path $NODE_PATH) {
    Set-Location frontend
    
    if ($Repair) {
        Perform-DeepClean
    }

    Write-Host "[1/3] 正在檢查依賴狀況..."
    & $NODE_PATH install --prefer-offline
    & $NODE_PATH run update-browserslist  # 執行 npx update-browserslist-db@latest

    Write-Host "[2/3] 正在進行生產環境編譯..."
    & $NODE_PATH run build
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ 編譯成功！" -ForegroundColor Green
        Write-Host "💡 提示：您可以執行以下指令部署至 GitHub Pages：" -ForegroundColor Cyan
        Write-Host "   npm run deploy (在 frontend 目錄下)" -ForegroundColor Yellow
    }
    else {
        Write-Host "❌ 編譯失敗，正在嘗試自動修復..." -ForegroundColor Yellow
        # 第一次失敗，先嘗試簡單修復
        & $NODE_PATH exec update-browserslist-db@latest -- -y
        & $NODE_PATH run build
        
        if ($LASTEXITCODE -ne 0) {
            Write-Host "‼️ 依然編譯失敗。是否要嘗試深層清理並重新安裝？(Y/N)" -ForegroundColor Red
            $choice = Read-Host
            if ($choice -eq 'Y' -or $choice -eq 'y') {
                Perform-DeepClean
                Write-Host "正在嘗試最後一次編譯..."
                & $NODE_PATH run build
                if ($LASTEXITCODE -eq 0) {
                    Write-Host "✅ 深層清理後編譯成功！" -ForegroundColor Green
                } else {
                    Write-Host "❌ 即使深層清理後依然失敗，請檢查原始碼或報錯訊息。" -ForegroundColor Red
                }
            }
        } else {
            Write-Host "✅ 自動修復 browserslist 後編譯成功！" -ForegroundColor Green
        }
    }
    Set-Location ..
}
else {
    Write-Host "❌ 找不到 Node.js 安裝路徑 ($NODE_PATH)，請檢查安裝或手動執行。" -ForegroundColor Red
}
