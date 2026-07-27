# Runs the stdio bridge to the hosted framebench MCP server.
FROM node:22-alpine
WORKDIR /app
COPY package.json index.js server.json ./
ENTRYPOINT ["node", "index.js"]
