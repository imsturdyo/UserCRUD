from typing import List
from sqlalchemy.orm import Session
from . import models, schemas

def create_user(db: Session, user: schemas.UserCreate) -> models.User:
    db_user = models.User(
        firstname=user.firstname,
        lastname=user.lastname,
        age=user.age,
        date_of_birth=user.date_of_birth,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def list_users(db: Session) -> List[models.User]:
    return db.query(models.User).order_by(models.User.id.asc()).all()

def delete_user(db: Session, user_id: int) -> bool:
    obj = db.query(models.User).filter(models.User.id == user_id).first()
    if not obj:
        return False
    db.delete(obj)
    db.commit()
    return True