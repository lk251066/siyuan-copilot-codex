## v1.6.39 / 20261222

- 修复队列自动发送时覆盖输入框草稿的问题。支持取回编辑、发送前检查失败后重试，并处理中文输入法选词、连续点击、停止和切换会话。
- 在模型返回前保存首条消息，防止立即停止后留下只有标题的会话。旧会话迁移写入失败时保留原文，下次加载重试。打开正文缺失的记录不会中断当前任务。
- 会话历史支持按标题和会话 ID 组合筛选，保留置顶和时间排序。全选和批量删除只作用于当前结果。

## v1.6.38 / 20261221

- 修复近期 Codex CLI 拒绝 MCP 启动参数、工作区可写模式启动失败的问题。只读与工作区可写仍分别设置。
- 将主会话的 agent_message 显示为正文。保留跨数据块的中文字符和末尾没有换行的事件，改进失败信息及取消操作。
- 支持 Windows npm 启动脚本和含空格、单引号的目录。

- 修复按块读取时包含整篇文档、被拒绝的写入显示为已应用、取消后再次发送时发生会话占用的问题。
- 修复拉取模型时漏掉顶层 `profiles.fast.model` 等点分键的问题。
- 为 Windows 和 Linux 增加构建与回归检查，更新贡献与反馈入口。

## v1.6.37 / 20260216
- 🎨 P4（对标 VSCode Copilot Chat）：新增 `src/styles/copilot-tokens.scss`，将聊天消息卡片与 Diff 弹窗核心样式迁移到 token（颜色/边框/圆角/间距/阴影），保持现有交互与行为不变
- 🧩 P4 样式治理：`ai-sidebar.svelte` 引入 token 层，减少对 `--b3-theme-*` 的直接耦合，便于后续按区域继续迁移
- 🐛 Git 同步修复：`pull --rebase` 现在默认追加 `--autostash`，避免本地未暂存改动时出现 `cannot pull with rebase` 报错

## v1.6.36 / 20260216
- ✨ P3（对标 VSCode Copilot Chat）：Diff 弹窗增强（Split/Unified 切换/行号/默认 no-wrap + 横向滚动/wrap 切换/上下文折叠可展开，替代 slice 截断；大 diff 不冻结 UI；保留 git diff --no-index 优先与 copy patch）
- ⌨️ P1（键盘可用性）：Diff/GitSync/WebLink 等弹层支持 Esc 关闭与 Tab 焦点可见（focus-visible）
- 🌍 i18n：补齐 Diff 弹窗相关文案键

## v1.6.35 / 20260216
- ✨ P2（对标 VSCode Copilot Chat）：代码块工具条增强（语言标签非空才显示/复制/换行切换/长代码折叠展开）
- 🌍 i18n：补齐代码块工具条相关文案键

## v1.6.34 / 20260216
- ✨ P1（对标 VSCode Copilot Chat）：新增“新消息提示 / 回到底部”按钮，阅读历史时不再错过新消息
- 🛡️ 选区保护：在消息区选中文本时避免被流式输出打断/抢滚动
- ⚡️ 流式性能优化：减少流式阶段对消息容器的全量 DOM 扫描，降低滚动抖动与卡顿

## v1.6.33 / 20260216
- 🐛 Git 检测修复：Windows 下 Git 路径包含空格时不再误用 shell，避免 `git --version` 执行失败导致“未检测到 git”

## v1.6.32 / 20260216
- ✨ Git 同步范围：支持“仅笔记内容（.sy + assets）”与“整个仓库”切换；仅笔记模式下 Auto Sync/Add/Commit 不再 `git add -A` 全仓库

## v1.6.31 / 20260215
- 🐛 聊天滚动修复：向上滚动时暂停自动滚动，流式结束后补一次收尾滚动，减少滚动抖动
- 🧹 删除消息修复：删除消息组时连带删除关联的 tool 消息，避免残留
- ✨ Diff 强化：差异弹窗优先使用 `git diff --no-index`（失败回退内置 diff），并支持一键复制 patch
- ✨ Git 同步：聊天顶部新增 Git 同步对话框（status/init/add/commit/pull/push），支持配置仓库目录/remote/分支并展示执行日志

