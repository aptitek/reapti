import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  checkDirectDependencies,
  checkUnpinnedDependencies,
  checkUnpinnedInManifest,
  findDeprecatedInLockfile,
} from '../../scripts/lint-deprecated-deps.ts';

describe('Deprecated & Unpinned Dependency Gate', () => {
  it('detects deprecated packages inside lockfile content', () => {
    const sampleLockfile = `
packages:

  '@cloudflare/vitest-pool-workers@0.23.0':
    resolution: {integrity: sha512-abc==}
    deprecated: 'Renamed to @cloudflare/vitest-plugin'

  'clean-pkg@1.0.0':
    resolution: {integrity: sha512-def==}
`;
    const deprecated = findDeprecatedInLockfile(sampleLockfile);
    expect(deprecated).toHaveLength(1);
    expect(deprecated[0]?.pkg).toBe('@cloudflare/vitest-pool-workers@0.23.0');
    expect(deprecated[0]?.reason).toContain('@cloudflare/vitest-plugin');
  });

  it('verifies that the repository pnpm-lock.yaml and direct dependencies have zero deprecated or unpinned ("latest") packages', () => {
    const lockfile = readFileSync('pnpm-lock.yaml', 'utf-8');
    expect(findDeprecatedInLockfile(lockfile)).toEqual([]);
    expect(checkDirectDependencies()).toEqual([]);
    expect(checkUnpinnedDependencies()).toEqual([]);
    expect(
      checkUnpinnedInManifest({
        dependencies: { react: 'latest' },
        devDependencies: { vitest: '*' },
      })
    ).toHaveLength(2);
  });
});

describe('Garde-fou, Mise & Taskfile Fortress Configuration', () => {
  it('enforces sealed garde-fou.toml with BLAKE3 cache and scanners', () => {
    const gardeConfig = readFileSync('garde-fou.toml', 'utf-8');
    expect(gardeConfig).toContain('require_lock = true');
    expect(gardeConfig).toContain('secrets = "auto"');
    expect(gardeConfig).toContain('vulns = "auto"');
    expect(gardeConfig).toContain('enabled = true');
    expect(existsSync('garde.lock')).toBe(true);
    expect(readFileSync('garde.lock', 'utf-8')).toContain('blake3 = "');
    expect(existsSync('.gitleaks.toml')).toBe(true);
  });

  it('pins all toolchain versions in mise.toml without "latest" or "*"', () => {
    const miseToml = readFileSync('mise.toml', 'utf-8');
    expect(miseToml).toContain('"github:aptitek/garde-fou" =');
    expect(miseToml).toContain('gitleaks =');
    expect(miseToml).toContain('osv-scanner =');
    expect(miseToml).toContain('task =');
    expect(miseToml).toContain('pnpm =');
    expect(miseToml).not.toContain('"latest"');
    expect(miseToml).not.toContain('"*"');
  });

  it('exposes unified Storybook, Garde-fou, and 3-tier check workflows in Taskfile.yml', () => {
    const taskfile = readFileSync('Taskfile.yml', 'utf-8');
    expect(taskfile).toContain('aliases: [storybook, sb]');
    expect(taskfile).toContain('garde:staged:');
    expect(taskfile).toContain('garde:full:');
    expect(taskfile).toContain('check:quick:');
    expect(taskfile).toContain('check:commit:');
    expect(taskfile).toContain('check:push:');
    expect(taskfile).toContain('garde check --lcov coverage/lcov.info');
    expect(taskfile).toContain(
      'garde check --mutants reports/mutation/mutation.json'
    );
  });
});
