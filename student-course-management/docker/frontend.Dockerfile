# ==========================================
# Frontend Dockerfile (Multi-stage React + Nginx)
# Build from repository root:
#   docker build -f docker/frontend.Dockerfile -t scms-frontend:latest .
# ==========================================
FROM node:22-alpine AS builder

WORKDIR /app

ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# Stage 2: Production Nginx server
FROM nginx:stable-alpine AS production

# Apply security updates published after the base image was built
RUN apk upgrade --no-cache

COPY --from=builder /app/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:80/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
