# 🦞 簡易龍蝦安裝程式 (Lobster Installer)

> 在 Windows 環境中一鍵安裝 OpenClaw 的圖形化工具

## 專案概覽

**名稱**：簡易龍蝦安裝程式（Lobster Installer）  
**類型**：Windows 桌面應用程式  
**目標**：讓使用者能在 Windows 上輕鬆安裝、設定 OpenClaw，無需操作命令列  
**願景**：0 門檻、漂亮 UI、一鍵完成 OpenClaw 安裝

---

## 功能需求

### 核心功能

- [ ] **WSL 環境檢測**：自動偵測 WSL 是否已安裝
- [ ] **WSL 安裝輔助**：尚未啟用 WSL 的使用者提供引導
- [ ] **一鍵安裝 OpenClaw**：執行 `curl -fsSL https://openclaw.ai/install.sh | bash`
- [ ] **Model 設定**：透過 GUI 選擇和設定 AI 模型
- [ ] **Telegram 連結**：輸入 BotFather Token 設定 Telegram 頻道
- [ ] **狀態儀表板**：顯示目前連線狀態、Model 使用情況
- [ ] **啟動/停止 OpenClaw**：一鍵控制 OpenClaw 服務

### 未來功能

- [ ] 安裝精靈引導
- [ ] 多語言支援
- [ ] 深色/淺色主題
- [ ] 自動更新
- [ ] 備份/還原設定

---

## 技術架構

### 推薦技術棧

| 層面 | 技術 | 說明 |
|------|------|------|
| 前端框架 | **Electron** 或 **Tauri 2.0** | 跨平台桌面應用 |
| 語言 | TypeScript + React 或 Vue | 前端開發 |
| WSL 通訊 | node-pty 或 ssh2 | 在 Windows 執行 WSL 命令 |
| 安裝方式 | `openclaw setup --non-interactive` | 官方 CLI |
| 狀態讀取 | `openclaw models status --json` | JSON 輸出 |

### 應用程式架構

```
🦞 簡易龍蝦安裝程式
│
├── 前端（Electron/Tauri）
│   ├── 安裝精靈視窗
│   ├── Model 設定面板
│   ├── Telegram 設定面板
│   └── 狀態儀表板
│
└── 後端（Node.js child_process）
    ├── WSL 命令執行器
    ├── OpenClaw CLI 包裝器
    └── JSON 狀態解析器
```

### 核心流程

```
1. 環境檢測
   └── 檢查 WSL、Node.js 版本

2. WSL 安裝（如需要）
   └── wsl --install → 重開機提示

3. OpenClaw 安裝
   └── curl -fsSL https://openclaw.ai/install.sh | bash

4. Model 設定
   └── openclaw models set <model-id>

5. Telegram 設定
   └── openclaw channels add --channel telegram --token <token>

6. 啟動 OpenClaw
   └── openclaw gateway start
```

---

## OpenClaw CLI 參考

### 常用命令

```bash
# 安裝（官方一鍵腳本）
curl -fsSL https://openclaw.ai/install.sh | bash

# 初始化
openclaw setup --non-interactive

# Model 設定
openclaw models set <model-id>           # 設定預設 Model
openclaw models status                   # 查看 Model 狀態
openclaw models list                     # 列出可用 Model

# Telegram 設定
openclaw channels add --channel telegram --token <token>
openclaw pairing approve telegram <code>

# 狀態
openclaw models status --json           # JSON 格式輸出
openclaw channels status
openclaw status

# 啟動
openclaw gateway start
```

### Model 清單（當前已設定）

| Model ID | 名稱 | 標籤 |
|----------|------|------|
| minimax/m2-7-highspeed | MiniMax M2.7 Highspeed | default |
| minimax/MiniMax-M2.7 | MiniMax M2.7 | fallback#1 |
| google/gemini-3.1-pro-preview | Gemini 3.1 Pro | fallback#2 |
| minimax-portal/MiniMax-M2.7 | MiniMax Portal | configured |

---

## 參考資源

- **官方安裝腳本**：https://openclaw.ai/install.sh
- **影片教學**：https://youtu.be/8DJfvK4QK5M
- **安裝指南**：https://feifei.537393.xyz/posts/Openclaw/
- **官方文件**：https://docs.openclaw.ai/
- **CLI 參考**：https://docs.openclaw.ai/cli/

---

## 專案成員

| 角色 | 姓名 |
|------|------|
| 發起人 | Tommy |
| AI 助理 | 小雅 |

---

## 最後更新

- **日期**：2026-04-22
- **議題**：確認影片安裝模式、CLI 研究、專案架構討論
