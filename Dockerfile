FROM node:22-bookworm-slim AS voice-builder
RUN apt-get update && apt-get install -y --no-install-recommends python3-venv curl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN python3 -m venv /opt/voices && /opt/voices/bin/pip install --no-cache-dir onnxruntime numpy huggingface_hub==0.36.0 supertonic==1.3.1
WORKDIR /build
COPY package.json ./
COPY scripts/build-pages.mjs scripts/build-recognition.mjs scripts/synthesize.py ./scripts/
COPY public ./public
RUN VOICE_PYTHON=/opt/voices/bin/python node scripts/build-pages.mjs public assets

FROM node:22-bookworm-slim
WORKDIR /app
COPY --chown=node:node package.json server.js ./
COPY --from=voice-builder --chown=node:node /build/public ./public
USER node
EXPOSE 8080
CMD ["node", "server.js"]
