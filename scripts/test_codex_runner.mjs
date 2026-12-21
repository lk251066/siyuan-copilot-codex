// Exercise the real subprocess boundary without a notebook, credentials or a remote model.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCodexExec, isCodexAnswer, codexToolFailed } from '../src/codex/codex-runner.ts';

globalThis.require = createRequire(import.meta.url);
assert.ok(isCodexAnswer({ type: 'agent_message', text: 'main answer' }));
assert.ok(isCodexAnswer({ type: 'assistant_message' }));
assert.ok(!isCodexAnswer({ type: 'agent_message', agent_id: 'worker' }));
assert.ok(codexToolFailed({ type: 'mcp_tool_call', status: 'failed', result: { content: [] }, error: null }));
assert.ok(codexToolFailed({ type: 'mcp_tool_call', status: 'cancelled' }));
assert.ok(codexToolFailed({ type: 'mcp_tool_call', result: { isError: true } }));
assert.ok(codexToolFailed({ type: 'mcp_tool_call', error: { message: 'approval unavailable' } }));
assert.ok(!codexToolFailed({ type: 'mcp_tool_call', status: 'completed', result: { content: [] } }));
const root = mkdtempSync(join(tmpdir(), "Codex 团队 & user's "));
const windows = process.platform === 'win32';
const script = join(root, 'fixture.cjs');
const cliPath = join(root, windows ? 'codex.cmd' : 'codex');
const mcpScriptPath = join(root, 'mcp & notes', 'index.cjs');
const prompt = '中文问答\nsecond line';
const token = 'fixture-only-value';
const options = { cliPath, workingDir: root, prompt, mcpScriptPath, siyuanApiToken: token };
const mock = String.raw`#!/usr/bin/env node
const args = process.argv.slice(2);
let body = '';
process.stdin.setEncoding('utf8').on('data', chunk => { body += chunk; }).on('end', () => {
    if (body.trim() === 'wait') {
        console.log(JSON.stringify({type:'ready'}));
        setInterval(() => {}, 1000);
        return;
    }
    console.log(JSON.stringify({ type: 'thread.started', thread_id: 'fixture-id', args, body,
        readonly: process.env.SIYUAN_MCP_READ_ONLY,
        gotToken: process.env.SIYUAN_API_TOKEN === 'fixture-only-value' }));
    const message = Buffer.from(JSON.stringify({type:'item.completed',item:{type:'agent_message',text:'中文🌱'}}));
    const split = message.indexOf(Buffer.from('中')) + 1;
    process.stdout.write(message.subarray(0, split));
    setTimeout(() => {
        process.stdout.end(message.subarray(split));
        process.stderr.end('单行诊断');
    }, 30);
});
`;

try {
    if (windows) {
        writeFileSync(script, mock);
        writeFileSync(cliPath, '@echo off\r\nnode "%~dp0fixture.cjs" %*\r\n');
    } else {
        writeFileSync(cliPath, mock, { mode: 0o755 });
    }
    for (const mode of ['read_only', 'workspace_write']) {
        const events = [];
        const stderr = [];
        const writable = mode === 'workspace_write';
        const handle = runCodexExec({
            ...options, runMode: mode, threadId: writable ? 'fixture-id' : undefined,
            modelOverride: 'fixture-model', reasoningEffort: 'high',
            onEvent: event => events.push(event), onStdErr: line => stderr.push(line),
        });
        const result = await handle.completed;
        assert.equal(result.exitCode, 0, stderr.join(' '));
        assert.equal(result.threadId, 'fixture-id');
        const [start, answer] = events;
        const { args } = start;
        assert.equal(start.readonly, writable ? '0' : '1');
        assert.equal(start.body, prompt + '\n');
        assert.equal(start.gotToken, true);
        assert.ok(!args.join(' ').includes(token));
        assert.deepEqual(args.slice(0, 9), ['exec', '--json', '--skip-git-repo-check', '-C', root,
            '--model', 'fixture-model', '-s', writable ? 'workspace-write' : 'read-only']);
        assert.ok(!args.some(value => value.startsWith('mcp_servers.siyuan.type=') || value === '--full-auto'));
        assert.ok(args.includes('mcp_servers.siyuan.args=' + JSON.stringify([mcpScriptPath])));
        assert.ok(args.includes("model_reasoning_effort='high'"));
        assert.deepEqual(args.slice(writable ? -3 : -1), writable ? ['resume', 'fixture-id', '-'] : ['-']);
        assert.equal(answer.item.text, '中文🌱');
        assert.deepEqual(stderr, ['单行诊断']);
        handle.abort(); // a late cancel must leave a completed process alone
    }

    let ready = false;
    const pending = runCodexExec({ ...options, prompt: 'wait', onEvent: event => {
        if (event.type === 'ready') {
            ready = true;
            pending.abort();
            pending.abort();
        }
    } });
    const timeout = setTimeout(() => pending.abort(), 12000);
    const stopped = await pending.completed;
    clearTimeout(timeout);
    assert.equal(ready, true);
    assert.notEqual(stopped.exitCode, 0);
    console.log('Codex CLI arguments, resume, UTF-8, read/write mode, cancellation and token handling passed.');
} finally {
    rmSync(root, { recursive: true, force: true });
}