## v1.6.30 / 20260214
- 🛠️ 卸载清理补齐：`uninstall()` 现在会清理 `settings/webview-history/chat-sessions/prompts/agent-tools-config`，并递归删除 `/data/storage/petal/{namespace}/sessions|assets|webappIcon`（含历史命名目录）
- 🌍 i18n 一致性核对：`zh_CN` 与 `en_US` 递归键数量对齐（`612/612`），无缺失键
- 🧩 标识隔离：侧栏/页签类型改为 `codex-*` 命名（`codex-ai-chat-sidebar`、`codex-ai-chat-tab`、`codex-webapp-tab`），避免与原 Copilot 插件并存冲突
- 🧩 事件隔离：`提交给 Codex` 事件名改为基于插件名动态命名（`${pluginName}:add-chat-context`），并同步隔离 DOM 兜底菜单标记属性
- 🧩 WebView 隔离：共享会话分区改为 `persist:siyuan-copilot-codex-webapp-shared`，避免与同类插件共用分区
- 🌍 i18n 补齐：修复顶部拉取模型、图片查看器、附件复制提示等硬编码文案，补充中英文文案键
- 🌍 i18n 修复：`index.ts` 中迁移提示 fallback 改为英文，避免审查中“非 i18n 文案”问题
- 🛠️ 图片资源路径修复：MCP 图片上传默认写入 `assets` 目录，返回路径统一为 `/assets/...`，避免写到数据根目录导致笔记内图片异常
- 🛠️ 差异详情优化：点击思考/工具中的单次 Diff 时，详情仅展示变更相关片段（含省略行），不再铺满全文
- 🛠️ 聊天时间线优化：思考/工具中的 Diff 条目头部默认显示 `+/-` 行数（历史与流式一致）
- 🛠️ 修复文件级 Diff 展示：单项 Diff 改为“仅显示变更相关片段”，不再把整篇全文直接塞进卡片/弹窗
- 🛠️ 修复全局 Diff 合并：按文件先聚合同类编辑操作，再按操作级差异累计 `+/-` 行数，避免拼接全文导致统计和内容错位
- 🛠️ 修复插入场景 Diff 弹窗：仅新增内容时改为 `insert` 展示，不再误显示为 loading
- 🛠️ 图片抓取稳定性修复：`siyuan_extract_page_images` 增加瞬时网络错误重试与页面镜像兜底（`r.jina.ai`），并在返回中标注 `fallbackUsed` 与 `warnings`
- 🛡️ 图片下载校验增强：远程响应若非真实图片（如 `text/html` 错误页）将直接报错，避免把错误页面当图片写入资源库
- 🛠️ 截图文件修复：`siyuan_capture_webpage_screenshot` 回退到 `thum.io` 时修正 URL 拼接；截图文件名按真实 MIME 自动补齐扩展名
- 🛠️ MCP 进程收尾修复：stdin 关闭时等待在途请求处理完成后再退出，避免慢请求场景下响应丢失
- 🧹 聊天区下线“保存到笔记/编辑消息”按钮与对应逻辑、弹窗、样式，统一改为工具驱动写回
- ✨ MCP 新增 Codex 图片链路工具：`siyuan_import_image_urls`、`siyuan_extract_page_images`、`siyuan_capture_webpage_screenshot`、`siyuan_insert_images_to_note`
- 🎨 差异弹窗移除“对比模式/分栏模式”切换，仅保留分栏视图，并在分栏内按行高亮新增/删除
- 🗂️ 差异卡片颗粒度调整为“笔记文件”：工具/时间线差异按文件聚合展示，不再按块 ID 展示
- 🛠️ 新增块 ID 到笔记文件路径自动解析与缓存：缺少 `filePath` 时回填为 `notebook/path.sy`
- 🎨 更新插件封面图标：重绘 `icon.png` 与 `preview.png`，统一为 Codex 视觉风格
- 🎨 Execution 时间线中的 `Diff` 条目改为独立视觉样式（独立色条/标签/内容区），不再与 Thought/Tool 共用同一行样式
- 🛠️ 补齐 Codex 工具差异预览展示路径：历史 `Tool Calls` 与流式 `Tool Calls` 现在和 `Execution` 时间线一致，均支持“工具项下方内联差异预览（可展开/收起）+ Diff 弹窗”
- 🛠️ Codex 时间线新增独立 `Diff` 条目：编辑差异与 Thought/Search/Tool 同级按时序展示（Tool 完成后自动追加）
- 🎨 流式回复区新增常驻“运行中...”指示（省略号跳动），回复过程中底部持续可见
- 🧹 移除思考/搜索/工具内容“仅显示最近片段”截断逻辑，改为完整展示（含流式思考详情）
- 🔄 Codex 一次答复完整结束后自动刷新当前笔记页面（仅在收尾触发，不在流式中途触发）
- 🎨 最终差异区改为按文件聚合简表：仅显示文件名与差异行数（Δ/+/-），去掉聊天区双栏对比展示，保留按文件查看/应用/拒绝

