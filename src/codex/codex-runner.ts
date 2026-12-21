import spawn from 'cross-spawn';

export type CodexRunMode = 'read_only' | 'workspace_write' | 'fully_open';
export type CodexReasoningEffort = 'low' | 'medium' | 'high' | 'xhigh';

export interface CodexExecEvent {
    type: string;
    [key: string]: any;
}

// Codex uses agent_message for normal exec replies. Only separately identified
// delegates belong in the sub-agent timeline.
export function isCodexAnswer(item: CodexExecEvent): boolean {
    const type = String(item.type || '').toLowerCase();
    return type === 'assistant_message' || (type === 'agent_message' &&
        !item.agent_id && !item.agentId && !item.subagent_id && !item.subagentId &&
        !item.delegate_id && !item.delegateId);
}

export function codexToolFailed(item: CodexExecEvent): boolean {
    return ['failed', 'error', 'cancelled', 'canceled'].includes(String(item.status).toLowerCase()) ||
        Boolean(item.error || item.result?.isError || item.result?.is_error);
}

export interface RunCodexExecOptions {
    cliPath?: string;
    workingDir: string;
    prompt: string;
    mcpScriptPath?: string;
    threadId?: string;
    skipGitRepoCheck?: boolean;
    modelOverride?: string;
    reasoningEffort?: CodexReasoningEffort | '';
    runMode?: CodexRunMode;
    siyuanApiUrl?: string;
    siyuanApiToken?: string;
    onEvent?: (event: CodexExecEvent) => void;
    onStdErr?: (line: string) => void;
}

export interface RunCodexExecHandle {
    abort: () => void;
    completed: Promise<{ exitCode: number | null; signal: string | null; threadId?: string }>;
}

function nodeRequire<T = any>(id: string): T {
    const w = globalThis as any;
    if (w?.require && typeof w.require === 'function') {
        return w.require(id);
    }
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require(id);
}

function isWindows(): boolean {
    const p = (globalThis as any)?.process?.platform;
    return p === 'win32';
}

function isMac(): boolean {
    const p = (globalThis as any)?.process?.platform;
    return p === 'darwin';
}

function getPluginRootDir(): string {
    try {
        // In SiYuan plugin runtime (CJS), this usually points to the plugin directory.
        // eslint-disable-next-line no-undef
        if (typeof __dirname === 'string' && __dirname) return __dirname;
    } catch {
        // ignore
    }
    return (globalThis as any)?.process?.cwd?.() || '.';
}

export function getDefaultSiyuanMcpScriptPath(): string {
    const path = nodeRequire<typeof import('path')>('path');
    return path.join(getPluginRootDir(), 'mcp', 'siyuan-mcp', 'index.cjs');
}

function resolveMcpNodeCommand(): string {
    if (isWindows()) return 'node';
    if (!isMac()) return 'node';
    const fs = nodeRequire<typeof import('fs')>('fs');
    const preferred = ['/opt/homebrew/bin/node', '/usr/local/bin/node'];
    for (const p of preferred) {
        if (fs.existsSync(p)) return p;
    }
    return 'node';
}

function resolveCodexCliCommand(cliPathRaw: string | undefined): string {
    const configured = String(cliPathRaw || '').trim();
    if (configured) return configured;
    if (isWindows()) return 'codex';
    if (!isMac()) return 'codex';
    const fs = nodeRequire<typeof import('fs')>('fs');
    const preferred = [
        '/opt/homebrew/bin/codex',
        '/usr/local/bin/codex',
        '/Applications/Codex.app/Contents/Resources/codex',
        '/Applications/codex.app/Contents/Resources/codex',
        '/Applications/Codex.app/Contents/MacOS/codex',
        '/Applications/codex.app/Contents/MacOS/codex',
    ];
    for (const p of preferred) {
        if (fs.existsSync(p)) return p;
    }
    return 'codex';
}

function buildMcpOverrides(siyuanMcpScriptPath: string, nodeCmd: string): string[] {
    // A command selects stdio. Codex rejects a separate 'type' field.
    // JSON string escaping also produces TOML basic strings for file paths.
    return [
        `mcp_servers.siyuan.command=${JSON.stringify(nodeCmd)}`,
        `mcp_servers.siyuan.args=${JSON.stringify([siyuanMcpScriptPath])}`,
        // pass sensitive values via env var names (value stays in env, not CLI args)
        `mcp_servers.siyuan.env_vars=['SIYUAN_API_URL','SIYUAN_API_TOKEN','SIYUAN_MCP_READ_ONLY']`,
        'mcp_servers.siyuan.startup_timeout_sec=30',
        'mcp_servers.siyuan.enabled=true',
    ];
}

function buildRunModeArgs(runMode: CodexRunMode | undefined): string[] {
    const mode = runMode || 'read_only';
    if (mode === 'fully_open') {
        return ['--dangerously-bypass-approvals-and-sandbox'];
    }
    if (mode === 'workspace_write') {
        return ['-s', 'workspace-write'];
    }
    return ['-s', 'read-only'];
}

function normalizeReasoningEffort(value: unknown): CodexReasoningEffort | '' {
    const v = String(value || '').trim().toLowerCase();
    if (v === 'low' || v === 'medium' || v === 'high' || v === 'xhigh') {
        return v as CodexReasoningEffort;
    }
    return '';
}

