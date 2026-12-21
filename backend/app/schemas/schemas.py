from datetime import datetime
from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    created_at: datetime


class TaskCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    task_type: str
    payload: dict = Field(default_factory=dict)
    execution: str = "now"
    scheduled_at: datetime | None = None
    max_attempts: int = Field(default=3, ge=1, le=5)


class TaskResponse(BaseModel):
    id: str
    name: str
    task_type: str
    payload: dict
    status: str
    priority: str
    scheduled_at: datetime | None
    created_at: datetime
    updated_at: datetime
    started_at: datetime | None
    completed_at: datetime | None
    attempt_count: int
    max_attempts: int
    result: dict | None
    error_summary: str | None
