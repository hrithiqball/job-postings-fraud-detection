import { useEffect, useState } from "react";
import type { PredictionListItem } from "../api/client";
import { api } from "../api/client";

const RISK_COLORS: Record<string, string> = {
  low: "#22c55e",
  medium: "#f59e0b",
  high: "#ef4444",
};

interface ReportModalProps {
  predictionId: string;
  onClose: () => void;
}

function ReportModal({ predictionId, onClose }: ReportModalProps) {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    setSubmitting(true);
    await api.report(predictionId, reason);
    setDone(true);
    setSubmitting(false);
    setTimeout(onClose, 1500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {done ? (
          <p className="modal-success">Report submitted. Thank you.</p>
        ) : (
          <>
            <h3>Report Fraudulent Posting</h3>
            <textarea
              rows={4}
              placeholder="Describe why this posting is fraudulent (optional)…"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="modal-actions">
              <button onClick={onClose} className="btn-secondary">Cancel</button>
              <button onClick={submit} disabled={submitting} className="btn-danger">
                {submitting ? "Submitting…" : "Submit Report"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function PredictionTable() {
  const [items, setItems] = useState<PredictionListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [riskFilter, setRiskFilter] = useState("");
  const [modelFilter, setModelFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [reportId, setReportId] = useState<string | null>(null);
  const pageSize = 10;

  useEffect(() => {
    setLoading(true);
    api
      .getPredictions({ page, page_size: pageSize, risk: riskFilter || undefined, model: modelFilter || undefined })
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
      })
      .finally(() => setLoading(false));
  }, [page, riskFilter, modelFilter]);

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="prediction-table-container">
      <div className="table-filters">
        <select value={riskFilter} onChange={(e) => { setRiskFilter(e.target.value); setPage(1); }}>
          <option value="">All risk levels</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select value={modelFilter} onChange={(e) => { setModelFilter(e.target.value); setPage(1); }}>
          <option value="">All models</option>
          <option value="nb">Naive Bayes</option>
          <option value="rf">Random Forest</option>
        </select>
        <span className="total-count">{total} predictions</span>
      </div>

      {loading ? (
        <p className="loading">Loading…</p>
      ) : items.length === 0 ? (
        <p className="empty">No predictions yet. Submit a job posting to get started.</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Model</th>
                <th>Probability</th>
                <th>Risk</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.job_title ?? "—"}</td>
                  <td>{item.company_name ?? "—"}</td>
                  <td><span className="badge badge-model">{item.model_used.toUpperCase()}</span></td>
                  <td>{(item.fraud_probability * 100).toFixed(1)}%</td>
                  <td>
                    <span
                      className="badge"
                      style={{ backgroundColor: RISK_COLORS[item.risk_category] + "22", color: RISK_COLORS[item.risk_category], border: `1px solid ${RISK_COLORS[item.risk_category]}44` }}
                    >
                      {item.risk_category.charAt(0).toUpperCase() + item.risk_category.slice(1)}
                    </span>
                  </td>
                  <td>{new Date(item.created_at).toLocaleDateString()}</td>
                  <td>
                    <button className="btn-report" onClick={() => setReportId(item.id)}>
                      Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>←</button>
          <span>Page {page} of {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>→</button>
        </div>
      )}

      {reportId && <ReportModal predictionId={reportId} onClose={() => setReportId(null)} />}
    </div>
  );
}
