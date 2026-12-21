import uuid
from datetime import datetime, timezone
from typing import Literal, Optional

from pydantic import BaseModel, Field

Recommendation = Literal["Shortlist", "Maybe", "Reject"]


def _now() -> datetime:
    return datetime.now(timezone.utc)


class JobCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=20, max_length=20000)


class Job(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    description: str
    created_at: datetime = Field(default_factory=_now)


class JobSummary(Job):
    candidate_count: int = 0
    top_score: Optional[int] = None
    shortlisted: int = 0


class Breakdown(BaseModel):
    skills: int = 0
    experience: int = 0
    domain: int = 0


class Candidate(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    job_id: str
    user_id: str
    name: str
    email: Optional[str] = None
    filename: Optional[str] = None
    score: int
    recommendation: Recommendation
    ai_recommendation: Recommendation
    matched_skills: list[str] = []
    missing_skills: list[str] = []
    summary: str = ""
    highlights: list[str] = []
    breakdown: Breakdown = Breakdown()
    years_experience: Optional[float] = None
    created_at: datetime = Field(default_factory=_now)


class CandidateText(BaseModel):
    name: Optional[str] = Field(default=None, max_length=200)
    text: str = Field(min_length=50, max_length=60000)


class CandidateUpdate(BaseModel):
    recommendation: Recommendation


class Stats(BaseModel):
    jobs: int
    candidates: int
    shortlisted: int
    avg_score: Optional[int] = None
