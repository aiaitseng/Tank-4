# 世界主力戰車圖鑑（Global MBT Database SPA）

使用純 **HTML5 + CSS3 + JavaScript（ES Modules）** 打造的世界各國現役主力戰車中文單頁式資料庫，收錄全球 14 國主力戰車實車攝影、向量側面技術藍圖、內嵌向量國旗與多維度規格對比功能，完全無需 TypeScript 或建置工具即可直接部署於 GitHub Pages。

## 專案檔案結構

- `index.html`：單頁應用程式入口與版面架構
- `css/style.css`：日間典藏紙本 / 夜間戰術藍圖雙主題樣式
- `js/tanks-data.js`：14 國主力戰車中文規格與戰史資料庫
- `js/flags.js`：14 國高解析度內嵌 SVG 國旗繪製模組
- `js/blueprints.js`：戰車側面技術藍圖 SVG 繪製模組
- `js/app.js`：搜尋篩選、國家索引、3 車規格對比與詳情視窗控制邏輯
- `src/assets/images/`：主力戰車實車紀實圖檔

## GitHub Pages 部署步驟（Deploy from a branch）

1. 將整個專案推送至 GitHub 儲存庫的 `main` 分支。
2. 進入儲存庫頁面的 **Settings → Pages**。
3. 在 **Build and deployment → Source** 選擇 **Deploy from a branch**。
4. 在 **Branch** 選擇 `main` 與 `/ (root)`，點擊 **Save** 即可完成發布。
