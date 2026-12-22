import assert from 'node:assert/strict';
import { test } from 'node:test';

import { baselineNames, pickArtifacts, pickRun } from './ci-baselines.mjs';

const wanted = { repo: 'owner/ptrn', branch: 'fix/thing', sha: 'abc' };
const run = (overrides) => ({
    id: 1,
    head_sha: 'abc',
    head_branch: 'fix/thing',
    head_repository: { full_name: 'owner/ptrn' },
    path: '.github/workflows/ci.yml',
    ...overrides,
});

const STARTED = '2026-01-01T10:00:00Z';
const UPLOADED = '2026-01-01T10:09:00Z';
const job = (theme, overrides) => ({
    name: `Visual regression (${theme})`,
    status: 'completed',
    conclusion: 'failure',
    started_at: STARTED,
    ...overrides,
});
const artifact = (theme, overrides) => ({
    id: 10,
    name: `visual-actual-${theme}`,
    expired: false,
    created_at: UPLOADED,
    ...overrides,
});

test('the run is the newest one for the same commit, branch and repository', () => {
    assert.equal(pickRun([run({ id: 1 }), run({ id: 3 }), run({ id: 2 })], wanted).id, 3);
    assert.equal(pickRun([run({ head_sha: 'old' })], wanted), undefined);
    assert.equal(pickRun([run({ head_branch: 'other' })], wanted), undefined);
    assert.equal(pickRun([run({ head_repository: { full_name: 'fork/ptrn' } })], wanted), undefined);
    assert.equal(pickRun([run({ path: '.github/workflows/uswds-check.yml' })], wanted), undefined);
});

test('only the themes that failed are collected, on a pull request or on main', () => {
    const jobs = [job('default'), job('default-dark', { conclusion: 'success' }), { name: 'Unit tests' }];
    const artifacts = [artifact('default'), artifact('default-dark', { id: 11 })];
    assert.deepEqual(pickArtifacts(jobs, artifacts), [{ theme: 'default', id: 10 }]);

    const onMain = [job('default', { name: 'CI / Visual regression (default)' })];
    assert.deepEqual(pickArtifacts(onMain, artifacts), [{ theme: 'default', id: 10 }]);
    assert.deepEqual(pickArtifacts([job('default', { conclusion: 'success' })], []), []);
});

test('a run that cannot be trusted stops the update', () => {
    assert.throws(() => pickArtifacts([{ name: 'Unit tests' }], []), /no visual regression jobs/);
    assert.throws(() => pickArtifacts([job('default', { status: 'in_progress' })], []), /Still running/);
    // A job that failed before the comparison, such as in npm ci, uploads nothing.
    assert.throws(() => pickArtifacts([job('default')], []), /left no screenshots/);
    assert.throws(() => pickArtifacts([job('default')], [artifact('default', { expired: true })]), /left no screen/);
    // The first attempt's screenshots, when the job was run again and failed another way.
    const earlier = artifact('default', { created_at: '2026-01-01T09:00:00Z' });
    assert.throws(() => pickArtifacts([job('default')], [earlier]), /left no screenshots/);
});

test('screenshots get their baseline names, and anything unexpected is refused', () => {
    assert.deepEqual(
        [...baselineNames(['a-test', 'a-test/select-open-react-default-actual.png'], 'default')],
        [['a-test/select-open-react-default-actual.png', 'select-open-react-default.png']],
    );
    assert.throws(() => baselineNames([], 'default'), /no screenshots/);
    assert.throws(() => baselineNames(['a/select-react-plum-actual.png'], 'default'), /Unexpected file/);
    assert.throws(
        () => baselineNames(['a/input-phone-international--34503-nent-default-actual.png'], 'default'),
        /shortened the name/,
    );
    assert.throws(
        () => baselineNames(['a/x-default-actual.png', 'b/x-default-actual.png'], 'default'),
        /Two screenshots/,
    );
    assert.throws(
        () => baselineNames(['a/x-default-actual.png', 'a/x-default-previous.png'], 'default'),
        /never settled/,
    );
});
