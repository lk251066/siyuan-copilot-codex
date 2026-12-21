import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fetchCodexModels } from '../src/codex/codex-models.ts';

globalThis.require = createRequire(import.meta.url);
const home = mkdtempSync(join(tmpdir(), 'codex-models-'));
Object.assign(process.env, { CODEX_HOME: home, HOME: home, USERPROFILE: home });
try {
    await assert.rejects(fetchCodexModels(), /config.toml/);
    writeFileSync(join(home, 'config.toml'), `
model = "default"
profiles.fast.model = "fast"
[profiles.review]
model = 'review' # comment
[notice.model_migrations]
"legacy" = "default"
[other]
profiles.ignored.model = "unrelated"
`);
    assert.deepEqual(await fetchCodexModels(), ['default', 'fast', 'legacy', 'review']);
} finally {
    rmSync(home, { recursive: true, force: true });
}
