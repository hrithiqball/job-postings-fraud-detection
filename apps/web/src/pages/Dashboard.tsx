import { ModelMetrics } from "../components/ModelMetrics";

export function Dashboard() {
  return (
    <div className="page">
      <div className="page-header">
        <h1>Model Performance Dashboard</h1>
        <p>Comparative evaluation of the Naive Bayes baseline vs. the Random Forest champion model.</p>
      </div>
      <ModelMetrics />
    </div>
  );
}
