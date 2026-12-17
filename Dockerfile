# syntax=docker/dockerfile:1

# ---------- Stage 1: build the static site ----------
FROM node:22-alpine AS build
WORKDIR /app

# Install dependencies first so this layer is cached until package files change.
# Optional: on networks that re-sign HTTPS (corporate proxy, antivirus SSL scanning),
# pass the extra root CA as a build secret. It is mounted only for this step and is
# not stored in the image:
#   docker build --secret id=extra_ca,src=path/to/ca.pem -t ssasr-unified .
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=extra_ca,target=/tmp/extra-ca.pem \
    if [ -s /tmp/extra-ca.pem ]; then export NODE_EXTRA_CA_CERTS=/tmp/extra-ca.pem; fi; \
    npm ci

COPY . .
RUN npm run build

# ---------- Stage 2: serve with nginx (runs as non-root, listens on 8080) ----------
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
