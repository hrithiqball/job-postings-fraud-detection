import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { JobPostingInput, PredictionResponse } from "../api/client";
import { api } from "../api/client";

const schema = z.object({
  title: z.string().min(1, "Job title is required"),
  company_name: z.string(),
  company_profile: z.string(),
  description: z.string(),
  requirements: z.string(),
  benefits: z.string(),
  employment_type: z.string(),
  required_experience: z.string(),
  required_education: z.string(),
  industry: z.string(),
  function: z.string(),
  location: z.string(),
  salary_range: z.string(),
  telecommuting: z.boolean(),
  has_company_logo: z.boolean(),
  has_questions: z.boolean(),
  model: z.enum(["nb", "rf"]),
});

type FormData = z.infer<typeof schema>;

const DEFAULT_VALUES: FormData = {
  title: "",
  company_name: "",
  company_profile: "",
  description: "",
  requirements: "",
  benefits: "",
  employment_type: "",
  required_experience: "",
  required_education: "",
  industry: "",
  function: "",
  location: "",
  salary_range: "",
  telecommuting: false,
  has_company_logo: true,
  has_questions: false,
  model: "rf",
};

interface Props {
  onResult: (result: PredictionResponse) => void;
}

const EMPLOYMENT_TYPES = ["", "Full-time", "Part-time", "Contract", "Temporary", "Internship", "Other"];
const EXPERIENCE_LEVELS = ["", "Not Applicable", "Internship", "Entry level", "Associate", "Mid-Senior level", "Director", "Executive"];
const EDUCATION_LEVELS = ["", "Unspecified", "High School or equivalent", "Some College Coursework Completed", "Vocational", "Some High School Coursework", "Certification", "Associate Degree", "Bachelor's Degree", "Master's Degree", "Doctorate"];

export function JobForm({ onResult }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: DEFAULT_VALUES });

  const onSubmit = async (data: FormData) => {
    const result = await api.predict(data as JobPostingInput);
    onResult(result);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="job-form">
      <div className="form-section">
        <h3>Job Details</h3>
        <div className="form-row">
          <label>
            Job Title *
            <input {...register("title")} placeholder="e.g. Software Engineer" />
            {errors.title && <span className="error">{errors.title.message}</span>}
          </label>
          <label>
            Company Name
            <input {...register("company_name")} placeholder="e.g. Acme Corp" />
          </label>
        </div>
        <div className="form-row">
          <label>
            Location
            <input {...register("location")} placeholder="e.g. New York, NY" />
          </label>
          <label>
            Salary Range
            <input {...register("salary_range")} placeholder="e.g. 50000-70000" />
          </label>
        </div>
        <label>
          Company Profile
          <textarea {...register("company_profile")} rows={3} placeholder="Describe the company..." />
        </label>
        <label>
          Job Description
          <textarea {...register("description")} rows={4} placeholder="Describe the role..." />
        </label>
        <label>
          Requirements
          <textarea {...register("requirements")} rows={3} placeholder="Required skills and qualifications..." />
        </label>
        <label>
          Benefits
          <textarea {...register("benefits")} rows={2} placeholder="Benefits offered..." />
        </label>
      </div>

      <div className="form-section">
        <h3>Classification</h3>
        <div className="form-row">
          <label>
            Employment Type
            <select {...register("employment_type")}>
              {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t || "— Select —"}</option>)}
            </select>
          </label>
          <label>
            Required Experience
            <select {...register("required_experience")}>
              {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l || "— Select —"}</option>)}
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>
            Required Education
            <select {...register("required_education")}>
              {EDUCATION_LEVELS.map((e) => <option key={e} value={e}>{e || "— Select —"}</option>)}
            </select>
          </label>
          <label>
            Industry
            <input {...register("industry")} placeholder="e.g. Information Technology" />
          </label>
        </div>
        <label>
          Function
          <input {...register("function")} placeholder="e.g. Engineering" />
        </label>
      </div>

      <div className="form-section">
        <h3>Signals</h3>
        <div className="checkbox-row">
          <label className="checkbox-label">
            <input type="checkbox" {...register("telecommuting")} />
            Remote / Telecommuting
          </label>
          <label className="checkbox-label">
            <input type="checkbox" {...register("has_company_logo")} />
            Has Company Logo
          </label>
          <label className="checkbox-label">
            <input type="checkbox" {...register("has_questions")} />
            Has Screening Questions
          </label>
        </div>
      </div>

      <div className="form-section">
        <h3>Model</h3>
        <div className="model-selector">
          <label className="radio-label">
            <input type="radio" {...register("model")} value="rf" />
            <span>
              <strong>Random Forest</strong> — text + metadata (recommended)
            </span>
          </label>
          <label className="radio-label">
            <input type="radio" {...register("model")} value="nb" />
            <span>
              <strong>Naive Bayes</strong> — text only (baseline)
            </span>
          </label>
        </div>
      </div>

      <button type="submit" disabled={isSubmitting} className="submit-btn">
        {isSubmitting ? "Analysing…" : "Analyse Posting"}
      </button>
    </form>
  );
}
