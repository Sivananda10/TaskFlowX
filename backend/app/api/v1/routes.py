from datetime import datetime, timezone, timedelta
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status, Query
from fastapi.responses import JSONResponse
from sqlalchemy import select, func, or_
from sqlalchemy.orm import Session
import bcrypt
import jwt

from app.core.config import settings
from app.db.database import get_db
from app.models.models import User, Task, TaskAttempt, TaskEvent
from app.schemas.schemas import RegisterRequest, LoginRequest, TaskCreate
from app.workers.celery_app import celery_app

router = APIRouter(prefix="/api/v1")
COOKIE_NAME = "taskflowx_session"
SAFE_TYPES = {"send_demo_notification", "generate_report", "process_records", "wait_and_complete"}


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())


def create_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)}
    return jwt.encode(payload, settings.secret_key, algorithm="HS256")


def current_user(request: Request, db: Annotated[Session, Depends(get_db)]) -> User:
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise HTTPException(status_code=401, detail="Authentication required")
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    user = db.get(User, payload["sub"])
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    return user


def transition(task: Task, status_value: str, event_type: str, message: str, db: Session) -> None:
    allowed = {
        "scheduled": {"queued", "cancelled"},
        "queued": {"running", "cancelled", "retrying", "dispatch-failed"},
        "running": {"completed", "failed", "retrying"},
        "retrying": {"queued"},
        "failed": set(),
        "completed": set(),
        "cancelled": set(),
        "dispatch-failed": {"queued", "cancelled"},
    }
    if status_value not in allowed.get(task.status, set()) and status_value != task.status:
        raise HTTPException(status_code=409, detail=f"Cannot change task from {task.status} to {status_value}")
    task.status = status_value
    task.updated_at = datetime.now(timezone.utc)
    db.add(TaskEvent(task_id=task.id, event_type=event_type, message=message, meta={}))


