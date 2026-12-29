/**
 * tokens-lint.test.mjs
 * Tests for the tokens_lint tool.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { tokensLint } from './tokens-lint.mjs';

// Code with off-system color and radius
const COLOR_AND_RADIUS_CODE = `
.card {
  color: #3b82f6;
  border-radius: 7px;
}
`;

// CSS using custom properties (compliant)
const COMPLIANT_CSS = `
.card {
  color: var(--accent-500);
  border-radius: var(--radius-md);
  padding: var(--space-md);
}
`;

// Code with off-system spacing
const SPACING_CODE = `
.section {
  padding: 7px;
  margin: 20px;
}
`;

// Code with magic z-index
const Z_INDEX_CODE = `
.modal {
  z-index: 999;
}
`;

// Code defining CSS custom properties (allowed — these ARE the tokens)
const CSS_PROP_DEF = `
:root {
  --brand-blue: #3b82f6;
  --radius-card: 7px;
}
`;

test('tokens_lint: off-system color #3b82f6 → finding with rule tokens/color', async () => {
  const result = await tokensLint({ code: COLOR_AND_RADIUS_CODE });

  assert.ok(!result.error, `Should not error: ${result.error}`);
  assert.ok(Array.isArray(result.findings), 'findings should be array');

  const colorFinding = result.findings.find((f) => f.rule === 'tokens/color');
  assert.ok(colorFinding, `Expected tokens/color finding, got: ${result.findings.map(f => f.rule).join(', ')}`);
  assert.ok(colorFinding.message || colorFinding.snippet, 'finding should have snippet or message');
});

test('tokens_lint: off-system border-radius 7px → finding with rule tokens/radius', async () => {
  const result = await tokensLint({ code: COLOR_AND_RADIUS_CODE });

  const radiusFinding = result.findings.find((f) => f.rule === 'tokens/radius');
  assert.ok(radiusFinding, `Expected tokens/radius finding, got: ${result.findings.map(f => f.rule).join(', ')}`);
});

test('tokens_lint: compliant CSS custom properties → empty findings', async () => {
  const result = await tokensLint({ code: COMPLIANT_CSS });

  assert.ok(!result.error, `Should not error: ${result.error}`);
  assert.equal(result.findings.length, 0, `Expected 0 findings but got ${result.findings.length}: ${JSON.stringify(result.findings)}`);
  assert.equal(result.summary.total, 0);
});

test('tokens_lint: off-system spacing → finding with rule tokens/spacing', async () => {
  const result = await tokensLint({ code: SPACING_CODE });

  assert.ok(!result.error);
  const spacingFinding = result.findings.find((f) => f.rule === 'tokens/spacing');
  assert.ok(spacingFinding, `Expected tokens/spacing finding`);
});

test('tokens_lint: magic z-index 999 → finding with rule tokens/z-index', async () => {
  const result = await tokensLint({ code: Z_INDEX_CODE });

  assert.ok(!result.error);
  const zFinding = result.findings.find((f) => f.rule === 'tokens/z-index');
  assert.ok(zFinding, `Expected tokens/z-index finding`);
});

test('tokens_lint: summary fields match findings array', async () => {
  const result = await tokensLint({ code: COLOR_AND_RADIUS_CODE });

  assert.equal(result.summary.total, result.findings.length, 'summary.total should match findings length');
  const errors = result.findings.filter(f => f.severity === 'error').length;
  const warnings = result.findings.filter(f => f.severity === 'warning').length;
  assert.equal(result.summary.errors, errors);
  assert.equal(result.summary.warnings, warnings);
});

test('tokens_lint: bad input (no code, no path) → structured error, no crash', async () => {
  const result = await tokensLint({});

  assert.ok(result.error, 'Should have error field');
  assert.ok(Array.isArray(result.findings), 'findings should be array');
  assert.equal(result.findings.length, 0);
  assert.equal(result.summary.total, 0);
});

test('tokens_lint: CSS custom property definitions are not flagged as off-system', async () => {
  // Lines defining --var: #hex should not be flagged (they ARE the token)
  const result = await tokensLint({ code: CSS_PROP_DEF });

  assert.ok(!result.error);
  // Color findings should be 0 (property definitions are excluded)
  const colorFindings = result.findings.filter((f) => f.rule === 'tokens/color');
  assert.equal(colorFindings.length, 0, `CSS custom property definitions should not be flagged`);
});

test('tokens_lint: compact token definitions leave off-system uses on the same line visible', async () => {
  const result = await tokensLint({
    code: ':root{/* palette */ --accent:#123456;--gap:13px;--card-radius:9px; color:#123456;gap:13px;border-radius:9px}',
  });
  assert.deepEqual(result.findings.map(({ rule, snippet }) => [rule, snippet]), [
    ['tokens/color', '#123456'],
    ['tokens/radius', 'border-radius:9px'],
    ['tokens/spacing', 'gap:13px'],
  ]);
});

