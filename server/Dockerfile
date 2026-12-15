# Multi-stage build. Works on amd64 (local) and arm64 (t4g) via buildx.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build && cp src/seed-data.json dist/seed-data.json

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
EXPOSE 3001
# index.js runs migrate + seed (both idempotent) then listens.
CMD ["node", "dist/index.js"]
