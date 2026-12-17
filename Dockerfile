# 221B Baker Street: the game and its online server in one small image.

# --- build: install the workspace, build the client and bundle the server
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/engine/package.json packages/engine/
COPY packages/cases/package.json packages/cases/
COPY packages/client/package.json packages/client/
COPY packages/server/package.json packages/server/
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build && npm run build -w @bakerstreet/server

# --- run: just Node, the bundled server and the built game
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3005 HOST=0.0.0.0 STATIC_DIR=/app/public
COPY --from=build /app/packages/server/dist/server.js ./server.js
COPY --from=build /app/packages/client/dist ./public
USER node
EXPOSE 3005
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3005/health || exit 1
CMD ["node", "server.js"]
