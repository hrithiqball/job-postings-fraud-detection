import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class JobPostingInput(BaseModel):
    title: str = Field(default="")
    company_profile: str = Field(default="")
    description: str = Field(default="")
    requirements: str = Field(default="")
    benefits: str = Field(default="")
    employment_type: str = Field(default="")
    required_experience: str = Field(default="")
    required_education: str = Field(default="")
    industry: str = Field(default="")
    function: str = Field(default="")
    telecommuting: bool = Field(default=False)
    has_company_logo: bool = Field(default=True)
    has_questions: bool = Field(default=False)
    salary_range: str = Field(default="")
    location: str = Field(default="")
    company_name: str = Field(default="")
    model: Literal["nb", "rf"] = Field(default="rf")


class PredictionResponse(BaseModel):
    id: uuid.UUID
    fraud_probability: float
    risk_category: Literal["low", "medium", "high"]
    model_used: Literal["nb", "rf"]
    created_at: datetime

    model_config = {"from_attributes": True}


class PredictionListItem(BaseModel):
    id: uuid.UUID
    job_title: str | None
    company_name: str | None
    fraud_probability: float
    risk_category: str
    model_used: str
    created_at: datetime

    model_config = {"from_attributes": True}


class PredictionListResponse(BaseModel):
    items: list[PredictionListItem]
    total: int
    page: int
    page_size: int


class ReportInput(BaseModel):
    prediction_id: uuid.UUID
    reason: str = Field(default="")


class ReportResponse(BaseModel):
    id: uuid.UUID
    prediction_id: uuid.UUID
    created_at: datetime

    model_config = {"from_attributes": True}


class ModelScores(BaseModel):
    precision: float
    recall: float
    f1: float
    auc_roc: float


class MetricsResponse(BaseModel):
    nb: ModelScores
    rf: ModelScores