## v1.6.28 / 20260212
- 🔄 Codex 模型列表来源切换为本地配置：读取 `~/.codex/config.toml` 与工作目录 `.codex/config.toml`，不再依赖远端模型接口
- ✨ 新增 Codex “思考长度”配置：支持 `low / medium / high / xhigh`，并在运行时透传 `model_reasoning_effort`
- 🛠️ 顶部模式/模型/思考长度改为持久化：选择后写入设置，重启插件后保持上次值
- 🧹 设置面板停用“平台管理”分组入口（Codex-only 下默认隐藏）
- 🛠️ 会话自动命名改为走 Codex CLI（不再依赖 OpenAI 接口）
- ✨ 会话自动命名新增独立“思考长度”选项，默认值为 `low`
- 🧹 移除插件清单中的 `funding` 赞赏码配置
- 🧹 平台管理中移除 `Achuan` 内置平台与相关帮助/引流文案
- 🧹 默认配置不再注入小程序预置链接，`webApps` 默认改为空数组
- 🛠️ 升级迁移补充：旧配置若使用 `Achuan`，自动回落到 `OpenAI`
- 🔗 `plugin.json.url` 更新为新仓库：`https://github.com/lk251066/siyuan-copilot-codex`

## v1.6.26 / 20260212
- 🏷️ 版本号与发布对齐：`plugin.json.version` 更新为 `1.6.26`
- 📝 README 安装路径修正为 `data/plugins/siyuan-copilot-codex`
- 🌍 重写英文 README，统一为 Codex-only 说明，移除旧版多模型描述

## v1.6.25 / 20260212
- 🛠️ 右键菜单再修复：事件总线注册改为多总线并行（`plugin.eventBus` / `app.eventBus` / `window.siyuan.eventBus`）
- 🛡️ 新增 DOM 兜底注入：当菜单事件在特定环境不触发时，仍可在右键菜单显示“提交给 Codex”
- 🎯 兜底行为支持：选中文本、块、文档树选中项自动识别并注入 Codex 引用

## v1.6.24 / 20260212
- 🏷️ 插件标识调整：`name` 改为 `siyuan-copilot-codex`
- 👤 作者信息调整：`author` 更新为 `lk251066`
- 📝 插件描述调整为“个人自用，Copilot 的 Codex 版，随缘更新”
- 🚀 发布开关调整：`disabledInPublish` 改为 `false`（可上架）

## v1.6.23 / 20260212
- 🛠️ 右键菜单兼容性修复：菜单事件同时兼容 `event.detail` 与直接 `detail` 结构，避免“提交给 Codex”在部分环境不显示
- 🛠️ 菜单注册增强：同时兼容 `plugin.eventBus` 与 `app.eventBus`，并在 `onLayoutReady` 再次兜底注册
- 🎨 优化聊天框右下角发送/终止按钮样式：改为独立圆形按钮，修复与 `b3-button` 样式冲突，强化终止态/禁用态

## v1.6.22 / 20260212
- ✨ 新增右键“提交给 Codex”：支持选中文本、文档树文档、块引用、文件注解引用直接加入 Codex 引用区
- 🧩 新增跨组件事件通道：`siyuan-copilot:add-chat-context`，右键入口与聊天侧栏解耦
- 🎨 选中文本以 `selection-时间戳.md` 形式注入“引用文件”，块/文档按上下文引用注入
- 🛡️ 增加事件去重保护，避免多实例侧栏重复消费同一右键请求
- 🌐 补充中英文文案：菜单项、成功提示、空选区与异常提示

## v1.6.21 / 20260212
- ✨ 新增系统提示词与工作目录 `AGENTS.md` 双向同步：仅作用于当前 `codexWorkingDir`，不读写全局文件
- 🛠️ 同步策略增强：启动时从 `AGENTS.md` 回填；保存设置时检测外部冲突，冲突时以文件为准
- ✨ 新增发送前轻量回拉：发送消息前刷新一次工作目录 `AGENTS.md`，保证会话提示词与文件一致
- 📄 首次缺失时自动生成融合版 `AGENTS.md`（调研流程 + 笔记流程 + SiYuan 块级回写规范）
- 🎨 Codex 模型选择改为下拉列表（设置页 + 聊天栏），不再使用可搜索输入框
- 🎨 优化聊天输入区与右下角发送/终止按钮样式：交互状态更清晰、移动端尺寸更协调
- 🛠️ 修复思考展示中的字面量 `\n`：展示前自动还原为真实换行
- 📝 重写 README：文档内容改为 Codex-only 使用说明，移除已下线功能描述并补齐排障指引
- 📝 优化工作目录 `AGENTS.md`：融合调研、知识沉淀、会议纪要与原子笔记流程
- 🔗 插件仓库绑定地址切换为 fork：`https://github.com/lk251066/siyuan-plugin-copilot`
- 📝 强化 `AGENTS.md` 可复原规范：外链必须保留，笔记需包含可独立复现的步骤与版本信息