function buildReasoningEffortOverrides(effortRaw: unknown): string[] {
    const effort = normalizeReasoningEffort(effortRaw);
    if (!effort) return [];
    return [`model_reasoning_effort='${effort}'`];
}

export function runCodexExec(options: RunCodexExecOptions): RunCodexExecHandle {
    const childProcess = nodeRequire<typeof import('child_process')>('child_process');

    const cliPath = resolveCodexCliCommand(options.cliPath);
    const skipGitRepoCheck = options.skipGitRepoCheck !== false;
    const runModeArgs = buildRunModeArgs(options.runMode);
    const reasoningOverrides = buildReasoningEffortOverrides(options.reasoningEffort);

    const siyuanMcpScriptPath =
        (options.mcpScriptPath || '').trim() || getDefaultSiyuanMcpScriptPath();
    const mcpNodeCmd = resolveMcpNodeCommand();
    console.info(`[Codex MCP] Using node command: ${mcpNodeCmd}`);
    const overrides = buildMcpOverrides(siyuanMcpScriptPath, mcpNodeCmd);

    const args: string[] = ['exec', '--json'];
    if (skipGitRepoCheck) args.push('--skip-git-repo-check');
    args.push('-C', options.workingDir);

    if (options.modelOverride && options.modelOverride.trim()) {
        args.push('--model', options.modelOverride.trim());
    }

    args.push(...runModeArgs);

    for (const o of [...overrides, ...reasoningOverrides]) {
        args.push('-c', o);
    }

    // Use stdin for prompt to avoid Windows command line length limits.
    if (options.threadId && options.threadId.trim()) {
        args.push('resume', options.threadId.trim(), '-');
    } else {
        args.push('-');
    }

    const env: Record<string, string> = { ...(globalThis as any)?.process?.env };
    if (options.siyuanApiUrl && options.siyuanApiUrl.trim()) {
        env.SIYUAN_API_URL = options.siyuanApiUrl.trim();
    }
    if (options.siyuanApiToken && options.siyuanApiToken.trim()) {
        env.SIYUAN_API_TOKEN = options.siyuanApiToken.trim();
    }
    env.SIYUAN_MCP_READ_ONLY = (options.runMode || 'read_only') === 'read_only' ? '1' : '0';

    const child = spawn(cliPath, args, {
        cwd: options.workingDir,
        env,
        // Only the Windows command shims need a shell. cross-spawn handles
        // quoting for those and keeps the argument vector intact elsewhere.
        detached: !isWindows(),
        windowsHide: true,
    });

    let closed = false;
    let stopTimer: ReturnType<typeof setTimeout> | undefined;
    let capturedThreadId: string | undefined = undefined;
    let aborted = false;

    const emitEvent = (ev: CodexExecEvent) => {
        try {
            if (ev?.type === 'thread.started') {
                capturedThreadId = ev.thread_id || ev.threadId || capturedThreadId;
            }
            options.onEvent?.(ev);
        } catch (e) {
            console.warn('Codex event handler failed:', e);
        }
    };

    // readline handles UTF-8 characters split across chunks and an unterminated last JSON line.
    const { createInterface } = nodeRequire<typeof import('readline')>('readline');
    if (child.stdout) createInterface({ input: child.stdout, crlfDelay: Infinity }).on('line', line => {
        if (!line.trim() || aborted) return;
        try {
            emitEvent(JSON.parse(line) as CodexExecEvent);
        } catch {
            options.onStdErr?.(line);
        }
    });
    if (child.stderr) createInterface({ input: child.stderr, crlfDelay: Infinity }).on('line', line => {
        if (line && !aborted) options.onStdErr?.(line);
    });
    child.stdin?.on('error', (error: Error) => {
        if (!aborted) options.onStdErr?.(error.message);
    });
    child.stdin?.end(options.prompt + '\n');

    const abort = () => {
        if (aborted || closed) return;
        aborted = true;
        if (!child.pid) return;
        if (isWindows()) {
            // Killing the shim before taskkill enumerates its children orphans the CLI.
            const killer = childProcess.spawn('taskkill.exe', ['/T', '/F', '/PID', String(child.pid)], {
                windowsHide: true,
                stdio: 'ignore',
            });
            killer.on('error', () => { if (!closed) child.kill(); });
            killer.on('close', code => { if (code !== 0 && !closed) child.kill(); });
        } else {
            // Interrupt the CLI first so it can close its thread writer before resume.
            // A wrapper that ignores Ctrl-C must not strand its descendants.
            const group = -child.pid;
            const signalGroup = (signal: NodeJS.Signals) => {
                if (closed) return;
                try {
                    nodeRequire<typeof import('process')>('process').kill(group, signal);
                } catch {
                    child.kill(signal);
                }
            };
            signalGroup('SIGINT');
            stopTimer = setTimeout(() => signalGroup('SIGKILL'), 4000);
        }
    };

    const completed = new Promise<{ exitCode: number | null; signal: string | null; threadId?: string }>(
        (resolve) => {
            child.on('close', (code: number | null, signal: string | null) => {
                closed = true;
                clearTimeout(stopTimer);
                resolve({ exitCode: code, signal, threadId: capturedThreadId });
            });
            child.on('error', (err: Error) => {
                closed = true;
                clearTimeout(stopTimer);
                if (!aborted) {
                    options.onStdErr?.(`Codex process error: ${err.message}`);
                }
                resolve({ exitCode: null, signal: null, threadId: capturedThreadId });
            });
        }
    );

    return { abort, completed };
}
