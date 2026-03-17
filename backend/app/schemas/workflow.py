"""Workflow (Kanban) schemas."""
from pydantic import BaseModel, Field


class WorkflowStageMoveRequest(BaseModel):
    new_stage_name: str = Field(..., description="Просрочка | Претензия | Суд | Исполнение")
    comment: str = Field(..., min_length=1, description="Обязателен при смене этапа")


class WorkflowSuspendRequest(BaseModel):
    comment: str = Field("", description="Причина остановки")
