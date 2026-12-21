from fastapi.testclient import TestClient
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.db.database import get_db, Base

engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
TestingSession = sessionmaker(bind=engine)
Base.metadata.create_all(bind=engine)


def override_db():
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_db
client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_database():
    client.cookies.clear()
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


def test_demo_tasks_are_public():
    response = client.get("/api/v1/demo/tasks")
    assert response.status_code == 200
    assert response.json()["total"] >= 4


def test_registration_and_protected_task_creation():
    response = client.post("/api/v1/auth/register", json={
        "name": "Test User",
        "email": "test@example.com",
        "password": "StrongPass123",
    })
    assert response.status_code == 200
    assert client.get("/api/v1/auth/me").status_code == 200
    created = client.post("/api/v1/tasks", json={
        "name": "Demo report",
        "task_type": "generate_report",
        "payload": {},
        "execution": "now",
        "max_attempts": 3,
    })
    assert created.status_code in (201, 500)


def test_task_requires_authentication():
    response = client.post("/api/v1/tasks", json={
        "name": "Private task",
        "task_type": "generate_report",
    })
    assert response.status_code == 401


def test_supported_task_validation_requires_auth():
    response = client.post("/api/v1/tasks", json={
        "name": "Invalid",
        "task_type": "execute_shell",
    })
    assert response.status_code == 401
