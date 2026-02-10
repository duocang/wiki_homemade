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
2. 启动集成服务器：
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
