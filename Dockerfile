# Container for Railway / Hugging Face Spaces. One container serves the API and the frontend.
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1
# Hugging Face Spaces runs containers as uid 1000
RUN useradd -m -u 1000 user
WORKDIR /app

COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

COPY --chown=user backend backend
COPY --chown=user frontend frontend
RUN chown -R user:user /app

USER user
WORKDIR /app/backend
# Spaces expects 7860 (app_port). Railway-style hosts set $PORT, which wins.
# Secrets come from the host's variables, never from the image.
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-7860}"]
