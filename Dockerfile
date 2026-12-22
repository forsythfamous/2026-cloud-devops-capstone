FROM node:22-alpine
WORKDIR /app

# Dependency manifests first, so this layer is reused until they change
COPY app/package*.json ./
RUN npm ci --omit=dev

COPY app/ .

# The pipeline passes the commit SHA in, so the live app can report its version
ARG APP_VERSION=local
ENV APP_VERSION=$APP_VERSION
ENV PORT=3000
EXPOSE 3000

USER node
CMD ["node", "server.js"]
