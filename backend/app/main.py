import os
from fastapi import FastAPI, Depends, HTTPException, Path
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from .db import Base, engine, get_db
from . import schemas, crud

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Users API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/users", response_model=list[schemas.UserOut])
async def get_users(db: Session = Depends(get_db)):
    return crud.list_users(db)

@app.post("/users/create", response_model=schemas.UserOut, status_code=201)
async def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    return crud.create_user(db, user)

@app.delete("/user/{id}")
async def delete_user(id: int = Path(..., ge=1), db: Session = Depends(get_db)):
    ok = crud.delete_user(db, id)
    if not ok:
        raise HTTPException(status_code=404, detail="User not found")
    return {"deleted": id}