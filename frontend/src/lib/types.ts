// Mirrors backend/models/screening.py — keep in sync by hand.
export type Recommendation = "Shortlist" | "Maybe" | "Reject";

export interface Job {
  id: string;
  user_id: string;
  title: string;
  description: string;
  created_at: string;
}

export interface JobSummary extends Job {
  candidate_count: number;
  top_score: number | null;
  shortlisted: number;
}

export interface Breakdown {
  skills: number;
  experience: number;
  domain: number;
}

export interface Candidate {
  id: string;
  job_id: string;
  user_id: string;
  name: string;
  email: string | null;
  filename: string | null;
  score: number;
  recommendation: Recommendation;
  ai_recommendation: Recommendation;
  matched_skills: string[];
  missing_skills: string[];
  summary: string;
  highlights: string[];
  breakdown: Breakdown;
  years_experience: number | null;
  created_at: string;
}

export interface JobCreate {
  title: string;
  description: string;
}

export interface CandidateText {
  name?: string | null;
  text: string;
}

export interface CandidateUpdate {
  recommendation: Recommendation;
}

export interface Stats {
  jobs: number;
  candidates: number;
  shortlisted: number;
  avg_score: number | null;
}

export function scoreColor(score: number): string {
  if (score >= 75) return "#10B981";
  if (score >= 50) return "#FBBF24";
  return "#F87171";
}
