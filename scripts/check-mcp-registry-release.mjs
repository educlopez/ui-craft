import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const serverName = 'io.github.educlopez/ui-craft';
const packageName = 'ui-craft-mcp';
const repo = 'https://github.com/educlopez/ui-craft';
const versions = `https://registry.modelcontextprotocol.io/v0.1/servers/${encodeURIComponent(serverName)}/versions`;
const npm = `https://registry.npmjs.org/${packageName}`;

function matchesDescriptor(server, version) {
  const [pkg] = server?.packages ?? [];
  return server?.name === serverName && server.version === version &&
    server.repository?.url === repo && server.repository.source === 'github' &&
    server.packages?.length === 1 && pkg?.registryType === 'npm' &&
    pkg.identifier === packageName && pkg.version === version && pkg.transport?.type === 'stdio';
}

export async function checkRegistryRelease(version, descriptor, { fetcher = fetch, published = false } = {}) {
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version) || !matchesDescriptor(descriptor, version)) {
    throw new Error('Requested release does not match the exact MCP version and npm pin in mcp/server.json');
  }
  const get = (url) => fetcher(url, { signal: AbortSignal.timeout(15000), cache: 'no-store' });
  const requireOK = async (response, label) => {
    if (!response.ok) throw new Error(`${label}: HTTP ${response.status}`);
    return response.json();
  };
  const pkg = await requireOK(await get(`${npm}/${version}`), 'Public npm version');
  if (pkg.name !== packageName || pkg.version !== version || pkg.mcpName !== serverName) {
    throw new Error('Public npm package identity does not match the MCP descriptor');
  }

  const exact = await get(`${versions}/${version}`);
  if (published) {
    const { server } = await requireOK(exact, 'Published MCP Registry version');
    if (!matchesDescriptor(server, version)) throw new Error('Published MCP Registry descriptor does not match');
    return `Verified ${serverName}@${version} in the official MCP Registry`;
  }
  if (exact.ok) throw new Error(`${serverName}@${version} already exists in the official MCP Registry; not publishing again`);
  if (exact.status !== 404 || (await exact.json()).status !== 404) {
    throw new Error(`Could not confirm absence in the official MCP Registry: HTTP ${exact.status}`);
  }
  const { server } = await requireOK(await get(`${versions}/latest`), 'Existing MCP Registry listing');
  if (server?.name !== serverName || server.repository?.url !== repo || !server.version || server.version === version) {
    throw new Error('Existing MCP Registry listing could not be verified');
  }
  return `Preflight passed: npm ${packageName}@${version} exists, Registry latest is ${server.version}, and ${version} is not listed`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [version, mode, ...extra] = process.argv.slice(2);
    if (extra.length || (mode !== undefined && mode !== '--published')) throw new Error('Usage: check-mcp-registry-release.mjs <version> [--published]');
    const descriptor = JSON.parse(await readFile(new URL('../mcp/server.json', import.meta.url), 'utf8'));
    console.log(await checkRegistryRelease(version, descriptor, { published: mode === '--published' }));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
