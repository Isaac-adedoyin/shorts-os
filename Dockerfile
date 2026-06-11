FROM node:22-bookworm-slim

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    QUEUE_MODE=inline \
    NEXT_PUBLIC_QUEUE_MODE=inline \
    LOCAL_USER_ID=11111111-1111-1111-1111-111111111111 \
    LOCAL_USER_EMAIL=local@shorts.dev \
    DATA_DIR=/data \
    CHROME_EXECUTABLE=/usr/bin/chromium

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    chromium \
    ffmpeg \
    fonts-liberation \
    fonts-noto-color-emoji \
    util-linux \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json tsconfig.base.json ./
COPY apps/web/package.json apps/web/package.json
COPY apps/worker/package.json apps/worker/package.json
COPY packages/ai-engine/package.json packages/ai-engine/package.json
COPY packages/local-store/package.json packages/local-store/package.json
COPY packages/render-queue/package.json packages/render-queue/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/supabase/package.json packages/supabase/package.json
COPY packages/video-engine/package.json packages/video-engine/package.json

RUN npm ci

COPY . .

RUN npm run build -w @shorts/web && npm run build -w @shorts/worker

EXPOSE 3000

CMD ["sh", "-c", "npm run start -w @shorts/web -- --hostname 0.0.0.0 --port ${PORT:-3000}"]
