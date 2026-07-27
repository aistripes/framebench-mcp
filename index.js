#!/usr/bin/env node
// framebench MCP: stdio → Streamable HTTP bridge.
//
// The framebench server is hosted at https://framebench.app/mcp and speaks
// JSON-RPC over HTTP POST. This bridge exposes it over stdio for clients that
// only support local servers. No dependencies, no key, no account.
//
// Usage:  npx framebench-mcp
// Env:    FRAMEBENCH_MCP_URL to point at a different endpoint.

const ENDPOINT = process.env.FRAMEBENCH_MCP_URL || 'https://framebench.app/mcp';
const UA = 'framebench-mcp-bridge/1.0';

let buffer = '';

process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  // stdio transport frames messages as newline-delimited JSON.
  let index;
  while ((index = buffer.indexOf('\n')) !== -1) {
    const line = buffer.slice(0, index).trim();
    buffer = buffer.slice(index + 1);
    if (line) forward(line);
  }
});

process.stdin.on('end', () => process.exit(0));

async function forward(line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    return; // not our problem to answer malformed frames
  }
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': UA },
      body: line,
    });
    // Notifications get 202 with no body; nothing to write back.
    if (res.status === 202) return;
    const text = await res.text();
    if (text) process.stdout.write(text.trim() + '\n');
  } catch (err) {
    // Only requests (with an id) expect an error object back.
    if (message && message.id !== undefined && message.id !== null) {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: '2.0',
          id: message.id,
          error: { code: -32603, message: `framebench bridge: ${err.message}` },
        }) + '\n'
      );
    }
  }
}
