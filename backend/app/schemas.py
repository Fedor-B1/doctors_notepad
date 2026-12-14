from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field


class ContactCreate(BaseModel):
    kind: Literal["doctor", "pharmacy"] = "doctor"
    name: str = Field(min_length=1, max_length=200)
    specialty: str = Field(default="", max_length=120)
    phone: str = Field(default="", max_length=50)
    address: str = Field(default="", max_length=300)
    hours: str = Field(default="", max_length=200)
    notes: str = Field(default="", max_length=2000)


class ContactUpdate(BaseModel):
    kind: Optional[Literal["doctor", "pharmacy"]] = None
    name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    specialty: Optional[str] = Field(default=None, max_length=120)
    phone: Optional[str] = Field(default=None, max_length=50)
    address: Optional[str] = Field(default=None, max_length=300)
    hours: Optional[str] = Field(default=None, max_length=200)
    notes: Optional[str] = Field(default=None, max_length=2000)


class ContactOut(BaseModel):
    id: int
    kind: str
    name: str
    specialty: str
    phone: str
    address: str
    hours: str
    notes: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
