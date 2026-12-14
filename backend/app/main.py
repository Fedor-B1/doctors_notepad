from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app.models import Contact
from app.schemas import ContactCreate, ContactOut, ContactUpdate

# FastAPI объект с настройками
app = FastAPI(
    title="Medical Contacts API",
    description="API записной книжки для врачей и аптек (контакты, адреса, часы работы)",
    version="1.0.0",
)

# CORS — чтобы фронтенд мог обращаться к API напрямую (например, с localhost:5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Создаём таблицы при старте (для учебного проекта; в реальном — Alembic)
Base.metadata.create_all(bind=engine)


@app.get("/")
def root():
    return {"message": "Записная книжка врачей и аптек — API. Документация: /docs"}


@app.get("/contacts", response_model=list[ContactOut])
def list_contacts(
    kind: str | None = Query(default=None, pattern="^(doctor|pharmacy)$"),
    q: str | None = Query(default=None, max_length=100),
    db: Session = Depends(get_db),
):
    query = db.query(Contact)
    if kind:
        query = query.filter(Contact.kind == kind)
    if q:
        like = f"%{q}%"
        query = query.filter(
            or_(
                Contact.name.ilike(like),
                Contact.specialty.ilike(like),
                Contact.address.ilike(like),
                Contact.phone.ilike(like),
            )
        )
    return query.order_by(Contact.name).all()


@app.get("/contacts/{contact_id}", response_model=ContactOut)
def get_contact_by_id(contact_id: int, db: Session = Depends(get_db)):
    contact = db.get(Contact, contact_id)
    if contact is None:
        raise HTTPException(status_code=404, detail="Контакт не найден")
    return contact


@app.post("/contacts", response_model=ContactOut, status_code=201)
def create_contact(payload: ContactCreate, db: Session = Depends(get_db)):
    contact = Contact(**payload.model_dump())
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact


@app.patch("/contacts/{contact_id}", response_model=ContactOut)
def update_contact(contact_id: int, patch: ContactUpdate, db: Session = Depends(get_db)):
    contact = db.get(Contact, contact_id)
    if contact is None:
        raise HTTPException(status_code=404, detail="Контакт не найден")

    updates = patch.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(contact, field, value)

    db.commit()
    db.refresh(contact)
    return contact


@app.delete("/contacts/{contact_id}", status_code=204)
def delete_contact(contact_id: int, db: Session = Depends(get_db)):
    contact = db.get(Contact, contact_id)
    if contact is None:
        raise HTTPException(status_code=404, detail="Контакт не найден")
    db.delete(contact)
    db.commit()
