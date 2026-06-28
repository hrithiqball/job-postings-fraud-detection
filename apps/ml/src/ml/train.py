"""
Main training script.

Usage:
    uv run python -m ml.train
    # or via NX:
    pnpm nx run ml:train
"""

from pathlib import Path

import joblib
import kagglehub
import numpy as np
from scipy.sparse import csr_matrix, hstack
from sklearn.model_selection import train_test_split

from ml.evaluate import evaluate_and_save
from ml.models import build_nb_components, build_rf_components
from ml.preprocess import extract_features, load_and_clean

ARTIFACTS_DIR = Path(__file__).parent / "artifacts"
ARTIFACTS_DIR.mkdir(exist_ok=True)

RANDOM_STATE = 42
TEST_SIZE = 0.2


def main():
    print("Downloading dataset from Kaggle...")
    dataset_path = kagglehub.dataset_download("amruthjithrajvr/recruitment-scam")
    print(f"Dataset path: {dataset_path}")

    print("Loading and preprocessing data...")
    df = load_and_clean(dataset_path)
    print(f"Dataset shape: {df.shape} | Fraud rate: {df['label'].mean():.2%}")

    text_series, meta_df, y = extract_features(df)

    # Train/test split BEFORE any resampling to prevent leakage
    indices = np.arange(len(y))
    idx_train, idx_test = train_test_split(
        indices, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=y
    )

    X_text_train = text_series.iloc[idx_train].tolist()
    X_text_test = text_series.iloc[idx_test].tolist()
    X_meta_train = meta_df.iloc[idx_train].values
    X_meta_test = meta_df.iloc[idx_test].values
    y_train, y_test = y[idx_train], y[idx_test]

    print(f"Train: {len(y_train)} samples | Test: {len(y_test)} samples")
    print(f"Train fraud rate: {y_train.mean():.2%}")

    # ============================================================
    # Phase 1: Naive Bayes baseline (text only)
    # ============================================================
    print("\nPhase 1: Training Naive Bayes baseline...")
    nb_tfidf, nb_smote, nb_clf = build_nb_components()

    X_nb_train = nb_tfidf.fit_transform(X_text_train)
    X_nb_test = nb_tfidf.transform(X_text_test)

    # SMOTE on dense array (sparse→dense for compatibility, then back)
    print("  Applying SMOTE to NB training data...")
    X_nb_resampled, y_nb_resampled = nb_smote.fit_resample(X_nb_train.toarray(), y_train)
    print(f"  After SMOTE: {X_nb_resampled.shape[0]} samples")

    nb_clf.fit(X_nb_resampled, y_nb_resampled)
    nb_probs = nb_clf.predict_proba(X_nb_test.toarray())[:, 1]

    nb_artifact = {"tfidf": nb_tfidf, "clf": nb_clf}
    joblib.dump(nb_artifact, ARTIFACTS_DIR / "nb_pipeline.pkl")
    print("  Saved: artifacts/nb_pipeline.pkl")

    # ============================================================
    # Phase 2: Random Forest champion (text + metadata)
    # ============================================================
    print("\nPhase 2: Training Random Forest champion...")
    rf_tfidf, rf_smote, rf_clf = build_rf_components()

    X_rf_tfidf_train = rf_tfidf.fit_transform(X_text_train)
    X_rf_tfidf_test = rf_tfidf.transform(X_text_test)

    X_combined_train = hstack([X_rf_tfidf_train, csr_matrix(X_meta_train)])
    X_combined_test = hstack([X_rf_tfidf_test, csr_matrix(X_meta_test)])

    # SMOTE on combined sparse matrix
    print("  Applying SMOTE to RF training data...")
    X_rf_resampled, y_rf_resampled = rf_smote.fit_resample(X_combined_train, y_train)
    print(f"  After SMOTE: {X_rf_resampled.shape[0]} samples")

    rf_clf.fit(X_rf_resampled, y_rf_resampled)
    rf_probs = rf_clf.predict_proba(X_combined_test)[:, 1]

    rf_artifact = {"tfidf": rf_tfidf, "clf": rf_clf, "meta_cols": list(meta_df.columns)}
    joblib.dump(rf_artifact, ARTIFACTS_DIR / "rf_pipeline.pkl")
    print("  Saved: artifacts/rf_pipeline.pkl")

    # ============================================================
    # Evaluation
    # ============================================================
    print("\nEvaluating models...")
    evaluate_and_save(nb_probs, rf_probs, y_test, ARTIFACTS_DIR)
    print(f"\nAll artifacts saved to {ARTIFACTS_DIR}")


if __name__ == "__main__":
    main()
