# syntax=docker/dockerfile:1

FROM node:20-alpine AS builder

WORKDIR /app

# Build the frontend
COPY frontend/package*.json ./frontend/
WORKDIR /app/frontend
RUN npm install
COPY frontend .
RUN npm run build

# Build the backend
WORKDIR /app/backend
COPY backend/package*.json ./
COPY backend/package-lock.json ./
RUN npm install
COPY backend .
RUN npm run build

# Runtime image
FROM node:20-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/backend/package*.json ./
COPY --from=builder /app/backend/package-lock.json ./
RUN npm install --production
COPY --from=builder /app/backend/dist ./dist
COPY --from=builder /app/frontend/dist ./frontend/dist

EXPOSE 4000
ENV NODE_ENV=production
CMD ["node", "dist/index.js"]
