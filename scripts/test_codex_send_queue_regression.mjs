#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const filePath = join(process.cwd(), 'src', 'ai-sidebar.svelte');
const source = readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');

const checks = [
    {
        name: 'queued draft type exists',
        pass: source.includes('interface QueuedCodexSendDraft'),
    },
    {
        name: 'queue enqueue helper exists',
        pass: source.includes('function enqueueCurrentDraftForCodex()'),
    },
    {
        name: 'queue clear helper exists',
        pass: source.includes('function clearQueuedCodexSendDrafts(notify = false): number'),
    },
    {
        name: 'queue remove helper exists',
        pass: source.includes('function removeQueuedCodexSendDraft(draftId: string)'),
    },
    {
        name: 'queue drain helper exists',
        pass: source.includes('async function processQueuedCodexSends()'),
    },
    {
        name: 'running send enqueues draft when loading and payload exists',
        pass:
            source.includes('if (!queuedDraft && (isLoading || queuedCodexSendDrafts.length))') &&
            source.includes('if (!hasComposedPayloadForSend(currentInput, currentAttachments)) {') &&
            source.includes('enqueueCurrentDraftForCodex();'),
    },
    {
        name: 'queue hint observes both input and attachments during a running turn',
        pass: source.includes('$: hasDraft = hasComposedPayloadForSend(currentInput, currentAttachments);') &&
            source.includes('$: willQueue = isLoading || queuedCodexSendDrafts.length > 0;') &&
            /ai-sidebar__queue-hint[^>]*>\s*<span>\s*\{#if hasDraft\}/.test(source),
    },
    {
        name: 'codex send flow releases the cancelled writer before draining the queue in finally',
        pass: /\} finally \{\s*isLoading = false;\s*abortController = null;\s*activeCodexController = null;\s*void processQueuedCodexSends\(\);\s*\}/.test(source.replace(/\/\/[^\n]*/g, '')),
    },
    {
        name: 'abort handler keeps the queue closed until the CLI exits',
        pass: source.includes('const stoppingCodex = activeCodexController === abortController;') &&
            /if \(!stoppingCodex\) \{\s*isLoading = false;\s*abortController = null;/.test(source),
    },
    {
        name: 'send button uses unified click handler',
        pass: source.includes('on:click={handleSendButtonClick}'),
    },
    {
        name: 'queue UI hint block exists during loading',
        pass:
            source.includes("{#if isLoading}") &&
            source.includes("t('aiSidebar.codex.queue.readyHint')") &&
            source.includes("t('aiSidebar.codex.queue.emptyHint')"),
    },
    {
        name: 'loading queue hint includes explicit stop button',
        pass:
            source.includes('class="b3-button b3-button--text ai-sidebar__queue-stop-btn"') &&
            source.includes('on:click={abortMessage}'),
    },
    {
        name: 'queue panel supports clear-all and remove-item actions',
        pass:
            source.includes('class="ai-sidebar__queue-panel"') &&
            source.includes('on:click={() => clearQueuedCodexSendDrafts(true)}') &&
            source.includes('on:click={() => removeQueuedCodexSendDraft(draft.id)}'),
    },
    {
        name: 'abort clears queued drafts',
        pass: source.includes('clearQueuedCodexSendDrafts(true);'),
    },
    {
        name: 'send button is disabled when loading without draft payload',
        pass: source.includes('disabled={isPreparingSend || !hasDraft}'),
    },
];

const failed = checks.filter(item => !item.pass);

if (failed.length > 0) {
    console.error('[queue-regression] FAILED');
    for (const item of failed) {
        console.error(` - ${item.name}`);
    }
    process.exit(1);
}

console.log(`[queue-regression] OK (${checks.length} checks)`);
