import assert from 'node:assert/strict';
import { filterSessions, selectedVisibleIds, sortSessions } from '../src/utils/session-filter.ts';

const sessions = [
    { id: 'abc-01', title: 'AI 设计', updatedAt: 5 },
    { id: 'abc-02', title: '设计 AI', updatedAt: 3, pinned: true },
    { id: 'abc-03', title: '笔记', updatedAt: 6 },
    { id: 'xyz-04', title: 'AI research', updatedAt: 4, pinned: true },
];
for (const item of sessions) {
    Object.defineProperty(item, 'messages', {
        get() { throw new Error('Searching must not read chat messages'); },
    });
    Object.freeze(item);
}
const sorted = sortSessions(Object.freeze(sessions));
const ids = query => filterSessions(sorted, query).map(session => session.id);
assert.equal(sessions[0].id, 'abc-01');
assert.deepEqual(ids('  '), ['xyz-04', 'abc-02', 'abc-03', 'abc-01']);
assert.deepEqual(ids('ai'), ['xyz-04', 'abc-02', 'abc-01']);
assert.deepEqual(ids(' 设计  aI '), ['abc-02', 'abc-01']);
assert.deepEqual(ids('AI\tAbC-01'), ['abc-01']);
assert.deepEqual(ids('笔记'), ['abc-03']);
assert.deepEqual(ids('[.*'), []);
assert.deepEqual(filterSessions([], ''), []);

const selected = new Set(['abc-02', 'abc-01', 'removed']);
const visible = filterSessions(sorted, '设计');
assert.deepEqual(selectedVisibleIds(visible, selected), ['abc-02', 'abc-01']);
assert.deepEqual(selectedVisibleIds(visible.slice(1), selected), ['abc-01']);
assert.deepEqual(selectedVisibleIds([], selected), []);
assert.deepEqual(selectedVisibleIds(visible, new Set()), []);
assert.deepEqual([...selected], ['abc-02', 'abc-01', 'removed']);
console.log('Session filtering, ordering and visible selection checks passed');
