from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict


class EmployeeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    department: str
    salary: Decimal
    joining_date: date


class PaginatedEmployeesResponse(BaseModel):
    items: list[EmployeeResponse]
    page: int
    limit: int
    total: int
    total_pages: int
