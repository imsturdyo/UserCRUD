from sqlalchemy import Column, Integer, String, Date, UniqueConstraint
from .db import Base

class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        UniqueConstraint("firstname", "lastname", "date_of_birth", name="uq_user_identity"),
    )

    id = Column(Integer, primary_key=True, index=True)
    firstname = Column(String(100), nullable=False)
    lastname = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    date_of_birth = Column(Date, nullable=False)