@router.post("/auth/register")
def register(data: RegisterRequest, response: Response, db: Session = Depends(get_db)):
    if db.scalar(select(User).where(User.email == str(data.email).lower())):
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = User(name=data.name.strip(), email=str(data.email).lower(), password_hash=hash_password(data.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_token(user.id)
    response.set_cookie(COOKIE_NAME, token, httponly=True, samesite="lax", secure=settings.app_env == "production")
    return {"id": user.id, "name": user.name, "email": user.email, "created_at": user.created_at}


@router.post("/auth/login")
def login(data: LoginRequest, response: Response, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == str(data.email).lower()))
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token(user.id)
    response.set_cookie(COOKIE_NAME, token, httponly=True, samesite="lax", secure=settings.app_env == "production")
    return {"id": user.id, "name": user.name, "email": user.email, "created_at": user.created_at}


@router.post("/auth/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE_NAME)
    return {"ok": True}


@router.get("/auth/me")
def me(user: User = Depends(current_user)):
    return {"id": user.id, "name": user.name, "email": user.email, "created_at": user.created_at}


@router.post("/tasks", status_code=201)
def create_task(data: TaskCreate, db: Session = Depends(get_db), user: User = Depends(current_user)):
    if data.task_type not in SAFE_TYPES:
        raise HTTPException(status_code=422, detail="Unsupported task type")
    scheduled_at = None
    status_value = "queued"
    if data.execution == "schedule":
        if not data.scheduled_at:
            raise HTTPException(status_code=422, detail="Scheduled time is required")
        scheduled_at = data.scheduled_at
        if scheduled_at.tzinfo is None:
            scheduled_at = scheduled_at.replace(tzinfo=timezone.utc)
        if scheduled_at <= datetime.now(timezone.utc):
            raise HTTPException(status_code=422, detail="Scheduled time must be in the future")
        status_value = "scheduled"
    task = Task(user_id=user.id, name=data.name.strip(), task_type=data.task_type, payload=data.payload,
                status=status_value, scheduled_at=scheduled_at, max_attempts=data.max_attempts)
    db.add(task)
    db.flush()
    db.add(TaskEvent(task_id=task.id, event_type="created", message="Task created", meta={"source": "api"}))
    db.commit()
    db.refresh(task)
    try:
        result = celery_app.send_task("app.workers.execute_task", args=[task.id],
                                      countdown=max(0, int((scheduled_at - datetime.now(timezone.utc)).total_seconds())) if scheduled_at else 0)
        task.celery_task_id = result.id
        task.status = "scheduled" if scheduled_at else "queued"
        db.commit()
    except Exception:
        task.status = "dispatch-failed"
        task.error_summary = "The broker is unavailable. Retry dispatch when the service is restored."
        db.commit()
    db.refresh(task)
    return task


@router.get("/tasks")
def list_tasks(db: Session = Depends(get_db), user: User = Depends(current_user),
               page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
               status_filter: str | None = Query(None, alias="status"), task_type: str | None = None,
               search: str | None = None, sort: str = "created"):
    stmt = select(Task).where(Task.user_id == user.id)
    if status_filter:
        stmt = stmt.where(Task.status == status_filter)
    if task_type:
        stmt = stmt.where(Task.task_type == task_type)
    if search:
        needle = f"%{search}%"
        stmt = stmt.where(or_(Task.name.ilike(needle), Task.id.ilike(needle)))
    stmt = stmt.order_by(Task.created_at.desc() if sort != "updated" else Task.updated_at.desc())
    total = len(db.scalars(stmt).all())
    items = db.scalars(stmt.offset((page - 1) * page_size).limit(page_size)).all()
    return {"items": items, "total": total, "page": page, "page_size": page_size}


@router.get("/tasks/{task_id}")
def get_task(task_id: str, db: Session = Depends(get_db), user: User = Depends(current_user)):
    task = db.get(Task, task_id)
    if not task or task.user_id != user.id:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.get("/tasks/{task_id}/attempts")
def task_attempts(task_id: str, db: Session = Depends(get_db), user: User = Depends(current_user)):
    task = db.get(Task, task_id)
    if not task or task.user_id != user.id:
        raise HTTPException(status_code=404, detail="Task not found")
    return db.scalars(select(TaskAttempt).where(TaskAttempt.task_id == task_id).order_by(TaskAttempt.attempt_number)).all()


@router.get("/tasks/{task_id}/events")
def task_events(task_id: str, db: Session = Depends(get_db), user: User = Depends(current_user)):
    task = db.get(Task, task_id)
    if not task or task.user_id != user.id:
        raise HTTPException(status_code=404, detail="Task not found")
    return db.scalars(select(TaskEvent).where(TaskEvent.task_id == task_id).order_by(TaskEvent.created_at)).all()


@router.post("/tasks/{task_id}/retry")
def retry_task(task_id: str, db: Session = Depends(get_db), user: User = Depends(current_user)):
    task = db.get(Task, task_id)
    if not task or task.user_id != user.id:
        raise HTTPException(status_code=404, detail="Task not found")
    if task.status != "failed" or task.attempt_count >= task.max_attempts:
        raise HTTPException(status_code=409, detail="This task cannot be retried")
    task.status = "queued"
    task.error_summary = None
    task.updated_at = datetime.now(timezone.utc)
    db.add(TaskEvent(task_id=task.id, event_type="retry_requested", message="Retry requested", meta={}))
    db.commit()
    try:
        celery_app.send_task("app.workers.execute_task", args=[task.id])
    except Exception:
        task.status = "dispatch-failed"
        task.error_summary = "The broker is unavailable."
        db.commit()
    db.refresh(task)
    return task


@router.post("/tasks/{task_id}/cancel")
def cancel_task(task_id: str, db: Session = Depends(get_db), user: User = Depends(current_user)):
    task = db.get(Task, task_id)
    if not task or task.user_id != user.id:
        raise HTTPException(status_code=404, detail="Task not found")
    if task.status not in {"scheduled", "queued", "dispatch-failed"}:
        raise HTTPException(status_code=409, detail="Only scheduled or queued tasks can be cancelled")
    task.status = "cancelled"
    task.completed_at = datetime.now(timezone.utc)
    task.updated_at = task.completed_at
    db.add(TaskEvent(task_id=task.id, event_type="cancelled", message="Cancellation requested", meta={}))
    db.commit()
    db.refresh(task)
    return task


@router.get("/dashboard/summary")
def dashboard_summary(db: Session = Depends(get_db), user: User = Depends(current_user)):
    counts = dict(db.execute(select(Task.status, func.count(Task.id)).where(Task.user_id == user.id).group_by(Task.status)).all())
    recent = db.scalars(select(Task).where(Task.user_id == user.id).order_by(Task.updated_at.desc()).limit(8)).all()
    total = sum(counts.values())
    return {"total": total, "queued": counts.get("queued", 0), "scheduled": counts.get("scheduled", 0),
            "running": counts.get("running", 0), "completed": counts.get("completed", 0),
            "failed": counts.get("failed", 0), "cancelled": counts.get("cancelled", 0),
            "recent": recent, "distribution": [{"status": k, "count": v} for k, v in counts.items()]}
