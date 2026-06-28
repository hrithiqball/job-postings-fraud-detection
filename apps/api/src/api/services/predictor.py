import json
from pathlib import Path
from typing import Literal

import joblib
import numpy as np
from scipy.sparse import csr_matrix, hstack

from api.config import settings

TEXT_COLS = ["title", "company_profile", "description", "requirements", "benefits"]
CATEGORICAL_COLS = ["employment_type", "required_experience", "required_education", "function"]
BINARY_COLS = ["telecommuting", "has_company_logo", "has_questions"]


def _build_text(features: dict) -> str:
    return " ".join(str(features.get(col, "")) for col in TEXT_COLS)


def _build_metadata(features: dict, meta_cols: list[str]) -> np.ndarray:
    row: dict[str, float] = {}

    row["missing_salary"] = float(not features.get("salary_range", ""))
    row["missing_industry"] = float(not features.get("industry", ""))
    row["missing_company_profile"] = float(not features.get("company_profile", ""))

    for col in BINARY_COLS:
        row[col] = float(bool(features.get(col, False)))

    for cat_col in CATEGORICAL_COLS:
        val = features.get(cat_col, "unknown") or "unknown"
        key = f"{cat_col}_{val}"
        row[key] = 1.0

    # Build array aligned to meta_cols order
    return np.array([row.get(c, 0.0) for c in meta_cols], dtype=float)


class Predictor:
    def __init__(self):
        self._nb = None
        self._rf = None
        self._model_dir = Path(settings.model_dir)

    def _load_nb(self):
        path = self._model_dir / "nb_pipeline.pkl"
        if not path.exists():
            raise FileNotFoundError(f"NB model not found at {path}. Run 'pnpm nx run ml:train' first.")
        return joblib.load(path)

    def _load_rf(self):
        path = self._model_dir / "rf_pipeline.pkl"
        if not path.exists():
            raise FileNotFoundError(f"RF model not found at {path}. Run 'pnpm nx run ml:train' first.")
        return joblib.load(path)

    @property
    def nb(self):
        if self._nb is None:
            self._nb = self._load_nb()
        return self._nb

    @property
    def rf(self):
        if self._rf is None:
            self._rf = self._load_rf()
        return self._rf

    def predict(self, features: dict, model: Literal["nb", "rf"]) -> float:
        text = _build_text(features)

        if model == "nb":
            artifact = self.nb
            tfidf = artifact["tfidf"]
            clf = artifact["clf"]
            X = tfidf.transform([text]).toarray()
            prob = clf.predict_proba(X)[0][1]
        else:
            artifact = self.rf
            tfidf = artifact["tfidf"]
            clf = artifact["clf"]
            meta_cols = artifact["meta_cols"]
            X_text = tfidf.transform([text])
            X_meta = csr_matrix(_build_metadata(features, meta_cols).reshape(1, -1))
            X_combined = hstack([X_text, X_meta])
            prob = clf.predict_proba(X_combined)[0][1]

        return float(prob)

    def risk_category(self, prob: float) -> str:
        if prob >= settings.fraud_threshold_high:
            return "high"
        if prob >= settings.fraud_threshold_medium:
            return "medium"
        return "low"

    def load_metrics(self) -> dict:
        path = self._model_dir / "metrics.json"
        if not path.exists():
            return {
                "nb": {"precision": 0.0, "recall": 0.0, "f1": 0.0, "auc_roc": 0.0},
                "rf": {"precision": 0.0, "recall": 0.0, "f1": 0.0, "auc_roc": 0.0},
            }
        with open(path) as f:
            return json.load(f)


predictor = Predictor()
