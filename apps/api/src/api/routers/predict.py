from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from api.database import get_db
from api.models import Prediction
from api.schemas import JobPostingInput, PredictionResponse
from api.services.predictor import predictor

router = APIRouter(prefix="/predict", tags=["predict"])


@router.post("", response_model=PredictionResponse)
async def predict(payload: JobPostingInput, db: AsyncSession = Depends(get_db)):
    features = payload.model_dump(exclude={"model"})
    prob = predictor.predict(features, payload.model)
    category = predictor.risk_category(prob)

    record = Prediction(
        job_title=payload.title or None,
        company_name=payload.company_name or None,
        fraud_probability=prob,
        risk_category=category,
        model_used=payload.model,
        input_features=features,
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record
