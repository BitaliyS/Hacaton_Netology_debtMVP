"""API v1 router."""
from fastapi import APIRouter

from app.api import auth, sync, debts, workflow, documents, deadlines

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(sync.router)
api_router.include_router(debts.router)
api_router.include_router(workflow.router)
api_router.include_router(documents.router)
api_router.include_router(deadlines.router)
