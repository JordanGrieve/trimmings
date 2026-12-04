FROM node:22-alpine AS build
RUN apk add --no-cache openssl
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build && npm prune --omit=dev

FROM node:22-alpine
RUN apk add --no-cache openssl
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
EXPOSE 3000
# Node runs as PID 1 directly (not via npm/sh) so SIGTERM reaches it on deploys and the
# job queue can stop gracefully. Migrations run before each deploy as the database owner
# (`npm run migrate`, the trimmings-migrate service in .railway/railway.ts, which the
# Deploy workflow runs first; locally: `npm run setup`).
# The app connects as app_rw, its job queue as trimmings_jobs.
# --import loads Sentry before the app, so startup crashes are reported (instrument.server.mjs).
# server.mjs is the HTTP server; its access log never prints query strings.
CMD ["node", "--import", "./instrument.server.mjs", "server.mjs", "./build/server/index.js"]
