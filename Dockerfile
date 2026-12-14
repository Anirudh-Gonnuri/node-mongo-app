# Production image for the notes app.
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# Only production dependencies, exactly as pinned in the lock file
RUN npm ci --omit=dev && npm cache clean --force

FROM node:20-alpine
LABEL org.opencontainers.image.title="node-mongo-app" \
      org.opencontainers.image.source="https://github.com/Anirudh-Gonnuri/node-mongo-app"
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
# The node image ships an unprivileged "node" user; never run as root
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "src/server.js"]
