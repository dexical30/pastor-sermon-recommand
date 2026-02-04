# apps/backend - NestJS API
# Build context: repository root (docker build -f apps/backend/Dockerfile .)
FROM node:20-alpine AS builder

WORKDIR /app

RUN corepack enable && corepack prepare yarn@4.12.0 --activate

COPY .yarn ./.yarn
COPY .yarnrc.yml package.json yarn.lock ./
COPY packages ./packages
COPY apps/backend ./apps/backend

RUN yarn install --immutable

RUN yarn workspace @apps/backend prisma:generate
RUN yarn workspace @apps/backend build

# Production stage
FROM node:20-alpine AS prod

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/backend/dist ./dist
COPY --from=builder /app/packages/prisma/prisma ./packages/prisma/prisma

EXPOSE 3000

CMD ["node", "dist/main"]
