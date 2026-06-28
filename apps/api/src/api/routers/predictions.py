from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from api.database import get_db
from api.models import Prediction
from api.schemas import PredictionListResponse

router = APIRouter(prefix="/predictions", tags=["predictions"])


@router.get("", response_model=PredictionListResponse)
async def list_predictions(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    risk: str | None = Query(None),
    model: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Prediction)
    count_stmt = select(func.count()).select_from(Prediction)

    if risk:
        stmt = stmt.where(Prediction.risk_category == risk)
        count_stmt = count_stmt.where(Prediction.risk_category == risk)
    if model:
        stmt = stmt.where(Prediction.model_used == model)
        count_stmt = count_stmt.where(Prediction.model_used == model)

    total = (await db.execute(count_stmt)).scalar_one()
    rows = (
        await db.execute(
            stmt.order_by(Prediction.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()

    return PredictionListResponse(items=rows, total=total, page=page, page_size=page_size)
