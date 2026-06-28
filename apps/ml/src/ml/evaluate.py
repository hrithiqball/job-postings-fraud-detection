import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from sklearn.metrics import (
    ConfusionMatrixDisplay,
    auc,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)


def compute_metrics(y_true, y_prob) -> dict:
    y_pred = (y_prob >= 0.5).astype(int)
    return {
        "precision": round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
        "f1": round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
        "auc_roc": round(float(roc_auc_score(y_true, y_prob)), 4),
    }


def save_confusion_matrix(y_true, y_prob, model_name: str, artifacts_dir: Path):
    y_pred = (y_prob >= 0.5).astype(int)
    cm = confusion_matrix(y_true, y_pred)
    disp = ConfusionMatrixDisplay(confusion_matrix=cm, display_labels=["Legitimate", "Fraudulent"])
    fig, ax = plt.subplots(figsize=(6, 5))
    disp.plot(ax=ax, colorbar=False, cmap="Blues")
    ax.set_title(f"{model_name.upper()} Confusion Matrix")
    fig.tight_layout()
    fig.savefig(artifacts_dir / f"{model_name}_confusion_matrix.png", dpi=150)
    plt.close(fig)


def evaluate_and_save(nb_probs, rf_probs, y_test, artifacts_dir: Path):
    metrics = {
        "nb": compute_metrics(y_test, nb_probs),
        "rf": compute_metrics(y_test, rf_probs),
    }

    with open(artifacts_dir / "metrics.json", "w") as f:
        json.dump(metrics, f, indent=2)

    save_confusion_matrix(y_test, nb_probs, "nb", artifacts_dir)
    save_confusion_matrix(y_test, rf_probs, "rf", artifacts_dir)

    print("\n=== Evaluation Results ===")
    for model_name, scores in metrics.items():
        print(f"\n{model_name.upper()}:")
        for k, v in scores.items():
            print(f"  {k}: {v:.4f}")

    return metrics
