"""Resume matching using TF-IDF and cosine similarity with scikit-learn."""

import re
import logging
from typing import Optional

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

logger = logging.getLogger(__name__)


class ParseError(ValueError):
    pass


def extract_text(filename: str, data: bytes) -> str:
    import io
    from docx import Document
    from pypdf import PdfReader

    name = filename.lower()
    try:
        if name.endswith(".pdf"):
            reader = PdfReader(io.BytesIO(data))
            text = "\n".join((p.extract_text() or "") for p in reader.pages)
        elif name.endswith(".docx"):
            doc = Document(io.BytesIO(data))
            text = "\n".join(p.text for p in doc.paragraphs)
        elif name.endswith(".txt"):
            text = data.decode("utf-8", errors="ignore")
        else:
            raise ParseError("Unsupported file type. Upload PDF, DOCX or TXT.")
    except ParseError:
        raise
    except Exception as exc:
        raise ParseError(f"Could not read {filename}: {exc}") from exc
    text = re.sub(r"[ \t]+", " ", text).strip()
    if len(text) < 50:
        raise ParseError(f"Could not extract enough text from {filename} (scanned image PDF?).")
    return text[:60000]


def extract_contact_info(text: str) -> tuple[Optional[str], Optional[str], Optional[float]]:
    """Extract name, email, and years of experience from resume text."""
    email_match = re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text)
    email = email_match.group(0) if email_match else None

    years_match = re.search(r'(\d+(?:\.\d+)?)\s*(?:years?|yrs?|yr)', text, re.IGNORECASE)
    years = float(years_match.group(1)) if years_match else None

    lines = [line.strip() for line in text.split('\n') if line.strip()]
    name = None

    for line in lines[:10]:
        if re.search(r'@(?:gmail|yahoo|hotmail|outlook)', line, re.IGNORECASE):
            continue
        if re.search(r'(?:phone|email|linkedin|github|website|url):', line, re.IGNORECASE):
            continue

        name_match = re.match(r'^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})$', line)
        if name_match:
            name = name_match.group(1).strip()
            break

        name_match2 = re.search(r'(?:name|candidate)[:\s]*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)', line, re.IGNORECASE)
        if name_match2:
            name = name_match2.group(1).strip()
            break

    return name, email, years


def extract_skills_from_job(job_description: str) -> list[str]:
    """Extract key skill terms from job description."""
    common_skills = [
        'python', 'java', 'javascript', 'typescript', 'react', 'angular', 'vue',
        'nodejs', 'node.js', 'ruby', 'php', 'go', 'rust', 'swift', 'kotlin',
        'java', 'spring', 'django', 'flask', 'express', 'laravel', 'rails',
        'sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'postgres', 'oracle',
        'aws', 'azure', 'gcp', 'cloud', 'docker', 'kubernetes', 'jenkins',
        'terraform', 'ansible', 'chef', 'puppet',
        'html', 'css', 'scss', 'sass', 'tailwind', 'bootstrap',
        'git', 'github', 'gitlab', 'bitbucket',
        'linux', 'unix', 'windows', 'macos', 'centos', 'ubuntu',
        'machine learning', 'ml', 'ai', 'artificial intelligence',
        'data science', 'analytics', 'big data', 'spark', 'hadoop',
        'tensorflow', 'pytorch', 'scikit-learn', 'nlp',
        'javascript', 'typescript', 'es6', 'es2015',
        'rest api', 'graphql', 'api', 'microservices',
        'frontend', 'backend', 'fullstack', 'devops',
        'senior', 'junior', 'lead', 'manager', 'architect',
        'agile', 'scrum', 'kanban', 'devops',
        'pandas', 'numpy', 'matplotlib', 'seaborn',
        'elasticsearch', 'kafka', 'rabbitmq', 'activemq',
    ]

    job_lower = job_description.lower()
    found_skills = []

    for skill in common_skills:
        if skill in job_lower:
            found_skills.append(skill)

    return found_skills