test('tokens_lint: multiline and inline-style token definitions are masked individually', async () => {
  const result = await tokensLint({ code: [
    ':root { --wash: linear-gradient(',
    '  #123456, var(--accent, #234567)',
    '); background: #345678;',
    '  --label: "copy; #456789"; color: #567890; }',
    '<div style="--gap:13px;--accent:#678901; color: #789012"></div>',
  ].join('\n') });
  assert.deepEqual(result.findings.map(({ line, snippet }) => [line, snippet]), [
    [3, '#345678'], [4, '#567890'], [5, '#789012'],
  ]);
});

test('tokens_lint: only the content attribute of theme-color metadata is exempt', async () => {
  const result = await tokensLint({ code: [
    '<META CONTENT="#112233"',
    '  media="(prefers-color-scheme: dark)" NAME=THEME-COLOR data-color="#a1b2c3">',
    '<meta name="theme-color" content=#1199aa><style>body{color:#223344}</style>',
    '<meta data-name="theme-color" content="#445566">',
    '<meta name="description" content="#667788">',
  ].join('\n') });
  assert.deepEqual(result.findings.map(({ line, snippet }) => [line, snippet]), [
    [2, '#a1b2c3'], [3, '#223344'], [4, '#445566'], [5, '#667788'],
  ]);
});

test('tokens_lint: bad CSS cannot hide later HTML and comparison symbols do not end tokens', async () => {
  const result = await tokensLint({ code: [
    ':root{--larger: 1 > 0 #123456;--smaller: 1 < 2 #234567;}',
    '<style>:root{--bad:"oops',
    '}</style>',
    "<div style='color:#345678;border-radius:9px;gap:13px'></div>",
    "<style>:root{--commented:/* oops</style><b style='color:#456789'>ok</b>",
    "--unfinished: 1 <b style='color:#567890'>ok</b>",
  ].join('\n') });
  assert.deepEqual(result.findings.map(({ line, snippet }) => [line, snippet]), [
    [4, '#345678'], [4, 'border-radius:9px'], [4, 'gap:13px'], [5, '#456789'], [6, '#567890'],
  ]);
});

test('tokens_lint: many blank lines preserve the next finding and source location', async () => {
  const result = await tokensLint({ code: '\n'.repeat(32000) + ':root{--ok:#123456}body{color:#234567}' });
  assert.deepEqual(result.findings.map(({ line, snippet }) => [line, snippet]), [[32001, '#234567']]);
});

// Fix 1: hex after url(//cdn...) must still be flagged (url // is not a line comment)
test('tokens_lint: hex after url(//cdn...) is correctly flagged (fix 1 false-negative)', async () => {
  const code = `
.card {
  background: url(//cdn.example.com/x); color: #ff0000;
}
`;
  const result = await tokensLint({ code });

  assert.ok(!result.error, `Should not error: ${result.error}`);
  const colorFindings = result.findings.filter((f) => f.rule === 'tokens/color');
  assert.ok(colorFindings.length > 0, `Expected tokens/color finding for #ff0000 after url(//cdn...), got 0`);
});

// Fix 2: hex inside /* ... */ block comment must NOT be flagged
test('tokens_lint: hex inside block comment is not flagged (fix 2 false-positive)', async () => {
  const code = `
/*
 * fallback: #ff0000
 * also: #3b82f6
 */
.card {
  color: var(--accent-500);
}
`;
  const result = await tokensLint({ code });

  assert.ok(!result.error, `Should not error: ${result.error}`);
  const colorFindings = result.findings.filter((f) => f.rule === 'tokens/color');
  assert.equal(colorFindings.length, 0, `Hex values inside block comments should not be flagged, got: ${JSON.stringify(colorFindings)}`);
});

