const BASE = "/api";

export interface JobPostingInput {
  title: string;
  company_profile: string;
  description: string;
  requirements: string;
  benefits: string;
  employment_type: string;
  required_experience: string;
  required_education: string;
  industry: string;
  function: string;
  telecommuting: boolean;
  has_company_logo: boolean;
  has_questions: boolean;
  salary_range: string;
  location: string;
  company_name: string;
  model: "nb" | "rf";
}

export interface PredictionResponse {
  id: string;
  fraud_probability: number;
  risk_category: "low" | "medium" | "high";
  model_used: "nb" | "rf";
  created_at: string;
}

export interface PredictionListItem {
  id: string;
  job_title: string | null;
  company_name: string | null;
  fraud_probability: number;
  risk_category: string;
  model_used: string;
  created_at: string;
}

export interface PredictionListResponse {
  items: PredictionListItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface ModelScores {
  precision: number;
  recall: number;
  f1: number;
  auc_roc: number;
}

export interface MetricsResponse {
  nb: ModelScores;
  rf: ModelScores;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "Unknown error");
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  predict(payload: JobPostingInput): Promise<PredictionResponse> {
    return request("/predict", { method: "POST", body: JSON.stringify(payload) });
  },

  getPredictions(params?: {
    page?: number;
    page_size?: number;
    risk?: string;
    model?: string;
  }): Promise<PredictionListResponse> {
    const qs = new URLSearchParams();
    if (params?.page) qs.set("page", String(params.page));
    if (params?.page_size) qs.set("page_size", String(params.page_size));
    if (params?.risk) qs.set("risk", params.risk);
    if (params?.model) qs.set("model", params.model);
    return request(`/predictions?${qs}`);
  },

  report(prediction_id: string, reason: string) {
    return request("/report", {
      method: "POST",
      body: JSON.stringify({ prediction_id, reason }),
    });
  },

  getMetrics(): Promise<MetricsResponse> {
    return request("/models/metrics");
  },
};
