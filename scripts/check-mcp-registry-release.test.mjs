import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { checkRegistryRelease } from './check-mcp-registry-release.mjs';

const descriptor = JSON.parse(await readFile(new URL('../mcp/server.json', import.meta.url), 'utf8'));
const version = descriptor.version;
const npm = `https://registry.npmjs.org/ui-craft-mcp/${version}`;
const versions = 'https://registry.modelcontextprotocol.io/v0.1/servers/io.github.educlopez%2Fui-craft/versions';
const exact = `${versions}/${version}`;
const latest = `${versions}/latest`;

function fixture(overrides = {}) {
  const responses = {
    [npm]: [200, { name: 'ui-craft-mcp', version, mcpName: 'io.github.educlopez/ui-craft' }],
    [exact]: [404, { status: 404 }],
    [latest]: [200, { server: { ...descriptor, version: '0.0.1' } }],
    ...overrides,
  };
  return async (url, options) => {
    assert.ok(Object.hasOwn(responses, url), `Unexpected URL: ${url}`);
    assert.equal(options.method, undefined);
    const [status, payload] = responses[url];
    return Response.json(payload, { status });
  };
}

test('preflight accepts a published npm pin and a new Registry version', async () => {
  assert.match(await checkRegistryRelease(version, descriptor, { fetcher: fixture() }), /Preflight passed/);
});

test('rejects a dist-tag or mismatched descriptor before making requests', async () => {
  const fetcher = () => assert.fail('Unexpected request');
  await assert.rejects(checkRegistryRelease('latest', descriptor, { fetcher }), /exact MCP version/);
  const wrongPin = { ...descriptor, packages: [{ ...descriptor.packages[0], version: '0.0.0' }] };
  await assert.rejects(checkRegistryRelease(version, wrongPin, { fetcher }), /exact MCP version/);
});

test('rejects npm ownership mismatch or unpublished npm package', async () => {
  await assert.rejects(checkRegistryRelease(version, descriptor, { fetcher: fixture({
    [npm]: [200, { name: 'ui-craft-mcp', version, mcpName: 'io.github.other/ui-craft' }],
  }) }), /package identity/);
  await assert.rejects(checkRegistryRelease(version, descriptor, { fetcher: fixture({ [npm]: [404, {}] }) }), /Public npm version: HTTP 404/);
});

test('refuses to republish and does not mistake Registry errors for absence', async () => {
  for (const [status, body, message] of [
    [200, { server: descriptor }, /already exists/],
    [503, {}, /HTTP 503/],
    [404, {}, /Could not confirm absence/],
  ]) {
    await assert.rejects(checkRegistryRelease(version, descriptor, {
      fetcher: fixture({ [exact]: [status, body] }),
    }), message);
  }
  await assert.rejects(checkRegistryRelease(version, descriptor, {
    fetcher: fixture({ [latest]: [404, {}] }),
  }), /Existing MCP Registry listing: HTTP 404/);
});

test('post-publication check requires the exact public version with its npm pin', async () => {
  const options = { published: true, fetcher: fixture({ [exact]: [200, { server: descriptor }] }) };
  assert.match(await checkRegistryRelease(version, descriptor, options), /Verified/);
  await assert.rejects(checkRegistryRelease(version, descriptor, {
    ...options, fetcher: fixture({ [exact]: [200, { server: { ...descriptor, packages: [] } }] }),
  }), /does not match/);
});
