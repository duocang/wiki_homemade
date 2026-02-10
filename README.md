# Homemade Wiki

[English](#english) | [汉语](#chinese)

<div id="english"></div>

A simple local wiki system with Markdown support, real-time preview, and local file synchronization.

## Features

- **Web Interface**: Manage your documentation via a clean web UI.
- **Local Sync**: Files are stored in `wiki-data/` directory.
- **Markdown**: Full markdown support with real-time preview.
- **Tree View**: Organize your documents in folders.
- **Shortcuts**: `Cmd/Ctrl + S` to save in the web editor.
- **Bilingual UI**: Switch between English and Chinese.
- **Themes**: Light and Dark mode support.
- **TOC**: Auto-generated Table of Contents for easy navigation.

## Getting Started

### Prerequisites

- Node.js installed.

### Installation

Install all dependencies (frontend & backend) with one command in the root directory:

```bash
npm install
```

### Development

Run both server and client in a single terminal:

```bash
npm run dev
```

Open http://localhost:5173

### Production / Deployment

1. Build the frontend:
   ```bash
   npm run build
   ```
2. Start the integrated server:
   ```bash
   npm start
   ```
   The application will be available at http://localhost:3001 (serving both frontend and backend).

## Usage

- **Add File/Folder**: Hover over a folder in the sidebar and click the `+` icon, or click the `+` icon at the top for the root directory.
- **Edit**: Click on a file to open it. Edit in the left pane, preview in the right pane.
- **Save**: Press `Cmd+S` or `Ctrl+S`.
- **Delete/Rename**: Hover over an item in the sidebar to see options.
- **Refresh**: Click the refresh icon at the top of the sidebar to reload the file tree.
- **Theme/Language**: Use the toggles in the sidebar header to switch themes or languages.
- **Export**: Click the Export button to download the current file.

## Authentication

### Implementation

The authentication system uses **JWT (JSON Web Tokens)** for session management and **bcryptjs** for password hashing:

1. **Password Storage**: Passwords are hashed using bcryptjs and stored in `server/.env` file (never in plain text)
2. **Login Flow**: User submits credentials → Server verifies hash → Issues JWT token (24-hour expiry)
3. **Session Management**: JWT token stored in browser localStorage, automatically attached to API requests via axios interceptors
4. **Route Protection**: All API routes protected by authentication middleware that validates JWT tokens

### Security Measures

- **Non-plaintext Passwords**: Passwords are hashed with bcryptjs (salt rounds: 10) before storage
- **Environment Variables**: Sensitive data (JWT secret, password hash) stored in `.env` files, excluded from git via `.gitignore`
- **Token Expiry**: JWT tokens expire after 24 hours, requiring re-authentication
- **Automatic Token Handling**: Axios interceptors automatically attach tokens to requests and handle 401/403 errors
- **Secure Defaults**: Default credentials (admin/admin#123) should be changed in production

---

<div id="chinese"></div>

# 自制 Wiki 系统

一个简单的本地 Wiki 系统，支持 Markdown 编辑、实时预览和本地文件同步。

## 功能特性

- **Web 界面**：通过简洁的 Web UI 管理您的文档。
- **本地同步**：文件存储在 `wiki-data/` 目录中。
- **Markdown**：完整的 Markdown 支持，带实时预览。
- **树状视图**：以文件夹形式组织文档。
- **快捷键**：Web 编辑器中支持 `Cmd/Ctrl + S` 保存。
- **双语界面**：支持中英文切换。
- **多主题**：支持亮色和暗色模式。
- **目录大纲**：自动生成文档目录，方便导航。

## 快速开始

### 前置要求

- 已安装 Node.js。

### 安装

在根目录运行一个命令即可安装所有依赖（前端和后端）：

```bash
npm install
```

### 开发环境运行

在一个终端中同时启动服务器和客户端：

```bash
npm run dev
```

访问 http://localhost:5173

### 生产环境部署

1. 构建前端产物：
   ```bash
   npm run build
   ```
2. 启动服务（推荐使用 PM2）：

   我们推荐使用 [PM2](https://pm2.keymetrics.io/) 来管理生产环境进程，它可以让应用在后台运行，并在崩溃时自动重启。

   **安装 PM2:**

   ```bash
   npm install pm2 -g
   ```

   **启动服务:**

   ```bash
   pm2 start ecosystem.config.js
   ```

   **常用 PM2 命令:**
   - 查看状态: `pm2 status`
   - 查看日志: `pm2 logs`
   - 停止服务: `pm2 stop wiki-homemade`
   - 重启服务: `pm2 restart wiki-homemade`

   如果不想使用 PM2，也可以直接运行（会占用终端）：

   ```bash
   npm start
   ```

   应用将在 http://localhost:3001 运行（同时提供前端页面和后端 API 服务）。

## 使用指南

- **添加文件/文件夹**：将鼠标悬停在侧边栏的文件夹上点击 `+` 图标，或点击顶部的 `+` 图标添加到根目录。
- **编辑**：点击文件打开。左侧编辑，右侧实时预览。
- **保存**：按 `Cmd+S` 或 `Ctrl+S`。
- **删除/重命名**：将鼠标悬停在侧边栏的项目上以查看选项。
- **刷新**：点击侧边栏顶部的刷新图标重新加载文件树。
- **主题/语言**：使用侧边栏顶部的开关切换主题或语言。
- **导出**：点击导出按钮下载当前文件。

## 身份验证

### 实现方式

身份验证系统使用 **JWT (JSON Web Tokens)** 进行会话管理，使用 **bcryptjs** 进行密码哈希：

1. **密码存储**：密码使用 bcryptjs 哈希后存储在 `server/.env` 文件中（绝不以明文存储）
2. **登录流程**：用户提交凭据 → 服务器验证哈希 → 颁发 JWT 令牌（24小时有效期）
3. **会话管理**：JWT 令牌存储在浏览器 localStorage 中，通过 axios 拦截器自动附加到 API 请求
4. **路由保护**：所有 API 路由都由验证 JWT 令牌的身份验证中间件保护

### 安全措施

- **非明文密码**：密码在存储前使用 bcryptjs 哈希（盐值轮数：10）
- **环境变量**：敏感数据（JWT 密钥、密码哈希）存储在 `.env` 文件中，通过 `.gitignore` 排除在 git 之外
- **令牌过期**：JWT 令牌在 24 小时后过期，需要重新认证
- **自动令牌处理**：Axios 拦截器自动将令牌附加到请求并处理 401/403 错误
- **安全默认值**：生产环境中应更改默认凭据（admin/admin#123）
