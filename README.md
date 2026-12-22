# SiYuan Copilot Codex

[![CI](https://github.com/lk251066/siyuan-copilot-codex/actions/workflows/ci.yml/badge.svg)](https://github.com/lk251066/siyuan-copilot-codex/actions/workflows/ci.yml)
[中文](README.md) · [English](README_en_US.md) · [Download](https://github.com/lk251066/siyuan-copilot-codex/releases/latest) · [Issues](https://github.com/lk251066/siyuan-copilot-codex/issues/new/choose) · [Contributing](CONTRIBUTING.md)

在思源桌面端选中笔记，先用 Ask 提问，再按需要切换到 Agent。首次试用建议使用测试笔记。请先在终端运行 `codex --version` 并完成登录。

开发版的模型列表支持 `[profiles.fast]` 下的 `model` 和顶层 `profiles.fast.model` 两种写法，按名称去重。列表来自本地文件，具体可用性取决于你的账号和服务商。

> 个人自用 Codex 版插件（仅保留 Codex CLI 工作流）  
> 仓库：<https://github.com/lk251066/siyuan-copilot-codex>  
> 原项目：<https://github.com/Achuan-2/siyuan-plugin-copilot>

## 概览

- 当前版本：`v1.6.39`（2026-12-22，源码版）
- 仅支持 Codex CLI（`ask` / `agent`）
- 模型列表读取本地配置：`CODEX_HOME/config.toml`（回退 `~/.codex/config.toml`）
- 保留高频能力：会话管理、引用上下文、附件上传、MCP 工具自检
- 支持与当前工作目录 `AGENTS.md` 同步系统提示词（仅当前工作目录）

## 核心功能

- **会话历史** 支持按标题、会话 ID 或多个关键词在本地查找。输入关键词后按 Enter 打开首个结果，Esc 先清空再关闭。多选时只会全选当前结果，修改搜索词会取消勾选。
- **会话保存** 首条消息在调用模型前保存，停止后可以从历史中找回。旧会话迁移遇到写入失败时保留原文，下次加载重试。如果历史条目原本就缺少正文，请检查同步状态和备份。
- **发送队列** 可在等待回复时继续写下一条。用「取回编辑」修改排队内容，处理好输入框里的草稿、附件和引用后再取回。发送前检查未通过时可修正设置并重试。队列只保留在当前会话中，停止任务或切换会话会清空待发项。
- **聊天与上下文**：支持模式/模型/思考强度切换，支持右键“提交给 Codex”快速注入上下文
- **Git 同步面板**：`status / init / add / commit / pull / push` 一体化操作
- **同步范围控制**：支持“仅笔记内容（.sy + assets）/整个仓库”
- **Pull 安全策略**：rebase pull 默认开启自动暂存（autostash），降低本地改动冲突风险
- **图片工作流**：支持抓图、导图、截图并直接写回笔记（走 MCP 工具链）

## 安装

源码版安装请用 Node.js 24 运行 `npm ci`、`npm test` 和 `npm run build`。在思源桌面端依次打开「设置 → 集市 → 已下载 → 插件 → 安装本地包」，选择 `package.zip`。升级前先备份工作空间。上方下载链接指向最近的正式发布，版本可能不同。

### Codex CLI 与工具权限

- Ask 和 Agent 控制对话方式。实际写入权限由「Codex CLI → 运行模式」和用户的 Codex 工具授权共同决定。建议先用只读模式，在空白笔记本确认操作范围。
- 使用非默认端口时，请填写当前工作空间的 API 地址。按块引用只读取所选块，按文档引用才会导出全文。
- 非交互的 `codex exec` 无法在聊天中弹出工具授权。如果工具提示需要批准，请检查 [Codex 的 MCP 权限配置](https://developers.openai.com/codex/config-reference/)。仅为确实需要且信任的工具设置权限。插件不修改全局 Codex 配置。
- 本轮在思源桌面版 3.9.0、Linux Codex CLI 0.179.0 和 Windows CLI 0.177.3 下验证。桌面测试使用隔离笔记本和本地模拟模型。Windows 测试覆盖 CLI 启动、工具发现、续聊和中断。

## 使用

- 聊天区顶部可切换模式、模型、思考长度
- “拉取模型”从本地 Codex 配置读取模型列表
- “工具自检”可检查当前可用工具
- 右键菜单支持“提交给 Codex”，将选中文本/块加入引用上下文

## Git 同步

### 环境变量（可选）

- `SIYUAN_CODEX_GIT_CLI_PATH`：Git 可执行路径
- `SIYUAN_CODEX_GIT_REPO_DIR`：仓库目录
- `SIYUAN_CODEX_GIT_REMOTE_NAME`：远端名（默认 `origin`）
- `SIYUAN_CODEX_GIT_REMOTE_URL`：远端地址
- `SIYUAN_CODEX_GIT_BRANCH`：分支名
- `SIYUAN_CODEX_GIT_PULL_REBASE=1`：pull 使用 rebase
- `SIYUAN_CODEX_GIT_PULL_AUTOSTASH=1`：rebase pull 自动暂存（默认开启）
- `SIYUAN_CODEX_GIT_SYNC_SCOPE=notes|repo`：同步范围（`notes`=仅笔记）
- `SIYUAN_CODEX_GIT_AUTO_SYNC=1`：打开 Git 面板后自动执行 Auto Sync
- `SIYUAN_CODEX_GIT_COMMIT_MESSAGE`：自动提交信息

> 说明：插件默认禁用交互式鉴权，建议使用 SSH 或系统凭据管理器。

## Codex 图片工作流

推荐按下面顺序调用：

1. `siyuan_extract_page_images`（抓取网页图片 URL）
2. `siyuan_import_image_urls`（批量导入图片）
3. `siyuan_capture_webpage_screenshot`（网页截图入库）
4. `siyuan_insert_images_to_note`（写入指定笔记）

若 MCP 为只读模式，需先调整写权限。

## 最近版本摘要

- **v1.6.37**：引入 `copilot-tokens.scss`，统一聊天卡片与 Diff 弹窗核心样式 token（颜色/边框/圆角/间距/阴影）
- **v1.6.36**：Diff 弹窗增强（Split/Unified、行号、换行切换、上下文折叠、大 diff 性能优化）并补齐键盘可达性
- **v1.6.34**：新增“新消息提示 / 回到底部按钮”，并优化流式渲染阶段性能

完整变更请看 `CHANGELOG.md`。

## 开发与打包

```bash
npm ci
npm test
npm run build
```

- 构建目录：`dist/`
- 发布包：`package.zip`

## 更新日志

<https://github.com/lk251066/siyuan-copilot-codex/blob/main/CHANGELOG.md>

## 许可证

GPL-3.0

## 致谢

- SiYuan 插件模板：<https://github.com/siyuan-note/plugin-sample-vite-svelte>
- sy-f-misc：<https://github.com/frostime/sy-f-misc>
- Cherry Studio：<https://github.com/CherryHQ/cherry-studio>
