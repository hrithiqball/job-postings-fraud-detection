from fastapi import APIRouter

from api.schemas import MetricsResponse
from api.services.predictor import predictor

router = APIRouter(prefix="/models", tags=["models"])


@router.get("/metrics", response_model=MetricsResponse)
async def get_metrics():
    data = predictor.load_metrics()
    return MetricsResponse(nb=data["nb"], rf=data["rf"])