## v1.6.20 / 20260212
- 🧹 进一步清理未使用代码：删除未引用组件 `ModelPreset.svelte`、`TranslateDialog.svelte`、`WebAppManager.svelte`
- 🧹 设置键精简：移除默认配置中的翻译/模型预设遗留键，升级时自动清理旧键
- 🛠️ Codex 模型鉴权收口：仅使用“平台管理 -> OpenAI”API Key，不再读取旧 `codexModelApiKey`
- 🎨 设置文案清理：移除已下线分组对应的多余文案键（网页小程序/翻译设置/多模型视图设置）

## v1.6.19 / 20260212
- 🧹 设置页精简：移除未使用分组（翻译设置、网页小程序、打赏页）
- 🧹 设置页“显示与操作”精简：移除多模型视图配置项，仅保留当前实际使用项
- 🎨 聊天输入区顶部移除“Codex 使用独立模型设置”提示文案
- 🎨 顶部 Codex 控件布局优化：缩小间距与输入宽度，保持一行显示更紧凑

## v1.6.18 / 20260212
- 🧹 移除 Codex 的 skills 功能：设置面板与聊天区中的 skills 选择/注入逻辑全部下线
- 🧹 清理已废弃的 skills 代码：删除 `codex-skills.ts` 与相关样式、状态管理代码
- 🛠️ 新增升级迁移：自动清理旧配置中的 `codexInjectSkillsOnThreadStart`、`codexSelectedSkills`
- 🎨 新增“原生上下文占用”显示：仅当 Codex 事件返回百分比时显示，不做插件侧估算与压缩

## v1.6.17 / 20260212
- 🧹 移除 Codex `profile` 配置：设置面板、聊天内联选项、运行参数与相关文案全部下线
- 🎨 聊天输入区上方选项优化：桌面端强制单行显示，超出宽度改为横向滚动，移动端保持换行
- 🎨 优化“思考中”展示：默认折叠流式思考内容，按需展开，减少消息下方大块空白
- 🛠️ 会话标题优化：首轮问答优先按用户输入自动生成标题（去除换行/空白），并保留原有重命名能力
- 🎨 Skills 选择面板增加提示：仅注入已勾选 skills，不勾选也可继续使用 Codex

## v1.6.16 / 20260212
- 🎨 聊天区样式优化：消息间距更紧凑、气泡宽度更合理、滚动条预留空间更稳定
- 🎨 代码块显示优化：统一正文/思考区代码块样式，修复相关样式选择器无效问题
- 🧹 清理 `ai-sidebar` 中未使用的翻译与小程序逻辑（状态、函数、初始化、事件分支）
- 🧹 清理 Codex-only 下未使用的切换函数与样式（`toggleCodexMode`、`ai-sidebar__codex-toggle`）

## v1.6.15 / 20260212
- 🎨 Codex 模型列表鉴权改为优先复用“平台管理 -> OpenAI”的 API Key，不再依赖独立输入
- 🎨 Codex 设置面板移除独立模型接口 Key 输入项，改为显示 OpenAI Key 配置状态
- 🛠️ 优化模型拉取逻辑：未配置 OpenAI Key 时不再发起无效请求，手动拉取时给出明确引导

## v1.6.14 / 20260212
- 🎨 清理 Codex-only 界面的旧提示词管理残留，底部仅保留 `skills` 选择器
- 🎨 优化思考流式展示：压缩连续空行并只保留最近片段，减少思考阶段消息下方空白
- 🛠️ 优化模型列表拉取提示：未填写 API Key 且接口鉴权失败时不再反复弹错误消息
- 🛠️ 设置页 Codex 面板增强滚动行为，避免内容超出后无法下滑查看

## v1.6.13 / 20260212
- 🎨 侧边栏切换为 Codex-only 交互：默认强制启用 Codex，禁用多模型流程
- 🎨 聊天区移除顶部翻译入口与小程序入口，底部“提示词”改为 `skills` 选择器（读取本地 `~/.codex/skills`）
- ✨ Codex 模型列表改为通过 `https://www.right.codes/codex/v1/models` 拉取，支持填写 API Key 后刷新
- 🎨 优化“思考中”显示：流式阶段改为紧凑文本预览，避免消息下方出现大面积空白

