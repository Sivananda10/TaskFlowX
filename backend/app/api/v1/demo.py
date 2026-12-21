from fastapi import APIRouter, HTTPException
from datetime import datetime, timedelta, timezone
import uuid

router = APIRouter(prefix="/api/v1/demo", tags=["demo"])
now = datetime.now(timezone.utc)
DEMO_TASKS = [
    {"id": "demo-1001", "name": "Daily analytics report", "task_type": "generate_report", "status": "completed", "payload": {"range": "24h"}, "attempt_count": 1, "max_attempts": 3, "result": {"records": 1240, "format": "summary"}, "error_summary": None, "created_at": now - timedelta(hours=5), "updated_at": now - timedelta(hours=4), "scheduled_at": None, "started_at": now-timedelta(hours=5), "completed_at": now-timedelta(hours=4)},
    {"id": "demo-1002", "name": "Notification delivery", "task_type": "send_demo_notification", "status": "failed", "payload": {"recipient": "demo@example.invalid"}, "attempt_count": 3, "max_attempts": 3, "result": None, "error_summary": "Example provider timeout", "created_at": now-timedelta(hours=3), "updated_at": now-timedelta(hours=2), "scheduled_at": None, "started_at": now-timedelta(hours=3), "completed_at": now-timedelta(hours=2)},
    {"id": "demo-1003", "name": "Import customer records", "task_type": "process_records", "status": "running", "payload": {"limit": 250}, "attempt_count": 1, "max_attempts": 3, "result": None, "error_summary": None, "created_at": now-timedelta(minutes=18), "updated_at": now-timedelta(minutes=2), "scheduled_at": None, "started_at": now-timedelta(minutes=16), "completed_at": None},
    {"id": "demo-1004", "name": "Scheduled archive job", "task_type": "wait_and_complete", "status": "scheduled", "payload": {"delay_seconds": 12}, "attempt_count": 0, "max_attempts": 3, "result": None, "error_summary": None, "created_at": now-timedelta(minutes=30), "updated_at": now-timedelta(minutes=30), "scheduled_at": now+timedelta(hours=2), "started_at": None, "completed_at": None},
    {"id": "demo-1005", "name": "Queue health probe", "task_type": "wait_and_complete", "status": "queued", "payload": {"delay_seconds": 5}, "attempt_count": 0, "max_attempts": 3, "result": None, "error_summary": None, "created_at": now-timedelta(minutes=8), "updated_at": now-timedelta(minutes=8), "scheduled_at": None, "started_at": None, "completed_at": None},
]


@router.get("/summary")
def summary():
    counts = {status: sum(1 for t in DEMO_TASKS if t["status"] == status) for status in ("queued", "running", "completed", "failed", "scheduled")}
    return {"total": len(DEMO_TASKS), **counts, "distribution": [{"status": k, "count": v} for k, v in counts.items()], "recent": DEMO_TASKS[:5]}


@router.get("/tasks")
def tasks(status: str | None = None, search: str | None = None):
    items = DEMO_TASKS
    if status:
        items = [t for t in items if t["status"] == status]
    if search:
        items = [t for t in items if search.lower() in t["name"].lower() or search.lower() in t["id"].lower()]
    return {"items": items, "total": len(items), "page": 1, "page_size": 20}


@router.get("/tasks/{task_id}")
def task(task_id: str):
    item = next((t for t in DEMO_TASKS if t["id"] == task_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Demo task not found")
    events = [
        {"event_type": "created", "message": "Task created", "created_at": item["created_at"]},
        {"event_type": "queued", "message": "Task accepted into the queue", "created_at": item["created_at"]},
    ]
    if item["started_at"]:
        events.append({"event_type": "running", "message": "Worker began execution", "created_at": item["started_at"]})
    if item["completed_at"]:
        events.append({"event_type": item["status"], "message": "Execution finished", "created_at": item["completed_at"]})
    return {**item, "events": events}
