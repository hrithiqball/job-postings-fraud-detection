from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from api.database import get_db
from api.models import Prediction, UserReport
from api.schemas import ReportInput, ReportResponse

router = APIRouter(prefix="/report", tags=["reports"])


@router.post("", response_model=ReportResponse)
async def create_report(payload: ReportInput, db: AsyncSession = Depends(get_db)):
    prediction = await db.get(Prediction, payload.prediction_id)
    if prediction is None:
        raise HTTPException(status_code=404, detail="Prediction not found")

    report = UserReport(prediction_id=payload.prediction_id, reason=payload.reason or None)
    db.add(report)
    await db.commit()
    await db.refresh(report)
    return report
