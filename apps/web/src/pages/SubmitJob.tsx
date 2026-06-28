import { useState } from "react";
import type { PredictionResponse } from "../api/client";
import { JobForm } from "../components/JobForm";
import { RiskMeter } from "../components/RiskMeter";

export function SubmitJob() {
  const [result, setResult] = useState<PredictionResponse | null>(null);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Analyse Job Posting</h1>
        <p>Submit a job advertisement to receive an instant fraud probability score.</p>
      </div>

      <div className="submit-layout">
        <div className="form-col">
          <JobForm onResult={setResult} />
        </div>

        <div className="result-col">
          {result ? (
            <div className="result-card">
              <h2>Analysis Result</h2>
              <RiskMeter probability={result.fraud_probability} category={result.risk_category} />
              <div className="result-details">
                <div className="result-row">
                  <span>Model</span>
                  <span>{result.model_used === "rf" ? "Random Forest" : "Naive Bayes"}</span>
                </div>
                <div className="result-row">
                  <span>Score</span>
                  <span>{(result.fraud_probability * 100).toFixed(2)}%</span>
                </div>
                <div className="result-row">
                  <span>Category</span>
                  <span
                    className={`risk-badge risk-${result.risk_category}`}
                  >
                    {result.risk_category.charAt(0).toUpperCase() + result.risk_category.slice(1)} Risk
                  </span>
                </div>
              </div>
              <p className="result-id">ID: {result.id}</p>
            </div>
          ) : (
            <div className="result-placeholder">
              <div className="placeholder-icon">🔍</div>
              <p>Fill in the form and click <strong>Analyse Posting</strong> to see the fraud risk score.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