## v1.6.12 / 20260212
- 🎨 Codex 模式添加“工具自检”按钮，可直接回显当前挂载的 MCP 工具清单
- 🎨 Codex 工具自检改为真实调用插件内 `mcp/siyuan-mcp/index.cjs` 的 `tools/list`
- 🐛 修复 Codex 在部分环境下错误读取 `electron.asar/renderer` 路径导致找不到 `siyuan-mcp` 的问题

## v1.6.11 / 20260210
- 🎨 优化Markdown渲染任务列表样式

## v1.6.10 / 20260210
- 🎨交互输入输出语言，不交换textarea

## v1.6.9 / 20260210
- 🎨 webapp：顶栏支持谷歌搜索和bing搜索
- 🎨 webapp：添加devtools

## v1.6.8 / 20260209
- 🎨 网页图标存储在webappIcon文件夹下

## v1.6.7 / 20260210
- 🎨 webapp:优化链接打开监听
- 🎨 小程序添加页内搜索功能

## v1.6.6 / 20260209
- 🎨 网页小程序页签图标优化，支持打开新网页就加载新图标
- 🎨 webapp 记录浏览历史，支持输入文字快速进入历史页面
- 🎨 点击思源笔记中的 https 链接时，支持在内置 WebView 标签页中打开
## v1.6.5/ 20260209
- 🎨网页小程序优化，接近浏览器体验
  - 支持快捷键前进后退
  - 支持按Ctrl+Click在新标签页打开
  - 支持复制标签页
## v1.6.0 / 20260207
- ✨ 小程序功能
- ✨ 翻译对话框功能
- ✨ 支持网页链接获取内容
- 🎨 对于gemini模型支持开启模型联网能力
- 🎨 优化平台模型设置界面
- 🎨 多选模型也支持设置模型思考
- 🎨 添加模型时，需要根据模型名称，自动添加模型能力
- 🎨 预设默认不设置temperature
- 🎨 支持设置多模型默认视图为页签视图还是卡片视图
- 🎨 多模型采纳回答后也支持切换视图
## v1.5.3 / 20260206
- 🎨 预设点击设置模型，模型的弹窗位置优化，避免超出屏幕范围
- 🎨 多模型采纳回答后也支持切换视图
- 🎨 支持设置多模型默认视图为页签视图还是卡片视图
- 🎨 对于gemini-3-pro-模型，ai-sidebar__thinking-effort-select应该只能选择默认、低和高

## v1.5.2 / 20260205
- 🎨 Auto-rename 只在用户发出消息之后重命名，放弃ai回复后又再重命名

## v1.5.1 / 20260205
- 🎨 优化预设交互

## v1.5.0 / 20260205
- 🎨 V3 API移除内置平台，添加Achuan-2 API
- 🎨 生图优化，兼容生图如果图片是base64，自动保存为图片
## v1.4.0 / 20260204
- 🎨 单模型和多模型合并为一个组件
- 🎨 优化窄窗口布局

## v1.3.1 / 20260131
- 🎨 模型默认思考改为low（Gemini 3 Pro 只支持low和high，没有medium）

## v1.3.0 / 20260131
- 🎨 优化预设交互：支持模型搜索、预设搜索
- 🎨 多选模型：一个模型支持多次选择

