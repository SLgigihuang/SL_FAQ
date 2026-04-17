# SHOPLINE FAQ MCP Server

這是一個基於 [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) 的伺服器，用來查詢 [SHOPLINE FAQ (幫助中心)](https://support.shoplineapp.com/hc/zh-tw) 的文章內容。

## 功能 (Features)

- `search_shopline_faq`: 透過關鍵字搜尋 SHOPLINE FAQ 的相關文章。
  - `query` (必填): 搜尋關鍵字，例如 `運費`, `結帳`, `網域`。
  - `locale` (選填): 語系，預設為 `zh-tw`。

## 安裝與執行 (Installation & Usage)

1. 安裝相依套件：
   ```bash
   npm install
   ```
2. 編譯 TypeScript：
   ```bash
   npm run build
   ```
3. 啟動 MCP Server：
   ```bash
   npm start
   ```

## 在 Cursor 中使用

在 Cursor 的 `Settings` -> `Features` -> `MCP` 中，新增一個 MCP Server：
- **Type**: `command`
- **Command**: `node /path/to/SL_FAQ/dist/index.js` (請替換為實際的絕對路徑)

## 授權 (License)

ISC
