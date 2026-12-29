from fastapi import FastAPI

from app.core.config import get_settings


settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.api_version,
)


@app.get("/", summary="Project welcome")
def read_root() -> dict[str, str]:
    """Return a small welcome response for the API."""
    return {
        "name": settings.app_name,
        "version": settings.api_version,
        "status": "ready",
    }


@app.get("/health", summary="Application health")
def read_health() -> dict[str, str]:
    """Return application health without checking a database."""
    return {
        "status": "ok",
        "environment": settings.app_env,
    }
