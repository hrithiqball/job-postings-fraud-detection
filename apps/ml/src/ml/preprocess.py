from pathlib import Path

import numpy as np
import pandas as pd

TEXT_COLS = ["title", "company_profile", "description", "requirements", "benefits"]
CATEGORICAL_COLS = ["employment_type", "required_experience", "required_education", "function"]
BINARY_COLS = ["telecommuting", "has_company_logo", "has_questions"]


def load_and_clean(dataset_path: str) -> pd.DataFrame:
    path = Path(dataset_path)
    csv_files = list(path.glob("*.csv"))
    if not csv_files:
        raise FileNotFoundError(f"No CSV found in {dataset_path}")
    df = pd.read_csv(csv_files[0])

    # Normalize column names
    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

    # EMSCAD uses 'fraudulent' as target; some versions use 'fraud'
    if "fraudulent" in df.columns:
        df = df.rename(columns={"fraudulent": "label"})
    elif "fraud" in df.columns:
        df = df.rename(columns={"fraud": "label"})

    df["label"] = df["label"].astype(int)
    return df


def build_text_feature(df: pd.DataFrame) -> pd.Series:
    parts = []
    for col in TEXT_COLS:
        if col in df.columns:
            parts.append(df[col].fillna(""))
    return pd.Series(
        [" ".join(row) for row in zip(*[p.tolist() for p in parts])],
        index=df.index,
        name="text_combined",
    )


def build_metadata_features(df: pd.DataFrame) -> pd.DataFrame:
    meta = pd.DataFrame(index=df.index)

    # Binary missingness flags
    meta["missing_salary"] = (df.get("salary_range", pd.Series("", index=df.index)).fillna("") == "").astype(int)
    meta["missing_industry"] = (df.get("industry", pd.Series("", index=df.index)).fillna("") == "").astype(int)
    meta["missing_company_profile"] = (df.get("company_profile", pd.Series("", index=df.index)).fillna("") == "").astype(int)

    # Direct binary columns
    for col in BINARY_COLS:
        if col in df.columns:
            meta[col] = df[col].fillna(0).astype(int)
        else:
            meta[col] = 0

    # One-hot encode categoricals
    for col in CATEGORICAL_COLS:
        if col in df.columns:
            dummies = pd.get_dummies(df[col].fillna("unknown"), prefix=col)
            meta = pd.concat([meta, dummies], axis=1)

    return meta.astype(float)


def extract_features(df: pd.DataFrame):
    text = build_text_feature(df)
    meta = build_metadata_features(df)
    y = df["label"].values
    return text, meta, y
