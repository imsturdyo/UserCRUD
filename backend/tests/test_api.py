import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.main import app
from app.db import Base, get_db


engine = create_engine(
    "sqlite+pysqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

def test_crud_happy_path():
    payload = {"firstname":"Jane","lastname":"Doe","age":30,"date_of_birth":"1995-05-05"}
    r = client.post("/users/create", json=payload)
    assert r.status_code == 201
    created = r.json()
    assert created["id"] > 0

    r = client.get("/users")
    assert r.status_code == 200
    users = r.json()
    assert len(users) == 1

    uid = users[0]["id"]
    r = client.delete(f"/user/{uid}")
    assert r.status_code == 200
    assert r.json()["deleted"] == uid

def test_validation_future_dob():
    payload = {"firstname":"A","lastname":"B","age":10,"date_of_birth":"2999-01-01"}
    r = client.post("/users/create", json=payload)
    assert r.status_code == 422
