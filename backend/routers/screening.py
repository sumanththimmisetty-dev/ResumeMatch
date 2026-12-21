import logging
from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from clerk_auth import require_user
from lib.db import db
from lib.matcher import ParseError, analyze_resume, extract_text
from models.screening import (
    Candidate,
    CandidateText,
    CandidateUpdate,
    Job,
    JobCreate,
    JobSummary,
    Stats,
)

router = APIRouter()
logger = logging.getLogger(__name__)
MAX_FILE_BYTES = 10 * 1024 * 1024


async def _get_job(job_id: str, user_id: str) -> Job:
    doc = await db.jobs.find_one({"id": job_id, "user_id": user_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Job not found")
    return Job(**doc)


async def _score_and_save(job: Job, user_id: str, text: str, filename: str | None, name: str | None) -> Candidate:
    try:
        result = analyze_resume(job.title, job.description, text)
    except Exception as exc:
        msg = str(exc)
        logger.error("Resume analysis failed: %s", msg[:300])
        raise HTTPException(status_code=502, detail="Resume analysis failed. Please try again.")
    if name:
        result["name"] = name.strip()
    cand = Candidate(
        job_id=job.id,
        user_id=user_id,
        filename=filename,
        ai_recommendation=result["recommendation"],
        **result,
    )
    await db.candidates.insert_one({**cand.model_dump(), "resume_text": text})
    return cand


@router.get("/stats", response_model=Stats)
async def stats(user: dict = Depends(require_user)):
    uid = user["user_id"]
    jobs = await db.jobs.count_documents({"user_id": uid})
    agg = await db.candidates.aggregate([
        {"$match": {"user_id": uid}},
        {"$group": {"_id": None, "n": {"$sum": 1}, "avg": {"$avg": "$score"},
                    "sl": {"$sum": {"$cond": [{"$eq": ["$recommendation", "Shortlist"]}, 1, 0]}}}},
    ]).to_list(1)
    g = agg[0] if agg else {"n": 0, "avg": None, "sl": 0}
    return Stats(jobs=jobs, candidates=g["n"], shortlisted=g["sl"],
                 avg_score=round(g["avg"]) if g["avg"] is not None else None)


@router.get("/jobs", response_model=List[JobSummary])
async def list_jobs(user: dict = Depends(require_user)):
    uid = user["user_id"]
    jobs = await db.jobs.find({"user_id": uid}, {"_id": 0}).sort("created_at", -1).to_list(500)
    agg = await db.candidates.aggregate([
        {"$match": {"user_id": uid}},
        {"$group": {"_id": "$job_id", "n": {"$sum": 1}, "top": {"$max": "$score"},
                    "sl": {"$sum": {"$cond": [{"$eq": ["$recommendation", "Shortlist"]}, 1, 0]}}}},
    ]).to_list(1000)
    by_job = {a["_id"]: a for a in agg}
    out = []
    for j in jobs:
        a = by_job.get(j["id"], {})
        out.append(JobSummary(**j, candidate_count=a.get("n", 0), top_score=a.get("top"), shortlisted=a.get("sl", 0)))
    return out


@router.post("/jobs", response_model=Job)
async def create_job(body: JobCreate, user: dict = Depends(require_user)):
    job = Job(user_id=user["user_id"], title=body.title.strip(), description=body.description.strip())
    await db.jobs.insert_one(job.model_dump())
    return job


@router.get("/jobs/{job_id}", response_model=Job)
async def get_job(job_id: str, user: dict = Depends(require_user)):
    return await _get_job(job_id, user["user_id"])


@router.delete("/jobs/{job_id}")
async def delete_job(job_id: str, user: dict = Depends(require_user)):
    await _get_job(job_id, user["user_id"])
    await db.jobs.delete_one({"id": job_id, "user_id": user["user_id"]})
    await db.candidates.delete_many({"job_id": job_id, "user_id": user["user_id"]})
    return {"ok": True}


@router.get("/jobs/{job_id}/candidates", response_model=List[Candidate])
async def list_candidates(job_id: str, user: dict = Depends(require_user)):
    await _get_job(job_id, user["user_id"])
    docs = await db.candidates.find(
        {"job_id": job_id, "user_id": user["user_id"]}, {"_id": 0, "resume_text": 0}
    ).sort("score", -1).to_list(2000)
    return [Candidate(**d) for d in docs]


@router.post("/jobs/{job_id}/candidates/upload", response_model=Candidate)
async def upload_resume(job_id: str, file: UploadFile = File(...), user: dict = Depends(require_user)):
    job = await _get_job(job_id, user["user_id"])
    data = await file.read()
    if len(data) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="File too large (max 10 MB)")
    try:
        text = extract_text(file.filename or "resume", data)
    except ParseError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return await _score_and_save(job, user["user_id"], text, file.filename, None)


@router.post("/jobs/{job_id}/candidates/text", response_model=Candidate)
async def add_resume_text(job_id: str, body: CandidateText, user: dict = Depends(require_user)):
    job = await _get_job(job_id, user["user_id"])
    return await _score_and_save(job, user["user_id"], body.text.strip(), None, body.name)


@router.patch("/candidates/{cand_id}", response_model=Candidate)
async def update_candidate(cand_id: str, body: CandidateUpdate, user: dict = Depends(require_user)):
    res = await db.candidates.find_one_and_update(
        {"id": cand_id, "user_id": user["user_id"]},
        {"$set": {"recommendation": body.recommendation}},
        projection={"_id": 0, "resume_text": 0},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=404, detail="Candidate not found")
    return Candidate(**res)


@router.delete("/candidates/{cand_id}")
async def delete_candidate(cand_id: str, user: dict = Depends(require_user)):
    res = await db.candidates.delete_one({"id": cand_id, "user_id": user["user_id"]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Candidate not found")
    return {"ok": True}
