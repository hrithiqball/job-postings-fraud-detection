import { PredictionTable } from "../components/PredictionTable";

export function History() {
  return (
    <div className="page">
      <div className="page-header">
        <h1>Prediction History</h1>
        <p>All analysed job postings with their fraud risk scores.</p>
      </div>
      <PredictionTable />
    </div>
  );
}
