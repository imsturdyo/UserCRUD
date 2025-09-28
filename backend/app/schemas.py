from pydantic import BaseModel, Field, field_validator
from datetime import date

class UserBase(BaseModel):
    firstname: str = Field(min_length=1, max_length=50)
    lastname: str = Field(min_length=1, max_length=50)
    age: int = Field(ge=0, le=120)
    date_of_birth: date

    @field_validator("firstname", "lastname")
    @classmethod
    def strip_names(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("must not be empty")
        return value

    @field_validator("date_of_birth")
    @classmethod
    def dob_not_future(cls, value: date) -> date:
        if value > date.today():
            raise ValueError("date_of_birth cannot be in the future")
        return value

class UserCreate(UserBase):

    @field_validator("age")
    @classmethod
    def age_matches_dob(cls, age: int, info) -> int:
        dob: date = info.data.get("date_of_birth")
        if dob:
            today = date.today()
            derived = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
            # allow a 1-year wiggle for rounding in the brief
            if abs(derived - age) > 1:
                raise ValueError("age does not match date_of_birth")
        return age

class UserOut(UserBase):
    id: int
    class Config:
        from_attributes = True