# apps/admin - Vite SPA (admin dashboard)
# Build context: repository root (docker build -f apps/admin/Dockerfile .)
FROM node:20-alpine AS builder

WORKDIR /app

RUN corepack enable && corepack prepare yarn@4.12.0 --activate

COPY .yarn ./.yarn
COPY .yarnrc.yml package.json yarn.lock ./
COPY packages ./packages
COPY apps/admin ./apps/admin

RUN yarn install --immutable
RUN yarn workspace admin build

# Production stage: nginx serves static files
FROM nginx:alpine AS prod

COPY --from=builder /app/apps/admin/dist /usr/share/nginx/html

RUN echo 'server { \
  listen 80; \
  root /usr/share/nginx/html; \
  index index.html; \
  location / { try_files $uri $uri/ /index.html; } \
  gzip on; \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
