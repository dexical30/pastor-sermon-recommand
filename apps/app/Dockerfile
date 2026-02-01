# apps/app - Expo web build
# Build context: repository root (docker build -f apps/app/Dockerfile .)
FROM node:20-alpine AS builder

WORKDIR /app

RUN corepack enable && corepack prepare yarn@4.12.0 --activate

COPY .yarn ./.yarn
COPY .yarnrc.yml package.json yarn.lock ./
COPY packages ./packages
COPY apps/app ./apps/app

RUN yarn install --immutable

# Expo web export outputs to apps/app/dist
RUN yarn workspace @apps/app exec npx expo export -p web

# Production stage: nginx serves static files
FROM nginx:alpine AS prod

COPY --from=builder /app/apps/app/dist /usr/share/nginx/html

RUN echo 'server { \
  listen 80; \
  root /usr/share/nginx/html; \
  index index.html; \
  location / { try_files $uri $uri/ /index.html; } \
  gzip on; \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
