FROM node:22-alpine AS frontend

WORKDIR /app

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

FROM python:3.11-slim

WORKDIR /app/backend

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN python -m spacy download en_core_web_sm

COPY backend/ .

COPY --from=frontend /app/dist /app/frontend/dist

CMD ["sh", "-c", "uvicorn deploy:app --host 0.0.0.0 --port ${PORT:-10000}"]
