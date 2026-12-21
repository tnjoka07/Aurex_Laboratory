FROM node:22-alpine AS web-build

WORKDIR /app

RUN npm install --global pnpm@10
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .

ARG VITE_WHATSAPP_NUMBER
ENV VITE_WHATSAPP_NUMBER=${VITE_WHATSAPP_NUMBER}

RUN pnpm exec tsc --noEmit && pnpm build

FROM node:22-alpine AS api

WORKDIR /app
RUN npm install --global pnpm@10
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile
COPY server ./server
RUN mkdir -p /var/lib/aurex/private && chown -R node:node /var/lib/aurex
ENV NODE_ENV=production
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "server/index.mjs"]

FROM api AS api-test
COPY tests ./tests
CMD ["node", "--test", "tests/enquiry-domain.test.mjs", "tests/workflow.integration.test.mjs"]

FROM nginx:stable-alpine AS web

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=web-build /app/dist/ /usr/share/nginx/html/

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
