# Contributing to SiYuan Copilot Codex

This GPL-3.0 fork targets the Codex CLI. Keep changes separate from the original multi-provider plugin. Use Node 24 and run `npm ci`, `npm test` and `npm run build`. The build creates `package.zip`. Keep local credentials, notebooks and generated archives out of commits.

For desktop changes, use a disposable notebook. Test Ask, then Agent with a small reversible edit. Check cancellation, reopening and settings persistence. Report the SiYuan version, operating system, Codex version and which checks were actually run. Development and install scripts can copy files into a local SiYuan installation.

## 维护顺序

1. 每个提交验证模型配置、设置合并、消息队列、Git 预演、截图回退和安装包结构。
2. 更新 Codex CLI 或思源后，在测试笔记本复验提问、取消、重开和配置保留，记录实际版本。
3. 发布前逐项核对上游变化，保留 Codex 专用流程。更新插件和包版本、变更记录，再检查安装包。

Report bugs through [Issues](https://github.com/lk251066/siyuan-copilot-codex/issues/new/choose). Use [private reporting](SECURITY.md) for sensitive issues.
