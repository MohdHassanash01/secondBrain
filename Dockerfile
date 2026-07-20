
# ---------- Stage 1: Build Frontend ----------

FROM node:20-alpine as frontend-builder

WORKDIR /app/frontend

COPY ./frontend/package*.json ./

RUN npm ci

COPY ./frontend ./

RUN npm run build


# ---------- Stage 2: Build Backend ----------

FROM node:20-alpine AS backend-builder

WORKDIR /app/backend

COPY backend/package*.json ./

COPY backend/tsconfig*.json ./

RUN npm ci

COPY backend/ ./

RUN npm run build   # yeh backend "dist" banayega (tsc -b)


# ---------- Stage 3: Production ----------

FROM node:20-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY backend/package*.json ./

RUN npm ci --omit=dev

# backend compiled code
COPY --from=backend-builder /app/backend/dist ./dist

# frontend build 

COPY --from=frontend-builder /app/frontend/dist ./dist/public

EXPOSE 3000

CMD ["node", "dist/index.js"]