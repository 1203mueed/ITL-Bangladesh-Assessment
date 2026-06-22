from math import ceil

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Employee
from app.schemas import EmployeeResponse, PaginatedEmployeesResponse

app = FastAPI(title="Employee API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/employees", response_model=list[EmployeeResponse])
def get_employees(db: Session = Depends(get_db)):
    try:
        employees = db.query(Employee).order_by(Employee.id).all()
        return employees
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=503,
            detail="Unable to fetch employees from the database.",
        ) from exc


@app.get("/employees/paginated", response_model=PaginatedEmployeesResponse)
def get_employees_paginated(
    page: int = Query(1, ge=1),
    limit: int = Query(5, ge=1, le=50),
    db: Session = Depends(get_db),
):
    try:
        total = db.query(Employee).count()
        total_pages = max(1, ceil(total / limit)) if total else 1
        offset = (page - 1) * limit

        employees = (
            db.query(Employee)
            .order_by(Employee.id)
            .offset(offset)
            .limit(limit)
            .all()
        )

        return {
            "items": employees,
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": total_pages,
        }
    except SQLAlchemyError as exc:
        raise HTTPException(
            status_code=503,
            detail="Unable to fetch employees from the database.",
        ) from exc
