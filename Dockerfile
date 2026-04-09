# Stage 1: Build the React frontend
FROM node:20-alpine AS build
WORKDIR /app/frontend
COPY frontend/package*.json ./
# Since we manually created package.json, just install deps
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Setup Python FastAPI backend
FROM python:3.11-slim
WORKDIR /app

# Install python dependencies
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy frontend build from stage 1
COPY --from=build /app/frontend/dist ./frontend/dist

# Copy backend code
COPY backend/ ./backend/

RUN mkdir -p /app/images/Cards

# Expose the API and UI port
EXPOSE 3000

WORKDIR /app/backend

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "3000"]
