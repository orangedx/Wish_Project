# 🍼 寶寶許願池與資源狀態追蹤系統 (Baby Wish Pool)

這是為家中即將誕生的寶貝（六月生）所打造的「物資清單與認領系統」。

## 💡 專案發想 (Inspiration)

本專案的核心起源於兩個痛點與一個技術追求：

1. **消除社交壓力的送禮體驗**：
    傳統的物資認領往往伴隨著直接溝通的人情壓力。透過這個系統，親友可以「匿名卻精準」地認領物資，避免重覆購買與過度負擔。
2. **ISO 27001 實務落地**：在個人工作室的閒暇時間，實作符合國際安全標準（資訊安全與隱私維護）的系統，作為技術能力的證明與作品集。
3. **Vibe Coding 實踐**：這是一個「前瞻開發模式」的實驗場，透過 AI 協作的高品質 Clean Architecture 與嚴謹的 BDD 驗證，實現快速且高品質的工程落地。

## 🚀 目前功能 (Features)

### 1. 嚴謹的後端架構 (GAS Clean Architecture)

- **領域驅動設計 (DDD)**：採用 Domain / Use Case / Infrastructure / Interface 分層，代碼職責清晰。
- **並發控制 (LockService)**：內建 Google Script Lock 機制，防止多人同時認領同一物資時產生的競爭狀態 (Race Condition)。

### 2. 極致的隱私與安全 (ISO 27001 Inspired)

- **Data Masking (資料屏蔽)**：後端設有強制性的屏蔽閘口（BFF 模式），確保親友的「真實姓名」永遠不會流向前端，僅在管理員端的試算表中留存。
- **Tamper-Evident Logs (防篡改雜湊鏈結日誌)**：稽核記錄 (AuditLog) 採用 SHA-256 鏈結結構（如區塊鏈般的 Genesis Block 概念），每一筆操作都與前一筆雜湊連動，確保數據完整性。

### 3. 高質量的現代前端 (Vue 3 + Tailwind CSS)

- **溫潤美學 (Minimalist Design)**：採用高品質視覺風格，提供舒適、流暢的認領交互體驗。
- **響應式排版**：全面支援手機與電腦瀏覽。

### 4. 自動化擴展潛力

- **Webhook 原生支持**：預留事件驅動（Event-Driven）架構，當物資狀態變更時，可即時推播至 **n8n** 等自動化平台進行後續處理（如發送通知、自動對帳）。

## 🛠️ 技術棧 (Tech Stack)

- **Frontend**:
    Vue 3, Vite, Tailwind CSS, TypeScript.
- **Backend**: Google Apps Script (Clean Architecture).
- **Database**: Google Sheets (Append-Only Log Model).
- **DevOps**: gstack v1.0, BDD/TDD with Gherkin.

---
*Love and Code for the upcoming little boy.* ❤️