def analyze_resume(job_title: str, job_description: str, resume_text: str) -> dict:
    """Analyze resume against job description using TF-IDF and cosine similarity."""
    # Combine job title and description for better matching
    job_content = f"{job_title} {job_description}"

    # Create TF-IDF vectors
    vectorizer = TfidfVectorizer(
        stop_words='english',
        max_features=5000,
        ngram_range=(1, 2),
        lowercase=True
    )

    # Fit on both documents and transform
    tfidf_matrix = vectorizer.fit_transform([job_content, resume_text])

    # Calculate cosine similarity
    cosine_sim = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]

    # Calculate skill match score (percentage of job skills found in resume)
    job_skills = extract_skills_from_job(job_description)
    resume_lower = resume_text.lower()

    matched_skills = []
    missing_skills = []

    for skill in job_skills:
        # Check if skill appears in resume
        if re.search(r'\b' + re.escape(skill) + r'\b', resume_lower):
            matched_skills.append(skill)
        else:
            missing_skills.append(skill)

    if job_skills:
        skill_match_score = (len(matched_skills) / len(job_skills)) * 100
    else:
        skill_match_score = 0

    # Extract name, email, years from resume
    name, email, years_experience = extract_contact_info(resume_text)

    # Calculate text overlap score
    job_words = set(job_content.lower().split())
    resume_words = set(resume_lower.split())
    text_overlap = len(job_words & resume_words) / max(1, len(job_words))
    text_overlap_score = min(100, text_overlap * 100)

    # Scale TF-IDF to reasonable range
    tfidf_scaled = min(100, cosine_sim * 200)

    # Combine TF-IDF, skill matching, and text overlap
    # 40% TF-IDF, 40% skill match, 20% text overlap
    score = int(round((tfidf_scaled * 0.4) + (skill_match_score * 0.4) + (text_overlap_score * 0.2)))
    score = max(0, min(100, score))

    # Determine recommendation based on score
    if score >= 75:
        recommendation = "Shortlist"
    elif score >= 50:
        recommendation = "Maybe"
    else:
        recommendation = "Reject"

    # Calculate breakdown scores
    if job_skills:
        breakdown_skills = int(round(skill_match_score))
    else:
        breakdown_skills = score

    exp_keywords = ['experience', 'years', 'senior', 'lead', 'expert', 'proficient', 'extensive']
    exp_matches = sum(1 for kw in exp_keywords if kw in resume_lower)
    breakdown_experience = min(100, exp_matches * 25)

    title_words = job_title.lower().split()
    title_matches = sum(1 for word in title_words if word in resume_lower)
    if title_words:
        breakdown_domain = min(100, (title_matches / len(title_words)) * 100)
    else:
        breakdown_domain = 50

    breakdown_skills = max(0, min(100, breakdown_skills))
    breakdown_experience = max(0, min(100, breakdown_experience))
    breakdown_domain = max(0, min(100, breakdown_domain))

    # Generate summary and highlights
    if score >= 75:
        summary = f"This candidate shows strong match ({score}%) for the {job_title} position. "
        if matched_skills:
            summary += f"Key skills match include: {', '.join(matched_skills[:3])}."
        if years_experience:
            summary += f" Candidate has {years_experience} years of relevant experience."
    elif score >= 50:
        summary = f"This candidate shows moderate match ({score}%) for the {job_title} position. "
        summary += " Some skills match but may need further review for fit."
    else:
        summary = f"This candidate has low match ({score}%) for the {job_title} position and may not be a strong fit."

    highlights = []
    if matched_skills:
        highlights.append(f"Matched skills: {', '.join(matched_skills[:3])}")
    email_val = email if email else None
    if email_val:
        highlights.append(f"Email: {email_val}")
    if years_experience:
        highlights.append(f"{years_experience} years experience")
    elif 'experience' in resume_lower:
        highlights.append("Has relevant experience")
    if not matched_skills and not missing_skills:
        highlights.append("No specific skill keywords identified")

    return {
        "name": (name or "Unknown Candidate").strip()[:200] if name else "Unknown Candidate",
        "email": email[:100] if email else None,
        "years_experience": years_experience,
        "score": score,
        "breakdown": {
            "skills": breakdown_skills,
            "experience": breakdown_experience,
            "domain": breakdown_domain,
        },
        "matched_skills": matched_skills[:12],
        "missing_skills": missing_skills[:10],
        "summary": summary[:1500],
        "highlights": highlights[:5],
        "recommendation": recommendation,
    }