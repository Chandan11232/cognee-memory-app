# --- Build the frontend ---
FROM node:20-alpine AS frontend
WORKDIR /fe
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# --- Backend + built frontend ---
FROM python:3.12-slim
WORKDIR /app
ENV PYTHONUNBUFFERED=1

COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ ./
COPY --from=frontend /fe/dist ./static
ENV FRONTEND_DIST=/app/static

# Render sets PORT; default for local `docker run`
CMD ["sh", "-c", "uvicorn app:main --host 0.0.0.0 --port ${PORT:-8000}"]
