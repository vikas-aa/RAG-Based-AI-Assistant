from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes.legacy import router as legacy_router
from app.api.router import api_router
from app.core.config import get_settings
from app.core.logging import configure_logging

settings = get_settings()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    configure_logging(settings)
    settings.ensure_directories()
    logger.info("Starting %s in %s mode", settings.app_name, settings.environment)
    yield


app = FastAPI(
    title=settings.app_name,
    description="Private AI assistant API.",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.api_prefix)
app.include_router(legacy_router)


@app.get("/")
def home() -> dict[str, str]:
    return {
        "message": "RAG Studio is running.",
        "docs": "/docs",
        "health": f"{settings.api_prefix}/health",
    }


@app.exception_handler(Exception)
async def unhandled_exception_handler(_: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled backend error")
    return JSONResponse(
        status_code=500,
        content={
            "detail": "The request could not be completed. Please try again.",
        },
    )
