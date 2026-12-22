# SiYuan Copilot Codex

[![CI](https://github.com/lk251066/siyuan-copilot-codex/actions/workflows/ci.yml/badge.svg)](https://github.com/lk251066/siyuan-copilot-codex/actions/workflows/ci.yml)
[中文](README.md) · [English](README_en_US.md) · [Download](https://github.com/lk251066/siyuan-copilot-codex/releases/latest) · [Issues](https://github.com/lk251066/siyuan-copilot-codex/issues/new/choose) · [Contributing](CONTRIBUTING.md)

Use Ask on a selected note in SiYuan Desktop before trying Agent on a test notebook. Check `codex --version` and sign in first.

The development build reads both profile tables and top-level `profiles.fast.model` keys. A local entry does not guarantee provider access.

> Personal Codex-focused fork (Codex CLI only)  
> Repository: <https://github.com/lk251066/siyuan-copilot-codex>  
> Original project: <https://github.com/Achuan-2/siyuan-plugin-copilot>

## Overview

- Current version: `v1.6.39` (2026-12-22, source build)
- Codex CLI only (`ask` / `agent`)
- Model list is loaded from local config: `CODEX_HOME/config.toml` (fallback: `~/.codex/config.toml`)
- Keeps practical features: sessions, context references, attachments, MCP tool self-check
- Supports syncing system prompt with `AGENTS.md` in the current working directory (current workspace only)

## Core Features

- **Session history** Search local titles and session IDs with one or more terms. Press Enter to open the first match or Esc to clear the query, then close the list. Select all applies to visible results. Changing the query clears the selection.
- **Saving sessions** The first prompt is saved before the model runs, so you can reopen a cancelled chat. A failed migration keeps the original messages and retries on the next load. Check workspace sync or backups for older entries that already lack a body.
- **Send queue** Write your next message while waiting for a reply. Use Edit to take back a queued message once the composer is empty. If a preflight check fails, correct the settings and retry. Stopping the task or switching sessions clears pending items.
- **Chat + context**: switch mode/model/reasoning effort; right-click “Send to Codex” for fast context injection
- **Git Sync panel**: integrated `status / init / add / commit / pull / push`
- **Sync scope**: choose notes-only (`.sy + assets`) or whole repository
- **Safer pull**: rebase pull uses autostash by default to reduce local-change conflicts
- **Image workflow**: extract/import/capture images and insert them into notes via MCP tools

## Installation

For a source build, run `npm ci`, `npm test` and `npm run build` with Node.js 24. In SiYuan Desktop open Settings → Marketplace → Downloaded → Plugins → Install local package and select `package.zip`. Back up your workspace before upgrading. The download link above may point to an earlier release.

### Codex CLI and tool permissions

- Ask and Agent select the conversation style. The run mode and your Codex tool policy determine whether writes can succeed. Start read-only in an empty test notebook.
- Set the API address of the current workspace when using a non-default port. A block reference reads one block. A document reference exports the full note.
- Non-interactive `codex exec` cannot display an interactive approval prompt. If a tool requires approval, review [Codex MCP permissions](https://developers.openai.com/codex/config-reference/). Only authorize tools you trust and need. The plugin leaves global Codex settings alone.
- Desktop checks used SiYuan 3.9.0 and Linux Codex CLI 0.179.0 with an isolated notebook and a local model fixture. Windows checks used CLI 0.177.3 for command launch, tool discovery, resume and cancellation.

## Usage

- Switch mode, model, and reasoning effort in chat header
- “Fetch Models” reads model ids from local Codex config
- “Tool Check” validates currently available tools
- Right-click “Send to Codex” to add selected text/blocks to reference context

## Git Sync

### Optional Environment Variables

- `SIYUAN_CODEX_GIT_CLI_PATH`: git executable path
- `SIYUAN_CODEX_GIT_REPO_DIR`: repository directory
- `SIYUAN_CODEX_GIT_REMOTE_NAME`: remote name (default `origin`)
- `SIYUAN_CODEX_GIT_REMOTE_URL`: remote URL
- `SIYUAN_CODEX_GIT_BRANCH`: branch name
- `SIYUAN_CODEX_GIT_PULL_REBASE=1`: pull with rebase
- `SIYUAN_CODEX_GIT_PULL_AUTOSTASH=1`: autostash local changes for rebase pull (enabled by default)
- `SIYUAN_CODEX_GIT_SYNC_SCOPE=notes|repo`: sync scope (`notes` = notes-only)
- `SIYUAN_CODEX_GIT_AUTO_SYNC=1`: auto-run Auto Sync when opening Git Sync dialog
- `SIYUAN_CODEX_GIT_COMMIT_MESSAGE`: auto-commit message

> Note: interactive auth prompts are disabled by default; prefer SSH or a system credential helper.

## Codex Image Workflow

Recommended sequence:

1. `siyuan_extract_page_images` (extract image URLs from a webpage)
2. `siyuan_import_image_urls` (batch import external image URLs)
3. `siyuan_capture_webpage_screenshot` (capture screenshot and import)
4. `siyuan_insert_images_to_note` (insert images into a target note)

If MCP is in read-only mode, enable write permission first.

## Recent Release Highlights

- **v1.6.37**: introduced `copilot-tokens.scss` and unified key chat-card / diff-dialog styles into design tokens
- **v1.6.36**: enhanced Diff dialog (Split/Unified, line numbers, wrap toggle, collapsible context, large-diff optimization) and keyboard accessibility
- **v1.6.34**: added new-message / scroll-to-bottom UX and improved streaming rendering performance

For full details, see `CHANGELOG.md`.

## Development & Packaging

```bash
npm ci
npm test
npm run build
```

- Build output: `dist/`
- Release package: `package.zip`

## Changelog

<https://github.com/lk251066/siyuan-copilot-codex/blob/main/CHANGELOG.md>

## License

GPL-3.0

## Credits

- SiYuan plugin template: <https://github.com/siyuan-note/plugin-sample-vite-svelte>
- sy-f-misc: <https://github.com/frostime/sy-f-misc>
- Cherry Studio: <https://github.com/CherryHQ/cherry-studio>
