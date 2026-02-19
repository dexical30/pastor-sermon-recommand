# apps/church-pastor/app - Expo web build
# Build context: repository root (docker build -f apps/church-pastor/docker/Dockerfile.app .)
# Prerequisite: node-base 이미지가 먼저 빌드되어 있어야 함
#   docker build -f apps/church-pastor/docker/Dockerfile.node-base -t node-base:latest .
FROM churchpastor/node-base:latest AS builder

WORKDIR /app

# node-base에서 이미 yarn install이 완료되어 있으므로, 변경된 소스만 복사
# 소스 코드 변경사항 반영 (빌드에 필요한 파일들)
COPY apps/church-pastor/app ./apps/church-pastor/app
COPY packages ./packages

COPY apps/church-pastor/docker/.env.app.production ./apps/church-pastor/app/.env

# Expo web export outputs to apps/church-pastor/app/dist
# 의존성은 이미 node-base에서 설치됨
RUN yarn workspace @churchpastor/app exec npx expo export -p web

# Production stage: nginx serves static files
FROM nginx:alpine AS prod

COPY --from=builder /app/apps/church-pastor/app/dist /usr/share/nginx/html

RUN echo 'server { \
  listen 80; \
  root /usr/share/nginx/html; \
  index index.html; \
  location / { try_files $uri $uri/ /index.html; } \
  gzip on; \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
