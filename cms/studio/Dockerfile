FROM node:22-alpine AS mindmap
WORKDIR /build
COPY cms/studio/mindmap/package*.json ./
RUN npm ci
COPY cms/studio/mindmap/ ./
RUN npm run check && npm run build

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY cms/studio/package*.json ./
RUN npm ci --omit=dev
COPY --chown=node:node cms/studio/*.mjs ./
COPY --chown=node:node cms/studio/public ./public
COPY --from=mindmap --chown=node:node /public/mindmap.js /public/mindmap.css ./public/
COPY --chown=node:node public/assets ./public/assets
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