## v1.2.0 / 20260131
- 🎨 如果模型预设没有开启temperature，默认使用平台设置的模型temperature
- 🎨 平台的模型自定义参数默认折叠
- 🎨 重新生成改进：重新生成始终采用用户选择的多模型或单模型方案，感谢[@lisontowind](https://github.com/lisontowind)
- 🎨 公式转义允许 $ 后面紧跟数字，如果输入价格之类的需要手动转义，感谢[@lisontowind](https://github.com/lisontowind)
- 🎨 修复代码块和公式混合复制，感谢[@lisontowind](https://github.com/lisontowind)
- 🎨 改进模型预设选择交互：直接弹出预设列表进行选择和修改
- 🎨 调用AI生成标题使用模型设置的temperature
- 🎨 AI还没生成内容有等待效果
- 🎨 每个session使用putfile单独存储为json文件sessions/sessionsID.json
- 🎨 图片附件保存为图片，不使用base64存储，减少session.json体积




## v1.1.0 / 20260121
- 🎨 支持公式复制 ([#102](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/102))，感谢[@lisontowind](https://github.com/lisontowind)


## v1.0.0 / 20260118
- 🎨 预设多选模型支持设置模型顺序
- 🎨 输入框禁用拼写检查
- 📝 更新README

## v0.9.2 / 20251227
- 🎨 添加删除提示词功能 ([#95](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/95)),感谢[MaplumeX](https://github.com/MaplumeX)贡献
- 🎨 优化上下文拖动



## v0.9.1 / 20251221
- 🎨 json支持检查，格式化和嵌套 ([#87](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/87))
- 🐛 修复部分回复无法显示问题 ([#89](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/89))



## v0.9.0 / 20251217 
- 🎨 agent添加数据库工具 [#60](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/60)
- 🎨 agent 模式支持获取块属性和设置块属性功能  [#84](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/84)
- 🎨 新增对 DeepSeek V3.2思考中工具调用 的支持，避免在agent模式下返回报错——推理内容缺失 ([#83](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/83))，感谢[@zx2021210538](https://github.com/zx2021210538)贡献
- 🎨 agent添加获取文档树工具
- 🎨 agent模式的调用工具默认折叠，但是展开查看工具调用参数和结果默认展开
- 🎨 预设支持拖动排序
- 🐛 thinking模式报错问题
- 🐛 Failed to initialize KaTeX [#85](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/85)
- 🐛 i18n数据不可用，使用key作为后备: toolbar.aiChat
- 🐛 多模型回答，不会自动重命名会话标题 [#82](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/82)

## v0.8.0 / 20251213 预设支持选择模型，支持根据场景快速切换模型

- 🎨添加预设模型功能，设置不同场景快速选择模型 [#73](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/73)


## v0.7.0 / 20251212

- ✨ 右键支持选中文本，选择是复制Markdown、纯文本还是富文本，默认选中文本复制是Markdown #80
  - 🎨多模型回答没选择答案时也支持复制纯文本和富文本，不显示其他按钮
- 🎨改进模型预设：选择预设支持在聊天框显示名称 ([#81](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/81))，感谢[@B3000Kcn](https://github.com/B3000Kcn)贡献
- 🎨改进模型预设：temperatue添加一个checkbox，选择是否开启调整，如果关闭，则不应用预设的temperature值
- 🎨支持会话重命名标题，支持AI自动设置标题  [#57](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/57)
- 🐛copilot 初始化hljs，会错误影响third-languages.js注册 [#76](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/76)




## v0.6.0 / 20251203

- ✨添加思考模式快速切换按钮 [#69](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/69)
- 🎨支持Gemini openAI格式thinking
- 🎨支持Claude openAI格式thinking
- 🎨数学公式居中
- 🎨多选模型提问代码块样式优化
- 🐛路径保存多出笔记本路径 [#58](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/58)
- 🐛 拖动文档会错误选择其他文档 [#63](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/63)
- 🐛代码块高亮初始化优化 [#72](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/72)
- 🐛 多选模型回答代码块丢失高亮 [#59](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/59)
- 🐛拖动多模型模型排序，会意外触发拖动上下文 [#70](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/70)


## v0.5.1 / 20251123
- ♻️ refactor(api): 支持多种响应格式以获取模型 [#26](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/26)

- 尝试多种可能的响应格式以支持自定义API
- 处理不同格式的model对象

## v0.5.0 /20251116
- 🎨优化多模型回答思考过程不显示
- ♻️ 把侧栏注册放在onLayoutRead

## v0.4.9 / 20251115
- 🐛 预设保存优化 [#54](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/54)

## v0.4.8 / 20251115
- 🐛 多模型回答：连续对话没有包含上次选择的回答 #53
- 🐛 网页版本无法直接打开回答中的思源块链接
- ✨ feat(工具): 添加 appendParentID 参数以支持后置子块插入（比如给文档末尾插入块）
## v0.4.7 / 20251114

- ✨ 多模型回答，在选定答案之前，支持重新生成  [#50](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/50)

## v0.4.6 / 20251110
- 🎨 多模型选择的dropdown，支持调整选中模型的顺序，来更改显示多模型回答的顺序
- 🐛 代码块第一行会被错误隐藏 [#47](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/47)


## v0.4.5/ 20251110

- 🐛 fix(复制功能): 优化插件内复制行为
  - 仅在插件消息容器内处理复制，避免影响全局复制
  - 确保选区位于消息内容元素内
  - 保留默认复制行为当消息容器不存在

## v0.4.4 / 20251110
- 💄 多模型dropdown窗口优化 [#44](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/44)
- 🐛 多模型回答无法终止 [#43](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/43)

## v0.4.3 / 20251110
- 🐛 错误遗漏V3 API的模型

## v0.4.2 / 20251110
- 🎨 点击查看历史对话的内容，要跳到最开头，目前默认是最末尾 [#42](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/42)
- 🎨 上下文消息添加复制按钮 [#41](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/41)

## v0.4.1 / 20251109

- 🎨 思考过程默认折叠 [[[#40](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/40)](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/40)](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/40)
- 🎨 顶栏添加打开全屏按钮 [[#39](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/39)](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/39)
- 🎨 优化多模型响应显示方式


## v0.4.0 / 20251109

- ✨ 聊天框下方添加一个模型设置按钮

  - 使用iconEdit图标、
  - 每个设置有checkbox进行开关
  - 支持设置上下文数
  - 支持临时修改模型Temperature
  - 支持临时修改系统提示词
  - 支持保存预设和加载某个预设
- ✨ feat(会话管理): 添加批量删除会话功能

  - 实现多选模式，允许用户选择多个会话
  - 添加全选/取消全选功能
  - 提供批量删除选中会话的操作
  - 更新会话列表以避免多页签覆盖问题
- 🎨 优化多页签问答的聊天历史记录保存问题 [#28](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/28)
- 🎨 多模型问答优化 [#37](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/37)

  - 多模型回答的复制按钮优化：复制当前页签查看的模型回答
  - 重新生成优化：如果选了多模型回答，重新生成还是要用多模型回答
- 🎨 鼠标划选弹窗需要转Markdown [#36](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/36)
- 💄 消息内容从.protyle改为b3-typography类 [#38](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/38)

## v0.3.2 / 20251108  

- 🎨模型搜索优化
  1. 模型搜索，点击添加，不清空搜索关键词，方便添加多个模型
  2. 模型搜索支持空格并集搜索，比如搜索gemini 2.5，可以搜索gemini-2.5
  3. 模型搜索去重
- ✨ 平台增加完全自定义URL功能 [#26](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/26)
- 🎨 内置平台优化 [#33](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/33)
  - 内置平台添加平台链接，支持点击跳转到内置平台的平台页面
  - 添加V3 API，并添加我的邀请链接：https://api.gpt.ge/register?aff=fQIZ
  - 内置平台添加kimi（moonshot）
## v0.3.1 / 20251108

- ♻️ 修复无法跨块多选内容复制 [#34](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/34)
- 🎨 编辑提示词不要显示「已保存提示词」 [#31](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/31)
- 💄 添加提示词的按钮icon优化 [#32](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/32)
- 🔥 聊天窗口去除左上角的名称 [#30](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/30)
- ✨ 选择多模型`需要显示已选用的模型名称 [#29](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/29)
- 🐛 工具列表错误添加一级标题 [#27](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/27)


## v0.3.0 / 20251107

- ✨ Copilot支持保存聊天会话到文件
- ✨ 历史对话支持右键菜单 [#23](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/23)
  - 导出到文件
  - 钉住/取消钉住：钉住之后置顶，置顶状态需要持久化
- ✨ feat(ai): 添加在新窗口和标签页打开AI功能
- ✨ agent模式，拖动文档为上下文只给ai传递块ID
  - agent模式，拖动文档到上下文只给ai传递文档块ID（拖动块还是获取kramdown给AI）

  - 切换不同模式，之前已经添加到聊天框上方的上下文中的块和文档策略也要即时更新
    - ask模式：获取Markdown
     - edit模式：获取kramdown
     - agent模式：拖动文档到上下文只给ai传递文档块ID（拖动块还是获取kramdown给AI）

## v0.2.3 / 20251107

- 🎨 sql 查询优化: 更新 SQL 查询文档和移除不必要的安全检查代码
- 🎨 优化对话的选中部分复制，复制为Markdown
- 🎨 为思源块引用链接添加点击事件



## v0.2.2 / 20251107
- ✨ 支持多模型对话 [#22](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/22)
- ✨ 图片和文件显示在对话下面，放在上下文内容里面 [#20](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/20)
- 📝 docs(工具文档): 更新思源笔记工具的使用说明


## v0.2.1 / 20251107

- 🎨 重构添加上下文逻辑 [#15](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/15)

  修改上下文逻辑
  - 目前的逻辑：上下文每次移到最新的对话，感觉还是固定在第一次会话好了
  - 可以参考Github Copilot的逻辑，改为当前上下文而不是全局上下文逻辑
    - 添加上下文，在聊天框显示
    - 发送消息，上下文会直接跟着发送的对话发送，不一直显示在聊天框方式，在用户提问的下面的上下文依然可以点击跳转
- ✨ 支持拖动块上传图片 [#14](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/14)
- 🐛 增强 API 请求错误信息的捕获和显示
- ✨ 添加消息右键菜单：可以选择复制、编辑、编辑、重新生成

## v0.2.0 / 20251106

- ✨ 新增agent模式 [#9](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/9)


## v0.1.2 / 20251106

- 以/结尾忽略v1版本，以# 强制使用输入地址实现逻辑优化

  - 输入[https/
      text.pollinations.ai/openai/]，应该用[https://text.pollinations.ai/openai/models]进
      型搜索，以及[https://text.pollinations.ai/openai/chat/completions]进行聊天
  - 输入[https/
      text.pollinations.ai/openai#]，应该用[https://text.pollinations.ai/openai]进行
      型搜索，以及[https://text.pollinations.ai/openai]进行聊天


## v0.1.1 / 20251106
- ⌥⌘C(Ctrl+Alt+C) 快捷键打开AI聊天窗口

 

## v0.1.0 / 20251106

- ✨多选拖动块也支持批量添加到上下文
- ✨创建新自定义平台后，默认选中新建的平台，方便进行设置
- ✨选择平台、新建平台不要影响当前已经选中的模型，目前切换选中平台会影响模型，只有删除平台且这个平台的模型是当前选中的模型才影响
- ✨内置平台API地址输入框隐藏

---

- ✨ Support adding multiple selected dragged blocks to context
- ✨ After creating a new custom platform, the newly created platform is selected by default for easy configuration
- ✨ Selecting a platform should not affect the currently selected model. Currently, switching the selected platform affects the model. It is hoped that deleting a platform will only affect the current selected model if that platform's model is the currently selected one.
- ✨ Hide the built-in platform API address input box


## v0.0.9 / 20251106

- ✨ 支持多选文档添加到上下文
- ✨ 思源笔记添加一个工具栏按钮，支持点击之后根据选择的文字进行AI问答，支持多轮问答，问答使用弹窗
- ✨ 搜索文档未输入关键词默认显示当前文档，支持添加到上下文

---

- ✨ Support adding multiple selected documents to context
- ✨ Add a toolbar button in SiYuan Note to support AI Q&A based on
- ✨ When searching documents, if no keywords are entered, the current document is displayed by default, and it can be added to the context

## v0.0.8 / 20251105

- 支持AI修改思源笔记内容
  - 支持基于对思源笔记块内容进行直接修改、新增块
  - 支持自动批准编辑
  - 支持查看更改情况
  - 支持AI修改后撤回

---

- Support AI modification of SiYuan Note content
  - Support direct modification and adding new blocks based on SiYuan Note block content
  - Support automatic approval for edits
  - Support viewing changes
  - Support undoing AI modifications

## v0.0.7 / 20251105

- 🎨 参考cherrystudio优化API地址提示 [#7](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/7)
- 🎨 历史对话需要保存上下文文档信息 [#2](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/2)
- 🎨 每次聊天自动保存当前会话 #3
- 📝 文档添加V3 API邀请链接、用爱发电 [#5](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/5)

---

- 🎨 Optimize API address prompt based on cherrystudio [#7](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/7)
- 🎨 Historical conversations need to save context document information [#2](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/2)
- 🎨 Auto-save current session for each chat #3
- 📝 Add V3 API invitation link and "powered by love" to the documentation [#5](https://github.com/Achuan-2/siyuan-plugin-copilot/issues/5)

## v0.0.6 / 20241104

- 🎨 细节优化
- 🎨 支持Gemini 2.5模型thinking
- 🎨 如果ai对话报错，报错消息也作为消息返回，这样就可以按刷新按钮重新生成消息
- 🐛如果添加了上下文内容，生成消息后，点击刷新，会不会携带上下文信息重新生成

---

- 🎨 Detail optimization
- 🎨 Support for Gemini 2.5 model thinking
- 🎨 If an AI conversation reports an error, the error message is also returned as a message, allowing the refresh button to regenerate the message
- 🐛 If context content is added, after generating a message, clicking refresh will carry the context information
  
## v0.0.4 / 20241103

- ✨ feat(数学公式): 添加数学公式渲染功能
  - 数学公式优化自动把`\[...\]`替换为`$$...$$`和`\(...\)`替换为`$..$`
  - 使用思源自带 KaTeX 渲染数学公式

---

- ✨ feat(math formulas): Added math formula rendering functionality
  - Math formula optimization automatically replaces `\[...\]` with `$...$` and `\(...\)` with `$...$`
  - Use SiYuan's built-in KaTeX to render math formulas

## v0.0.3 / 20251103

- 🎉 初次提交

---

- 🎉 first commit
