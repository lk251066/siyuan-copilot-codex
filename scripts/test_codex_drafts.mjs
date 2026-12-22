import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

// Execute the actual Svelte send handlers with only the desktop and CLI boundaries mocked.
const source = readFileSync('src/ai-sidebar.svelte', 'utf8').split('<script lang="ts">')[1].split('</script>')[0];
const ast = ts.createSourceFile('sidebar.ts', source, ts.ScriptTarget.Latest, true);
const functions = [
    'hasComposedPayloadForSend', 'cloneAttachment', 'cloneContextDoc',
    'enqueueCurrentDraftForCodex', 'restoreQueuedCodexSendDraft', 'removeQueuedCodexSendDraft',
    'clearQueuedCodexSendDrafts', 'processQueuedCodexSends', 'prepareSend', 'sendMessage',
    'handleKeydown', 'stopSessionSends', 'abortMessage',
    'saveFirstMessage', 'saveCurrentSession', 'saveSessions', 'loadSessions',
    'loadSession', 'readSessionMessages', 'generateSessionTitleFromText', 'generateSessionTitle',
    'normalizeSessionTitle', 'getMessageText', 'migrateSessions',
];
const selected = ast.statements.filter(s => ts.isFunctionDeclaration(s) && functions.includes(s.name?.text));
assert.equal(selected.length, functions.length);
const js = ts.transpileModule(selected.map(s => s.getText(ast)).join('\n'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
}).outputText;

function sidebar() {
    const sent = [];
    const ctx = {
        sent, AbortController, currentInput: '', currentAttachments: [], contextDocuments: [],
        queuedCodexSendDrafts: [], isProcessingQueuedCodexSend: false, isPreparingSend: false,
        sendEpoch: 0, isLoading: false, isWaitingForAnswerSelection: false, currentSessionId: 'test',
        messages: [], chatMode: 'ask', plugin: {}, textareaElement: null,
        Blob, sessions: [], sessionSaveTail: Promise.resolve(), sessionLoadRequest: 0,
        autoRenameSession() {}, console: { error() {}, log() {} },
        settings: { dataTransfer: { sessionData: true }, codexEnabled: true, codexWorkingDir: 'test', sendMessageShortcut: 'enter' },
        t: key => key, pushMsg() {}, pushErrMsg() {}, tick: async () => {},
        nodeRequireForSidebar: () => ({ existsSync: () => true }),
        resolveSiyuanMcpScriptPath: () => ({ scriptPath: 'mock' }),
        scrollToBottom: async () => {},
        contextMarkdown: async id => ({ content: 'fresh-' + id }),
        sendMessageWithCodex: async params => { sent.push(params); },
    };
    runInNewContext(js, ctx);
    return ctx;
}

{
    const s = sidebar();
    s.isLoading = true;
    s.currentInput = '  queued text  ';
    s.currentAttachments = [{ name: 'first.txt' }];
    s.contextDocuments = [{ id: 'first', type: 'block' }];
    await s.sendMessage();
    s.currentInput = 'next queued';
    await s.sendMessage();
    s.currentInput = 'do not send this';
    s.currentAttachments = [{ name: 'unsent.txt' }];
    s.contextDocuments = [{ id: 'unsent', type: 'doc' }];
    s.isLoading = false;
    await Promise.all([s.processQueuedCodexSends(), s.processQueuedCodexSends()]);
    assert.deepEqual(s.sent.map(x => x.userContent), ['queued text', 'next queued']);
    assert.equal(s.sent[0].attachments[0].name, 'first.txt');
    assert.equal(s.sent[0].contextDocs[0].content, 'fresh-first');
    assert.equal(s.sent[1].attachments, undefined);
    assert.equal(s.sent[1].contextDocs.length, 0);
    assert.equal(s.currentInput, 'do not send this');
    assert.equal(s.currentAttachments[0].name, 'unsent.txt');
    assert.equal(s.contextDocuments[0].id, 'unsent');
}

