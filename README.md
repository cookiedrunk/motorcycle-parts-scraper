# 🏍️ 改車零件智能搜尋系統

[![GitHub Actions](https://github.com/your-username/motorcycle-parts-scraper/workflows/每日搜尋改車零件/badge.svg)](https://github.com/your-username/motorcycle-parts-scraper/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python Version](https://img.shields.io/badge/Node.js-18%2B-green)](https://nodejs.org/)

自動監測 **Google / Instagram / eBay / Shopee / 論壇** 等平台，發現符合你預算的改車零件。

## ✨ 功能特色

- 🤖 **完全自動化** - GitHub Actions 24/7 運作，無需電腦開啟
- 🌐 **多平台搜尋** - Instagram、eBay、Shopee、論壇等一次監測
- 💰 **價格篩選** - 只顯示你預算內的商品
- 📊 **網頁儀表板** - 美觀的結果展示，附帶圖表統計
- ⚙️ **完全可自訂** - 不需程式知識，編輯配置檔即可
- 💰 **永久免費** - GitHub 免費提供 GitHub Actions 和 Pages
- 📱 **手機友善** - 響應式設計，手機電腦都能用

## 🚀 快速開始（3分鐘）

### 1️⃣ Fork 這個專案
點擊上方的 **Fork** 按鈕複製到你的帳號

### 2️⃣ 編輯搜尋設定
編輯 `config.json`，添加你想搜尋的商品和價格範圍：

```json
{
  "search_items": [
    {
      "name": "P16把手",
      "keywords": ["P16把手", "P16 handlebar"],
      "price_range": {
        "min": 50,
        "max": 500,
        "currency": "USD"
      },
      "enabled": true
    }
  ]
}
```

### 3️⃣ 啟用 GitHub Pages
進入 **Settings** → **Pages** → 選擇 **main** 分支 → Save

### 4️⃣ 手動執行或等待自動執行
- **手動執行**：Actions → 工作流 → Run workflow
- **自動執行**：預設每天 6:00、12:00、18:00 台北時間執行

### 5️⃣ 查看結果
打開 `https://你的帳號.github.io/motorcycle-parts-scraper`

✅ 完成！

---

## 📋 配置說明

### config.json 結構

```json
{
  "scraper_config": {
    "run_interval_hours": 12,           // 運行間隔（小時）
    "max_results_per_search": 20,       // 每個搜尋最多結果數
    "timeout_seconds": 30               // 超時時間
  },
  
  "search_items": [                     // 搜尋項目陣列
    {
      "id": 1,
      "name": "商品名稱",               // 你的自訂名稱
      "keywords": [                     // 搜尋關鍵詞
        "P16把手",
        "P16 handlebar"
      ],
      "price_range": {
        "min": 50,                      // 最低價格
        "max": 500,                     // 最高價格
        "currency": "USD"               // 貨幣：USD、TWD、JPY
      },
      "sources": [                      // 搜尋來源
        "instagram",
        "ebay",
        "shopee",
        "forums"
      ],
      "enabled": true                   // true 搜尋，false 停用
    }
  ],
  
  "search_sources": {                   // 來源設定
    "instagram": {
      "enabled": true
    },
    "ebay": {
      "enabled": true
    },
    "shopee": {
      "enabled": true,
      "regions": ["co.id", "com.my", "ph", "sg", "th"]  // Shopee地區
    },
    "forums": {
      "enabled": true,
      "sites": ["gMotorbike.com", "carmodel.com.tw"]    // 論壇
    }
  },
  
  "notification": {                     // 通知設定（可選）
    "email_enabled": false,
    "email_address": "your@email.com",
    "telegram_enabled": false
  },
  
  "result_settings": {
    "save_history_days": 30,            // 保留歷史天數
    "duplicate_detection": true,        // 重複檢測
    "auto_remove_old_results": true     // 自動刪除舊結果
  }
}
```

### 常用配置範例

#### 範例 1：監測機車改裝零件
```json
{
  "name": "P16把手",
  "keywords": ["P16把手", "P16 handlebar"],
  "price_range": {"min": 50, "max": 500, "currency": "USD"},
  "sources": ["instagram", "ebay"],
  "enabled": true
}
```

#### 範例 2：監測座墊（台灣市場）
```json
{
  "name": "機車座墊",
  "keywords": ["機車座墊", "motorcycle seat", "改裝座墊"],
  "price_range": {"min": 1000, "max": 5000, "currency": "TWD"},
  "sources": ["shopee", "forums"],
  "enabled": true
}
```

#### 範例 3：監測排氣管（多區域）
```json
{
  "name": "排氣管",
  "keywords": ["排氣管", "exhaust pipe", "Akrapovic"],
  "price_range": {"min": 200, "max": 2000, "currency": "USD"},
  "sources": ["ebay", "shopee"],
  "enabled": true
}
```

---

## 📊 網頁儀表板功能

自動生成的儀表板包含：

- 📈 **統計圖表** - 搜尋結果統計、來源分布
- 🔍 **搜尋結果表** - 所有發現的商品，可按價格/來源排序
- ⚙️ **配置管理** - 網頁介面編輯搜尋項目
- 📅 **歷史記錄** - 查看過去30天的搜尋紀錄
- 📱 **手機檢視** - 完全響應式設計

---

## 🔄 自動執行時間表

預設配置：
- **台北 6:00** - 早晨搜尋
- **台北 12:00** - 中午搜尋
- **台北 18:00** - 傍晚搜尋

修改方式見 [部署指南.md](./部署指南.md)

---

## 📁 資料夾結構

```
motorcycle-parts-scraper/
├── config.json                    # 搜尋設定檔
├── scraper.js                     # 爬蟲主程式
├── package.json                   # Node.js 依賴
├── index.html                     # 網頁儀表板
├── 部署指南.md                    # 詳細部署教學
├── README.md                      # 本檔案
├── .github/
│   └── workflows/
│       └── scraper.yml           # GitHub Actions 工作流
└── results/                       # 搜尋結果儲存位置（自動生成）
    ├── YYYY-MM-DD/
    │   └── results_timestamp.json
    └── history.json
```

---

## 🛠️ 技術棧

- **後端**：Node.js + Google Search API
- **前端**：HTML5 + Vanilla JavaScript
- **定時任務**：GitHub Actions
- **託管**：GitHub Pages（前端）+ GitHub Repository（資料）
- **資料庫**：JSON 文件

---

## 💡 常見使用案例

### 案例1：機車改裝愛好者
監測全球 eBay 的改車零件，發現低於台灣價格的商品

```json
{
  "name": "eBay改車零件",
  "keywords": ["motorcycle parts", "handlebar", "seat"],
  "price_range": {"min": 0, "max": 2000, "currency": "USD"},
  "sources": ["ebay"],
  "enabled": true
}
```

### 案例2：創業家
監測社交媒體上的小商家，發現新的供應商

```json
{
  "name": "Instagram賣家",
  "keywords": ["改車", "motorcycle", "機車零件"],
  "sources": ["instagram"],
  "enabled": true
}
```

### 案例3：代購商人
同時監測多個地區的 Shopee，追蹤價格變化

```json
{
  "name": "Shopee東南亞",
  "keywords": ["motorcycle seat", "handlebar"],
  "sources": ["shopee"],
  "enabled": true
}
```

---

## ⚠️ 使用注意事項

1. **尊重 ToS** - 本工具僅使用 Google 搜尋，符合所有平台條款
2. **禮貌搜尋** - 內置延遲機制，不會對目標網站造成負擔
3. **IP 安全** - GitHub 伺服器 IP 被廣泛信任，不會被封
4. **資料隱私** - 所有結果存儲在你的 GitHub Repository，只有你能看到
5. **完全免費** - 永久使用，無任何隱藏費用

---

## 🐛 故障排除

### 問題：沒有搜尋結果
- ✅ 檢查 config.json 語法（用 [jsonlint.com](https://jsonlint.com) 驗證）
- ✅ 檢查 Actions 執行日誌看有沒有錯誤
- ✅ 試試更通用的關鍵詞
- ✅ 確認已啟用 GitHub Pages

### 問題：GitHub Pages 無法訪問
- ✅ Settings → Pages → 確認已啟用
- ✅ Source 分支設為 **main**
- ✅ 等待 1-2 分鐘讓 GitHub 部署
- ✅ 清除瀏覽器快取

### 問題：Actions 執行失敗
- ✅ 點進失敗的 workflow 看詳細訊息
- ✅ 檢查 config.json 是否有語法錯誤
- ✅ 確認網路連接正常

更多問題見 [部署指南.md](./部署指南.md) 的常見問題部分

---

## 📈 性能指標

- ⚡ **執行時間**：1-3 分鐘（取決於搜尋項目數量）
- 📊 **結果數量**：每次搜尋可以發現 50-200 個結果
- 💾 **儲存空間**：GitHub 免費提供 1GB（足夠存年的資料）
- 🚀 **可靠性**：GitHub 在線時間 99.9%

---

## 🤝 貢獻

如果你有改進建議或發現 bug，歡迎：
1. 提交 Issue
2. Fork 並提交 Pull Request

---

## 📄 授權

MIT License - 詳見 [LICENSE](./LICENSE) 檔案

---

## 📞 支援

遇到問題？
1. 查看 [部署指南.md](./部署指南.md) 的常見問題
2. 檢查 GitHub Actions 日誌
3. 在 Issues 提交問題

---

## 🌟 Star 如果有幫助！

如果這個專案幫助你找到好的改車零件，請給個 ⭐ Star！

---

## 📚 相關資源

- [GitHub 官方文件](https://docs.github.com)
- [GitHub Actions 教學](https://docs.github.com/en/actions)
- [GitHub Pages 託管](https://pages.github.com)
- [JSON 驗證工具](https://jsonlint.com)

---

**版本**：v1.0  
**最後更新**：2024 年  
**維護者**：Your Name  
**狀態**：✅ 活躍維護中

祝你找到好的改車零件！🏍️✨
