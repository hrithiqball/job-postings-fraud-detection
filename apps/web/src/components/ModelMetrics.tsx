import { useEffect, useRef, useState } from "react";
import type { MetricsResponse, ModelScores } from "../api/client";
import { api } from "../api/client";

const METRIC_LABELS: Record<keyof ModelScores, string> = {
  precision: "Precision",
  recall: "Recall",
  f1: "F1-Score",
  auc_roc: "AUC-ROC",
};

const METRIC_DESCRIPTIONS: Record<keyof ModelScores, string> = {
  precision: "Of all flagged postings, how many are actually fraudulent",
  recall: "Of all actual fraud, how many did the model catch",
  f1: "Harmonic mean of precision and recall",
  auc_roc: "Ability to separate fraud from legitimate across thresholds",
};

function MetricBar({ value, color }: { value: number; color: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#e5e7eb";
    ctx.beginPath();
    ctx.roundRect(0, 0, W, H, 4);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(0, 0, W * value, H, 4);
    ctx.fill();
  }, [value, color]);
  return <canvas ref={canvasRef} width={180} height={10} style={{ display: "block" }} />;
}

function ModelCard({ name, scores, color }: { name: string; scores: ModelScores; color: string }) {
  return (
    <div className="metric-card">
      <div className="metric-card-header" style={{ borderLeftColor: color }}>
        <span className="metric-model-name">{name}</span>
      </div>
      {(Object.keys(METRIC_LABELS) as (keyof ModelScores)[]).map((key) => (
        <div className="metric-row" key={key}>
          <div className="metric-row-header">
            <span className="metric-name">{METRIC_LABELS[key]}</span>
            <span className="metric-value" style={{ color }}>{(scores[key] * 100).toFixed(1)}%</span>
          </div>
          <MetricBar value={scores[key]} color={color} />
          <p className="metric-desc">{METRIC_DESCRIPTIONS[key]}</p>
        </div>
      ))}
    </div>
  );
}

export function ModelMetrics() {
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getMetrics().then(setMetrics).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">Failed to load metrics: {error}</p>;
  if (!metrics) return <p className="loading">Loading metrics…</p>;

  return (
    <div className="metrics-container">
      <div className="metrics-grid">
        <ModelCard name="Naive Bayes (Baseline)" scores={metrics.nb} color="#6366f1" />
        <ModelCard name="Random Forest (Champion)" scores={metrics.rf} color="#0ea5e9" />
      </div>
      <p className="metrics-note">
        Trained on EMSCAD dataset (~17,880 records) with SMOTE oversampling. Evaluated on 20% held-out test set.
      </p>
    </div>
  );
}