{
    const s = sidebar();
    s.currentInput = '  edit me\n';
    s.currentAttachments = [{ name: 'sample.txt' }];
    s.contextDocuments = [{ id: 'context' }];
    s.enqueueCurrentDraftForCodex();
    const id = s.queuedCodexSendDrafts[0].id;
    for (const busy of [{ currentInput: ' ' }, { currentAttachments: [{}] }, { contextDocuments: [{}] }]) {
        Object.assign(s, busy);
        await s.restoreQueuedCodexSendDraft(id);
        assert.equal(s.queuedCodexSendDrafts.length, 1);
        Object.assign(s, { currentInput: '', currentAttachments: [], contextDocuments: [] });
    }
    await s.restoreQueuedCodexSendDraft(id);
    assert.equal(s.currentInput, '  edit me\n');
    assert.equal(s.currentAttachments[0].name, 'sample.txt');
    assert.equal(s.contextDocuments[0].id, 'context');
    assert.equal(s.queuedCodexSendDrafts.length, 0);
}

{
    const s = sidebar();
    s.currentAttachments = [{ name: 'attachment only' }];
    s.enqueueCurrentDraftForCodex();
    s.settings.codexWorkingDir = '';
    await s.processQueuedCodexSends();
    assert.equal(s.sent.length, 0);
    assert.equal(s.queuedCodexSendDrafts.length, 1);
    s.settings.codexWorkingDir = 'test';
    await s.processQueuedCodexSends();
    assert.equal(s.sent[0].attachments[0].name, 'attachment only');
    assert.equal(s.queuedCodexSendDrafts.length, 0);
}

for (const action of ['remove', 'edit', 'switch']) {
    const s = sidebar();
    s.currentInput = 'waiting for context';
    s.contextDocuments = [{ id: 'slow' }];
    s.enqueueCurrentDraftForCodex();
    const id = s.queuedCodexSendDrafts[0].id;
    const gate = Promise.withResolvers();
    s.contextMarkdown = () => gate.promise;
    const run = s.processQueuedCodexSends();
    if (action === 'edit') await s.restoreQueuedCodexSendDraft(id);
    if (action === 'remove') s.removeQueuedCodexSendDraft(id);
    if (action === 'switch') s.stopSessionSends();
    gate.resolve({ content: 'after cancellation' });
    await run;
    assert.equal(s.sent.length, 0);
    assert.equal(s.queuedCodexSendDrafts.length, 0);
    if (action === 'edit') assert.equal(s.currentInput, 'waiting for context');
}

{
    const s = sidebar();
    s.currentInput = 'first';
    const gate = Promise.withResolvers();
    s.plugin.syncSystemPromptFromWorkingDirAgentsFile = () => gate.promise;
    const run = s.sendMessage();
    await s.sendMessage();
    s.currentInput = 'still typing';
    s.currentAttachments = [{ name: 'new' }];
    gate.resolve();
    await run;
    assert.deepEqual(s.sent.map(x => x.userContent), ['first']);
    assert.equal(s.currentInput, 'still typing');
    assert.equal(s.currentAttachments[0].name, 'new');
    let sends = 0;
    s.handleSendButtonClick = () => sends++;
    s.handleKeydown({ key: 'Enter', isComposing: true });
    s.handleKeydown({ key: 'Enter', keyCode: 229 });
    assert.equal(sends, 0);
    s.handleKeydown({ key: 'Enter', preventDefault() {} });
    assert.equal(sends, 1);
}

console.log('[drafts] OK: FIFO, independent editor, restore, retry, cancellation, double submit and IME');

function withStorage() {
    const s = sidebar();
    const order = [];
    let index = { sessions: [] };
    const files = new Map();
    s.currentSessionId = '';
    s.plugin.loadData = async () => structuredClone(index);
    s.plugin.saveData = async (name, next) => {
        assert.equal(name, 'chat-sessions.json');
        order.push('index');
        index = structuredClone(next);
    };
    s.putFile = async (path, dir, file) => {
        assert.equal(dir, false);
        order.push('body');
        files.set(path, file);
        return true;
    };
    s.getFileBlob = async path => files.get(path);
    return { s, order, files, index: () => index.sessions };
}

{
    const { s, order, index } = withStorage();
    s.currentInput = 'first question';
    s.sendMessageWithCodex = async () => {
        order.push('CLI');
        s.abortMessage();
    };
    await s.sendMessage();
    assert.deepEqual(order, ['body', 'index', 'CLI']);
    assert.equal(index()[0].messageCount, 1);
    assert.equal(index()[0].title, 'first question');
    assert.equal((await s.readSessionMessages(index()[0]))[0].content, 'first question');
}