// Fix 3: padding: 0px must NOT be flagged
test('tokens_lint: padding: 0px is not flagged (fix 3)', async () => {
  const code = `
.card {
  padding: 0px;
  margin: 0px;
}
`;
  const result = await tokensLint({ code });

  assert.ok(!result.error, `Should not error: ${result.error}`);
  const spacingFindings = result.findings.filter((f) => f.rule === 'tokens/spacing');
  assert.equal(spacingFindings.length, 0, `padding: 0px and margin: 0px should not be flagged, got: ${JSON.stringify(spacingFindings)}`);
});

// Fix 4: empty string code is valid input → 0 findings, no error
test('tokens_lint: code: "" (empty string) → 0 findings, no error (fix 4)', async () => {
  const result = await tokensLint({ code: '' });

  assert.ok(!result.error, `Should not error on empty string: ${result.error}`);
  assert.ok(Array.isArray(result.findings), 'findings should be array');
  assert.equal(result.findings.length, 0, `Expected 0 findings for empty input`);
  assert.equal(result.summary.total, 0);
});

test('tokens_lint: rejects .. paths outside the configured workspace', async () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'tokens-workspace-'));
  const workspace = path.join(parent, 'workspace');
  const outside = path.join(parent, 'outside.css');
  fs.mkdirSync(workspace);
  fs.writeFileSync(outside, '.card { color: #ff0000; }');
  try {
    const result = await tokensLint(
      { path: '../outside.css' },
      { workspaceRoot: workspace },
    );
    assert.equal(result.coverage.complete, false);
    assert.equal(result.scan_errors[0].code, 'workspace_escape');
    assert.match(result.error, /escapes workspace root/);
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});

test('tokens_lint: rejects a symlink that resolves outside the workspace', async () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'tokens-symlink-'));
  const workspace = path.join(parent, 'workspace');
  const outside = path.join(parent, 'outside.css');
  fs.mkdirSync(workspace);
  fs.writeFileSync(outside, '.card { color: #ff0000; }');
  fs.symlinkSync(outside, path.join(workspace, 'escape.css'));
  try {
    const result = await tokensLint(
      { path: 'escape.css' },
      { workspaceRoot: workspace },
    );
    assert.equal(result.coverage.complete, false);
    assert.equal(result.scan_errors[0].code, 'symlink_escape');
  } finally {
    fs.rmSync(parent, { recursive: true, force: true });
  }
});

test('tokens_lint: reports bounded-scan omissions instead of returning clean', async () => {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'tokens-limits-'));
  fs.writeFileSync(path.join(workspace, 'large.css'), '.card { color: var(--text); }');
  try {
    const result = await tokensLint(
      { path: '.' },
      { workspaceRoot: workspace, limits: { maxFileBytes: 4 } },
    );
    assert.ok(result.error);
    assert.equal(result.findings.length, 0);
    assert.equal(result.coverage.complete, false);
    assert.equal(result.coverage.files_scanned, 0);
    assert.equal(result.coverage.files_omitted, 1);
    assert.equal(result.scan_errors[0].code, 'max_file_bytes_exceeded');
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true });
  }
});

test('tokens_lint: explicit unsupported file type is incomplete, never clean', async () => {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'tokens-unsupported-'));
  fs.writeFileSync(path.join(workspace, 'design.png'), 'not really an image');
  try {
    const result = await tokensLint(
      { path: 'design.png' },
      { workspaceRoot: workspace },
    );
    assert.ok(result.error);
    assert.equal(result.coverage.complete, false);
    assert.equal(result.coverage.files_scanned, 0);
    assert.equal(result.coverage.files_omitted, 1);
    assert.equal(result.scan_errors[0].code, 'unsupported_file_type');
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true });
  }
});

test('tokens_lint: directory traversal never follows symlinks', async () => {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'tokens-no-follow-'));
  fs.writeFileSync(path.join(workspace, 'target.css'), '.card { color: #ff0000; }');
  fs.symlinkSync(path.join(workspace, 'target.css'), path.join(workspace, 'link.css'));
  try {
    const result = await tokensLint({ path: '.' }, { workspaceRoot: workspace });
    assert.ok(result.error);
    assert.equal(result.coverage.complete, false);
    assert.ok(result.scan_errors.some((error) => error.code === 'symlink_not_allowed'));
    assert.equal(
      result.findings.filter((finding) => finding.file.endsWith('target.css')).length > 0,
      true,
    );
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true });
  }
});
