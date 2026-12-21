from datetime import datetime, timezone
from app.workers.celery_app import celery_app
from app.db.database import SessionLocal
from app.models.models import Task, TaskAttempt, TaskEvent


@celery_app.task(name="app.workers.execute_task", bind=True, max_retries=3, autoretry_for=(Exception,), retry_backoff=True)
def execute_task(self, task_id: str):
    db = SessionLocal()
    started = datetime.now(timezone.utc)
    try:
        task = db.get(Task, task_id)
        if not task or task.status in {"cancelled", "completed", "failed"}:
            return {"ignored": True}
        task.status = "running"
        task.started_at = started
        task.attempt_count += 1
        task.updated_at = started
        attempt = TaskAttempt(task_id=task.id, attempt_number=task.attempt_count, status="running", started_at=started)
        db.add(attempt)
        db.add(TaskEvent(task_id=task.id, event_type="running", message="Worker started execution", meta={"attempt": task.attempt_count}))
        db.commit()

        payload = task.payload or {}
        if task.task_type == "send_demo_notification":
            result = {"delivered": True, "channel": "demo", "recipient": "redacted"}
        elif task.task_type == "generate_report":
            result = {"format": "json", "records": 128, "summary": "Sample report generated"}
        elif task.task_type == "process_records":
            limit = min(int(payload.get("limit", 100)), 500)
            result = {"processed": limit, "skipped": 0}
        else:
            delay = min(int(payload.get("delay_seconds", 1)), 30)
            import time
            time.sleep(delay)
            result = {"waited_seconds": delay, "completed": True}

        finished = datetime.now(timezone.utc)
        attempt.status = "completed"
        attempt.finished_at = finished
        attempt.duration_ms = int((finished - started).total_seconds() * 1000)
        attempt.result = result
        task.status = "completed"
        task.result = result
        task.error_summary = None
        task.completed_at = finished
        task.updated_at = finished
        db.add(TaskEvent(task_id=task.id, event_type="completed", message="Task completed successfully", meta={"duration_ms": attempt.duration_ms}))
        db.commit()
        return result
    except Exception as exc:
        task = db.get(Task, task_id)
        if task:
            task.status = "failed"
            task.error_summary = "Task execution failed: " + str(exc)[:500]
            task.completed_at = datetime.now(timezone.utc)
            task.updated_at = task.completed_at
            db.add(TaskEvent(task_id=task.id, event_type="failed", message="Task execution failed", meta={}))
            db.commit()
        raise
    finally:
        db.close()