{
    const { s, index, files } = withStorage();
    s.messages = [{ role: 'user', content: 'slow', attachments: [{ path: 'assets/a', data: 'blob:local' }] }];
    const gate = Promise.withResolvers();
    const write = s.putFile;
    s.putFile = async (...args) => { await gate.promise; return write(...args); };
    const first = s.saveCurrentSession(true);
    s.messages = [...s.messages, { role: 'assistant', content: 'later reply' }];
    s.hasUnsavedChanges = true;
    const second = s.saveCurrentSession(true);
    assert.equal(index().length, 0);
    gate.resolve();
    assert.equal(await first, true);
    assert.equal(s.hasUnsavedChanges, true);
    assert.equal(await second, true);
    assert.equal(files.size, 1);
    assert.equal(index().length, 1);
    assert.equal(index()[0].messageCount, 2);
    const body = await s.readSessionMessages(index()[0]);
    assert.equal(body[1].content, 'later reply');
    assert.equal(body[0].attachments[0].data, '');
    assert.equal(s.messages[0].attachments[0].data, 'blob:local');
}

for (const failure of ['body', 'load', 'index']) {
    const { s, index } = withStorage();
    s.messages = [{ role: 'user', content: 'keep me' }];
    s.hasUnsavedChanges = true;
    const write = s.putFile;
    const { loadData, saveData } = s.plugin;
    if (failure === 'body') s.putFile = async () => null;
    if (failure === 'load') s.plugin.loadData = async () => { throw Error('read'); };
    if (failure === 'index') s.plugin.saveData = async () => { throw Error('write'); };
    assert.equal(await s.saveCurrentSession(), false);
    assert.equal(s.hasUnsavedChanges, true);
    assert.equal(index().length, 0);
    Object.assign(s.plugin, { loadData, saveData });
    s.putFile = write;
    assert.equal(await s.saveCurrentSession(), true);
    assert.equal(index().length, 1);
    assert.equal(s.hasUnsavedChanges, false);
}

for (const file of [null, new Blob(['bad JSON']), new Blob(['{}']), new Blob(['{"messages":[null]}']), new Blob(['{"messages":[]}'])]) {
    const { s } = withStorage();
    s.sessions = [{ id: 'missing', messageCount: 1 }];
    s.getFileBlob = async () => file;
    s.currentSessionId = 'active';
    s.currentInput = 'queued';
    s.enqueueCurrentDraftForCodex();
    s.currentInput = 'still typing';
    s.isLoading = true;
    s.abortController = s.activeCodexController = new AbortController();
    await s.loadSession('missing');
    assert.equal(s.currentSessionId, 'active');
    assert.equal(s.currentInput, 'still typing');
    assert.equal(s.abortController.signal.aborted, false);
    assert.equal(s.queuedCodexSendDrafts.length, 1);
}
console.log('[sessions] OK: first prompt, save ordering, failures, retries and unreadable histories');

{
    const { s, index } = withStorage();
    const legacy = ['one', 'two'].map(id => ({ id, title: id, messages: [{ role: 'user', content: id }] }));
    await s.plugin.saveData('chat-sessions.json', { sessions: legacy });
    s.plugin.saveSettings = async () => {};
    s.settings.dataTransfer.sessionData = false;
    const write = s.putFile;
    s.putFile = async (path, dir, blob) => dir || (path.endsWith('/two.json') ? null : write(path, dir, blob));
    await s.loadSessions();
    assert.equal(s.settings.dataTransfer.sessionData, false);
    assert.equal(index()[0].messages, undefined);
    assert.deepEqual(index()[1].messages, legacy[1].messages);
    await s.saveSessions();
    assert.deepEqual(index()[1].messages, legacy[1].messages);
    s.putFile = async (path, dir, blob) => dir || write(path, dir, blob);
    await s.loadSessions();
    assert.equal(s.settings.dataTransfer.sessionData, true);
    for (const session of index()) {
        assert.equal(session.messages, undefined);
        assert.equal((await s.readSessionMessages(session))[0].content, session.id);
    }
}
console.log('[sessions] OK: partial legacy migrations preserve unsaved bodies until retry');
