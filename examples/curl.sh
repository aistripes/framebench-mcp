#!/usr/bin/env bash
# Talk to the hosted framebench MCP server directly.
set -euo pipefail
ENDPOINT="https://framebench.app/mcp"
post() { curl -s -X POST "$ENDPOINT" -H 'Content-Type: application/json' -d "$1"; }

post '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | head -c 400; echo
post '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"check_game","arguments":{"game":"Elden Ring","gpu":"RTX 3060","resolution":"1440p"}}}'
