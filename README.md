# 🦞 Lobster Installer MVP

> Windows 上一鍵安裝 OpenClaw 的圖形化工具（最簡版本）

## ⚠️ 重要提醒

這是 **MVP（最簡可行產品）** 版本，目前設計給 **開發者** 在自己的電腦上測試使用。

### 已實現功能
- ✅ WSL 環境檢測
- ✅ Node.js 版本檢測
- ✅ OpenClaw 安裝狀態檢測
- ✅ OpenClaw Gateway 啟動/停止
- ✅ 即時終端輸出

### 尚未實現（未來版本）
- ❌ WSL 自動安裝引導
- ❌ Model 設定 UI
- ❌ Telegram 設定 UI
- ❌ 漂亮的 UI 精靈
- ❌ Windows 原生安裝包（Electron/Tauri）

## 🚀 快速開始

### 前置需求
- Windows 10/11
- 已安裝 WSL（Ubuntu）
- Node.js v22+（在 WSL 中）
- 網路連線

### 啟動方式

**方式一：直接運行（推薦在 WSL/Linux 上）**
```bash
cd ~/projects/lobster-installer
npm install
npm start
```

**方式二：在 Windows 上運行**
```powershell
# 安裝 Node.js 後
cd %USERPROFILE%\projects\lobster-installer
npm install
npm start
```

**方式三：Windows + WSL 混合**
```powershell
# 在 Windows PowerShell 中
node src\backend\server.js
```

## 📱 訪問

啟動後開啟瀏覽器：

- **本機**：http://localhost:18790
- **區網其他裝置**：http://<你的IP>:18790

## 🎯 使用流程

1. 開啟 http://localhost:18790
2. 點擊「🔄 刷新狀態」檢測環境
3. 如 WSL 未安裝，手動在 PowerShell 管理員中執行 `wsl --install`
4. 點擊「📥 安裝 OpenClaw」進行安裝
5. 安裝完成後點擊「▶️ 啟動」

## 🔧 疑難排解

### 安裝停在 `curl` 階段
可能是網路問題，請在 WSL 中手動執行：
```bash
curl -fsSL https://openclaw.ai/install.sh | bash
```

### WSL 命令無法執行
確認 WSL 已正確安裝：
```powershell
wsl --status
wsl -e echo "test"
```

### 端口被佔用
目前使用 port 18790（OpenClaw Gateway port + 1）

## 📁 專案結構

```
lobster-installer/
├── package.json
├── README.md
├── PROJECT.md              # 完整專案文件
├── LICENSE
├── .gitignore
├── src/
│   ├── frontend/
│   │   └── index.html     # 前端頁面
│   └── backend/
│       └── server.js      # 後端 API 伺服器
└── docs/
    └── discussion-001-*.md # 討論紀錄
```

## 🦞 關於名稱

「龍蝦」是 OpenClaw 的綽號（🦞），所以這個安裝程式叫「龍蝦安裝程式」。

## 📝 授權

MIT License - 見 LICENSE 文件
